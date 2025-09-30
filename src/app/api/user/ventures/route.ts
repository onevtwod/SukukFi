import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/user/ventures - Get user's ventures
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const walletAddress = searchParams.get('walletAddress');

        if (!walletAddress) {
            return NextResponse.json({ error: 'Wallet address is required' }, { status: 400 });
        }

        const { data: ventures, error } = await supabase
            .from('ventures')
            .select(`
        *,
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
            .eq('owner_wallet', walletAddress)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching user ventures:', error);
            return NextResponse.json({ error: 'Failed to fetch ventures' }, { status: 500 });
        }

        // Calculate additional data for each venture
        const venturesWithStats = ventures.map(venture => {
            const backersCount = new Set(venture.investments?.map(inv => inv.investor_wallet) || []).size;
            const totalInvested = venture.investments?.reduce((sum, inv) => sum + inv.amount, 0) || 0;
            const totalProfitShared = venture.profit_reports
                ?.filter(report => report.status === 'approved')
                .reduce((sum, report) => sum + report.profit_amount, 0) || 0;

            return {
                ...venture,
                backers_count: backersCount,
                total_invested: totalInvested,
                total_profit_shared: totalProfitShared,
            };
        });

        return NextResponse.json({ ventures: venturesWithStats });
    } catch (error) {
        console.error('Error in GET /api/user/ventures:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
