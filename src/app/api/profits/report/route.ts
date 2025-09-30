import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { reportProfit } from '@/lib/solana';
import { uploadToIPFS } from '@/lib/storage';

// POST /api/profits/report - Submit profit report
export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        const ventureId = formData.get('ventureId') as string;
        const month = formData.get('month') as string;
        const profitAmount = parseFloat(formData.get('profitAmount') as string);
        const ownerWallet = formData.get('ownerWallet') as string;
        const bankStatement = formData.get('bankStatement') as File;
        const receipts = formData.getAll('receipts') as File[];

        // Validate required fields
        if (!ventureId || !month || !profitAmount || !ownerWallet || !bankStatement) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Verify ownership
        const { data: venture, error: ventureError } = await supabase
            .from('ventures')
            .select('owner_wallet, status')
            .eq('id', ventureId)
            .single();

        if (ventureError) {
            return NextResponse.json({ error: 'Venture not found' }, { status: 404 });
        }

        if (venture.owner_wallet !== ownerWallet) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        if (venture.status !== 'fully_funded') {
            return NextResponse.json({ error: 'Venture must be fully funded to report profits' }, { status: 400 });
        }

        // Check if month already reported
        const { data: existingReport } = await supabase
            .from('profit_reports')
            .select('id')
            .eq('venture_id', ventureId)
            .eq('month', month)
            .single();

        if (existingReport) {
            return NextResponse.json({ error: 'Profit already reported for this month' }, { status: 400 });
        }

        // Upload documents to IPFS
        const uploadPromises = [];

        // Upload bank statement
        uploadPromises.push(
            uploadToIPFS(bankStatement, {
                ventureId,
                type: 'bank_statement',
                description: `Bank statement for ${month}`,
            })
        );

        // Upload receipts if any
        if (receipts && receipts.length > 0) {
            uploadPromises.push(
                ...receipts.map(receipt =>
                    uploadToIPFS(receipt, {
                        ventureId,
                        type: 'receipt',
                        description: `Receipt for ${month}`,
                    })
                )
            );
        }

        const uploadResults = await Promise.all(uploadPromises);

        // Generate verification hash from all documents
        const verificationHash = uploadResults
            .map(result => result.fileHash)
            .join('')
            .slice(0, 32)
            .padEnd(32, '0');

        // Create profit report
        const { data: profitReport, error: reportError } = await supabase
            .from('profit_reports')
            .insert({
                venture_id: ventureId,
                month,
                profit_amount: profitAmount,
                verification_hash: verificationHash,
                status: 'pending',
            })
            .select()
            .single();

        if (reportError) {
            console.error('Error creating profit report:', reportError);
            return NextResponse.json({ error: 'Failed to create profit report' }, { status: 500 });
        }

        // Store document records
        const documentRecords = uploadResults.map(result => ({
            venture_id: ventureId,
            type: result.fileName.includes('bank') ? 'bank_statement' : 'receipt',
            file_hash: result.fileHash,
            ipfs_hash: result.ipfsHash,
            file_name: result.fileName,
            file_size: result.fileSize,
            mime_type: result.mimeType,
        }));

        const { error: documentsError } = await supabase
            .from('documents')
            .insert(documentRecords);

        if (documentsError) {
            console.error('Error storing document records:', documentsError);
            // Don't fail the request, just log the error
        }

        // Update user's successful reports count
        const { data: profile } = await supabase
            .from('profiles')
            .select('successful_reports, trust_level')
            .eq('wallet_address', ownerWallet)
            .single();

        if (profile) {
            const newSuccessfulReports = profile.successful_reports + 1;
            let newTrustLevel = profile.trust_level;

            // Increase trust level every 3 successful reports
            if (newSuccessfulReports % 3 === 0 && newTrustLevel < 4) {
                newTrustLevel += 1;
            }

            await supabase
                .from('profiles')
                .update({
                    successful_reports: newSuccessfulReports,
                    trust_level: newTrustLevel,
                    max_funding_limit: getMaxFundingLimit(newTrustLevel),
                })
                .eq('wallet_address', ownerWallet);
        }

        return NextResponse.json({
            profitReport,
            documents: uploadResults,
        }, { status: 201 });
    } catch (error) {
        console.error('Error in POST /api/profits/report:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// Helper function to get max funding limit based on trust level
function getMaxFundingLimit(trustLevel: number): number {
    switch (trustLevel) {
        case 0: return 500;
        case 1: return 1000;
        case 2: return 2000;
        case 3: return 3000;
        case 4: return 5000;
        default: return 500;
    }
}
