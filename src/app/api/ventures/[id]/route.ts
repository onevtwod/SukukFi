import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/ventures/[id] - Get specific venture
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const ventureId = params.id;

        const { data: venture, error } = await supabase
            .from('ventures')
            .select(`
        *,
        profiles!owner_wallet (
          wallet_address,
          trust_level,
          successful_reports,
          failed_reports
        ),
        investments (
          id,
          investor_wallet,
          amount,
          created_at
        ),
        profit_reports (
          id,
          month,
          profit_amount,
          status,
          created_at
        )
      `)
            .eq('id', ventureId)
            .single();

        if (error) {
            console.error('Error fetching venture:', error);
            return NextResponse.json({ error: 'Venture not found' }, { status: 404 });
        }

        // Get backers count and total invested
        const { data: investments } = await supabase
            .from('investments')
            .select('investor_wallet, amount')
            .eq('venture_id', ventureId);

        const backersCount = new Set(investments?.map(inv => inv.investor_wallet) || []).size;
        const totalInvested = investments?.reduce((sum, inv) => sum + inv.amount, 0) || 0;

        return NextResponse.json({
            ...venture,
            backers_count: backersCount,
            total_invested: totalInvested,
        });
    } catch (error) {
        console.error('Error in GET /api/ventures/[id]:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PUT /api/ventures/[id] - Update venture
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const ventureId = params.id;
        const body = await request.json();
        const { walletAddress, ...updates } = body;

        // Verify ownership
        const { data: venture, error: fetchError } = await supabase
            .from('ventures')
            .select('owner_wallet')
            .eq('id', ventureId)
            .single();

        if (fetchError) {
            return NextResponse.json({ error: 'Venture not found' }, { status: 404 });
        }

        if (venture.owner_wallet !== walletAddress) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        const { data: updatedVenture, error } = await supabase
            .from('ventures')
            .update({
                ...updates,
                updated_at: new Date().toISOString(),
            })
            .eq('id', ventureId)
            .select()
            .single();

        if (error) {
            console.error('Error updating venture:', error);
            return NextResponse.json({ error: 'Failed to update venture' }, { status: 500 });
        }

        return NextResponse.json({ venture: updatedVenture });
    } catch (error) {
        console.error('Error in PUT /api/ventures/[id]:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
