import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/user/profile - Get user profile
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const walletAddress = searchParams.get('walletAddress');

        if (!walletAddress) {
            return NextResponse.json({ error: 'Wallet address is required' }, { status: 400 });
        }

        const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('wallet_address', walletAddress)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                // Profile doesn't exist, create default one
                const { data: newProfile, error: createError } = await supabase
                    .from('profiles')
                    .insert({
                        wallet_address: walletAddress,
                        trust_level: 0,
                        successful_reports: 0,
                        failed_reports: 0,
                        total_ventures: 0,
                        max_funding_limit: 500,
                    })
                    .select()
                    .single();

                if (createError) {
                    console.error('Error creating profile:', createError);
                    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 });
                }

                return NextResponse.json({ profile: newProfile });
            }

            console.error('Error fetching profile:', error);
            return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
        }

        return NextResponse.json({ profile });
    } catch (error) {
        console.error('Error in GET /api/user/profile:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PUT /api/user/profile - Update user profile
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { walletAddress, ...updates } = body;

        if (!walletAddress) {
            return NextResponse.json({ error: 'Wallet address is required' }, { status: 400 });
        }

        const { data: profile, error } = await supabase
            .from('profiles')
            .update({
                ...updates,
                updated_at: new Date().toISOString(),
            })
            .eq('wallet_address', walletAddress)
            .select()
            .single();

        if (error) {
            console.error('Error updating profile:', error);
            return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
        }

        return NextResponse.json({ profile });
    } catch (error) {
        console.error('Error in PUT /api/user/profile:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
