import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/ventures - List all ventures
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');
        const status = searchParams.get('status');
        const limit = parseInt(searchParams.get('limit') || '20');
        const offset = parseInt(searchParams.get('offset') || '0');

        let query = supabase
            .from('ventures')
            .select(`
        *,
        profiles!owner_wallet (
          wallet_address,
          trust_level
        )
      `)
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (category && category !== 'all') {
            query = query.eq('category', category);
        }

        if (status) {
            query = query.eq('status', status);
        }

        const { data: ventures, error } = await query;

        if (error) {
            console.error('Error fetching ventures:', error);
            return NextResponse.json({ error: 'Failed to fetch ventures' }, { status: 500 });
        }

        return NextResponse.json({ ventures });
    } catch (error) {
        console.error('Error in GET /api/ventures:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST /api/ventures - Create a new venture
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            walletAddress,
            title,
            description,
            longDescription,
            category,
            location,
            fundingGoal,
            profitSharePercentage,
            durationMonths,
            useOfFunds,
            timeline,
        } = body;

        // Validate required fields
        if (!walletAddress || !title || !description || !category || !location || !fundingGoal || !profitSharePercentage || !durationMonths) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Get or create user profile
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('wallet_address', walletAddress)
            .single();

        if (profileError && profileError.code !== 'PGRST116') {
            console.error('Error fetching profile:', profileError);
            return NextResponse.json({ error: 'Failed to fetch user profile' }, { status: 500 });
        }

        let userProfile = profile;
        if (!userProfile) {
            // Create new profile
            const { data: newProfile, error: createError } = await supabase
                .from('profiles')
                .insert({
                    wallet_address: walletAddress,
                    trust_level: 0,
                    successful_reports: 0,
                    failed_reports: 0,
                    total_ventures: 0,
                    max_funding_limit: 500, // Level 0 limit
                })
                .select()
                .single();

            if (createError) {
                console.error('Error creating profile:', createError);
                return NextResponse.json({ error: 'Failed to create user profile' }, { status: 500 });
            }
            userProfile = newProfile;
        }

        // Validate funding goal against trust level
        if (fundingGoal > userProfile.max_funding_limit) {
            return NextResponse.json({
                error: `Funding goal exceeds your trust level limit of RM ${userProfile.max_funding_limit}`
            }, { status: 400 });
        }

        // Create venture
        const { data: venture, error: ventureError } = await supabase
            .from('ventures')
            .insert({
                owner_wallet: walletAddress,
                title,
                description,
                long_description: longDescription,
                category,
                location,
                funding_goal: fundingGoal,
                amount_raised: 0,
                profit_share_percentage: profitSharePercentage,
                duration_months: durationMonths,
                status: 'active',
                trust_level: userProfile.trust_level,
                flag_count: 0,
            })
            .select()
            .single();

        if (ventureError) {
            console.error('Error creating venture:', ventureError);
            return NextResponse.json({ error: 'Failed to create venture' }, { status: 500 });
        }

        // Update user's total ventures count
        await supabase
            .from('profiles')
            .update({ total_ventures: userProfile.total_ventures + 1 })
            .eq('wallet_address', walletAddress);

        return NextResponse.json({ venture }, { status: 201 });
    } catch (error) {
        console.error('Error in POST /api/ventures:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
