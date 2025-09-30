import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/user/investments - Get user's investments
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const walletAddress = searchParams.get('walletAddress');

        if (!walletAddress) {
            return NextResponse.json({ error: 'Wallet address is required' }, { status: 400 });
        }

        const { data: investments, error } = await supabase
            .from('investments')
            .select(`
        *,
        ventures (
          id,
          title,
          profit_share_percentage,
          status,
          owner_wallet
        )
      `)
            .eq('investor_wallet', walletAddress)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching user investments:', error);
            return NextResponse.json({ error: 'Failed to fetch investments' }, { status: 500 });
        }

        // Calculate returns for each investment
        const investmentsWithReturns = await Promise.all(
            investments.map(async (investment) => {
                // Get profit reports for this venture
                const { data: profitReports } = await supabase
                    .from('profit_reports')
                    .select('profit_amount, status')
                    .eq('venture_id', investment.venture_id)
                    .eq('status', 'approved');

                // Calculate total returns based on profit share percentage
                const totalReturns = profitReports
                    ?.reduce((sum, report) => {
                        const profitShare = (report.profit_amount * investment.ventures.profit_share_percentage) / 100;
                        const investorShare = (profitShare * investment.amount) / investment.ventures.funding_goal;
                        return sum + investorShare;
                    }, 0) || 0;

                const roi = investment.amount > 0 ? ((totalReturns / investment.amount) * 100) : 0;

                return {
                    ...investment,
                    total_returns: totalReturns,
                    roi: roi,
                };
            })
        );

        // Calculate total stats
        const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);
        const totalReturns = investmentsWithReturns.reduce((sum, inv) => sum + inv.total_returns, 0);

        return NextResponse.json({
            investments: investmentsWithReturns,
            stats: {
                total_invested: totalInvested,
                total_returns: totalReturns,
                total_ventures: investments.length,
            }
        });
    } catch (error) {
        console.error('Error in GET /api/user/investments:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
