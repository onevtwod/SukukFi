import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { uploadToIPFS } from '@/lib/storage';

// POST /api/flags - Submit flag for suspicious activity
export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        const ventureId = formData.get('ventureId') as string;
        const reporterWallet = formData.get('reporterWallet') as string;
        const reason = formData.get('reason') as string;
        const evidence = formData.get('evidence') as File;
        const additionalDetails = formData.get('additionalDetails') as string;

        // Validate required fields
        if (!ventureId || !reporterWallet || !reason) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Check if venture exists
        const { data: venture, error: ventureError } = await supabase
            .from('ventures')
            .select('id, owner_wallet, flag_count')
            .eq('id', ventureId)
            .single();

        if (ventureError) {
            return NextResponse.json({ error: 'Venture not found' }, { status: 404 });
        }

        // Check if user already flagged this venture
        const { data: existingFlag } = await supabase
            .from('flags')
            .select('id')
            .eq('venture_id', ventureId)
            .eq('reporter_wallet', reporterWallet)
            .single();

        if (existingFlag) {
            return NextResponse.json({ error: 'You have already flagged this venture' }, { status: 400 });
        }

        let evidenceHash = '';
        let ipfsHash = '';

        // Upload evidence if provided
        if (evidence && evidence.size > 0) {
            const uploadResult = await uploadToIPFS(evidence, {
                ventureId,
                type: 'evidence',
                description: `Evidence for flag: ${reason}`,
            });

            evidenceHash = uploadResult.fileHash;
            ipfsHash = uploadResult.ipfsHash;

            // Store document record
            await supabase
                .from('documents')
                .insert({
                    venture_id: ventureId,
                    type: 'evidence',
                    file_hash: uploadResult.fileHash,
                    ipfs_hash: uploadResult.ipfsHash,
                    file_name: uploadResult.fileName,
                    file_size: uploadResult.fileSize,
                    mime_type: uploadResult.mimeType,
                });
        }

        // Create flag record
        const { data: flag, error: flagError } = await supabase
            .from('flags')
            .insert({
                venture_id: ventureId,
                reporter_wallet: reporterWallet,
                reason,
                evidence_hash: evidenceHash,
                status: 'under_review',
            })
            .select()
            .single();

        if (flagError) {
            console.error('Error creating flag:', flagError);
            return NextResponse.json({ error: 'Failed to create flag' }, { status: 500 });
        }

        // Update venture flag count
        const newFlagCount = venture.flag_count + 1;
        let newStatus = venture.status;

        // Suspend venture if 3 or more flags
        if (newFlagCount >= 3) {
            newStatus = 'under_review';
        }

        await supabase
            .from('ventures')
            .update({
                flag_count: newFlagCount,
                status: newStatus,
                updated_at: new Date().toISOString(),
            })
            .eq('id', ventureId);

        return NextResponse.json({
            flag,
            venture: {
                ...venture,
                flag_count: newFlagCount,
                status: newStatus,
            }
        }, { status: 201 });
    } catch (error) {
        console.error('Error in POST /api/flags:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// GET /api/flags - Get flags for a venture
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const ventureId = searchParams.get('ventureId');

        if (!ventureId) {
            return NextResponse.json({ error: 'Venture ID is required' }, { status: 400 });
        }

        const { data: flags, error } = await supabase
            .from('flags')
            .select('*')
            .eq('venture_id', ventureId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching flags:', error);
            return NextResponse.json({ error: 'Failed to fetch flags' }, { status: 500 });
        }

        return NextResponse.json({ flags });
    } catch (error) {
        console.error('Error in GET /api/flags:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
