import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { fundVenture } from '@/lib/solana';

// POST /api/investments - Create new investment
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            ventureId,
            investorWallet,
            amount,
            transactionHash,
        } = body;

        // Validate required fields
        if (!ventureId || !investorWallet || !amount) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Get venture details
        const { data: venture, error: ventureError } = await supabase
            .from('ventures')
            .select('*')
            .eq('id', ventureId)
            .single();

        if (ventureError) {
            return NextResponse.json({ error: 'Venture not found' }, { status: 404 });
        }

        // Check if venture is active
        if (venture.status !== 'active') {
            return NextResponse.json({ error: 'Venture is not accepting investments' }, { status: 400 });
        }

        // Check if investment would exceed funding goal
        if (venture.amount_raised + amount > venture.funding_goal) {
            return NextResponse.json({
                error: `Investment would exceed funding goal. Remaining: RM ${venture.funding_goal - venture.amount_raised}`
            }, { status: 400 });
        }

        // Create investment record
        const { data: investment, error: investmentError } = await supabase
            .from('investments')
            .insert({
                venture_id: ventureId,
                investor_wallet: investorWallet,
                amount,
                transaction_hash: transactionHash,
            })
            .select()
            .single();

        if (investmentError) {
            console.error('Error creating investment:', investmentError);
            return NextResponse.json({ error: 'Failed to create investment' }, { status: 500 });
        }

        // Update venture's amount raised
        const newAmountRaised = venture.amount_raised + amount;
        const newStatus = newAmountRaised >= venture.funding_goal ? 'fully_funded' : venture.status;

        const { error: updateError } = await supabase
            .from('ventures')
            .update({
                amount_raised: newAmountRaised,
                status: newStatus,
                updated_at: new Date().toISOString(),
            })
            .eq('id', ventureId);

        if (updateError) {
            console.error('Error updating venture:', updateError);
            return NextResponse.json({ error: 'Failed to update venture' }, { status: 500 });
        }

        return NextResponse.json({
            investment,
            venture: {
                ...venture,
                amount_raised: newAmountRaised,
                status: newStatus,
            }
        }, { status: 201 });
    } catch (error) {
        console.error('Error in POST /api/investments:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
