import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string;
                    wallet_address: string;
                    trust_level: number;
                    successful_reports: number;
                    failed_reports: number;
                    total_ventures: number;
                    max_funding_limit: number;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    wallet_address: string;
                    trust_level?: number;
                    successful_reports?: number;
                    failed_reports?: number;
                    total_ventures?: number;
                    max_funding_limit?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    wallet_address?: string;
                    trust_level?: number;
                    successful_reports?: number;
                    failed_reports?: number;
                    total_ventures?: number;
                    max_funding_limit?: number;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            ventures: {
                Row: {
                    id: string;
                    owner_wallet: string;
                    title: string;
                    description: string;
                    long_description: string;
                    category: string;
                    location: string;
                    funding_goal: number;
                    amount_raised: number;
                    profit_share_percentage: number;
                    duration_months: number;
                    status: 'active' | 'fully_funded' | 'under_review' | 'suspended' | 'completed';
                    trust_level: number;
                    flag_count: number;
                    created_at: string;
                    updated_at: string;
                    smart_contract_address?: string;
                };
                Insert: {
                    id?: string;
                    owner_wallet: string;
                    title: string;
                    description: string;
                    long_description: string;
                    category: string;
                    location: string;
                    funding_goal: number;
                    amount_raised?: number;
                    profit_share_percentage: number;
                    duration_months: number;
                    status?: 'active' | 'fully_funded' | 'under_review' | 'suspended' | 'completed';
                    trust_level: number;
                    flag_count?: number;
                    created_at?: string;
                    updated_at?: string;
                    smart_contract_address?: string;
                };
                Update: {
                    id?: string;
                    owner_wallet?: string;
                    title?: string;
                    description?: string;
                    long_description?: string;
                    category?: string;
                    location?: string;
                    funding_goal?: number;
                    amount_raised?: number;
                    profit_share_percentage?: number;
                    duration_months?: number;
                    status?: 'active' | 'fully_funded' | 'under_review' | 'suspended' | 'completed';
                    trust_level?: number;
                    flag_count?: number;
                    created_at?: string;
                    updated_at?: string;
                    smart_contract_address?: string;
                };
            };
            investments: {
                Row: {
                    id: string;
                    venture_id: string;
                    investor_wallet: string;
                    amount: number;
                    transaction_hash?: string;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    venture_id: string;
                    investor_wallet: string;
                    amount: number;
                    transaction_hash?: string;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    venture_id?: string;
                    investor_wallet?: string;
                    amount?: number;
                    transaction_hash?: string;
                    created_at?: string;
                };
            };
            profit_reports: {
                Row: {
                    id: string;
                    venture_id: string;
                    month: string;
                    profit_amount: number;
                    verification_hash: string;
                    status: 'pending' | 'approved' | 'rejected';
                    reviewer_notes?: string;
                    created_at: string;
                    reviewed_at?: string;
                };
                Insert: {
                    id?: string;
                    venture_id: string;
                    month: string;
                    profit_amount: number;
                    verification_hash: string;
                    status?: 'pending' | 'approved' | 'rejected';
                    reviewer_notes?: string;
                    created_at?: string;
                    reviewed_at?: string;
                };
                Update: {
                    id?: string;
                    venture_id?: string;
                    month?: string;
                    profit_amount?: number;
                    verification_hash?: string;
                    status?: 'pending' | 'approved' | 'rejected';
                    reviewer_notes?: string;
                    created_at?: string;
                    reviewed_at?: string;
                };
            };
            flags: {
                Row: {
                    id: string;
                    venture_id: string;
                    reporter_wallet: string;
                    reason: string;
                    evidence_hash: string;
                    status: 'under_review' | 'approved' | 'rejected';
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    venture_id: string;
                    reporter_wallet: string;
                    reason: string;
                    evidence_hash: string;
                    status?: 'under_review' | 'approved' | 'rejected';
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    venture_id?: string;
                    reporter_wallet?: string;
                    reason?: string;
                    evidence_hash?: string;
                    status?: 'under_review' | 'approved' | 'rejected';
                    created_at?: string;
                };
            };
            documents: {
                Row: {
                    id: string;
                    venture_id: string;
                    type: 'bank_statement' | 'receipt' | 'evidence';
                    file_hash: string;
                    ipfs_hash: string;
                    file_name: string;
                    file_size: number;
                    mime_type: string;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    venture_id: string;
                    type: 'bank_statement' | 'receipt' | 'evidence';
                    file_hash: string;
                    ipfs_hash: string;
                    file_name: string;
                    file_size: number;
                    mime_type: string;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    venture_id?: string;
                    type?: 'bank_statement' | 'receipt' | 'evidence';
                    file_hash?: string;
                    ipfs_hash?: string;
                    file_name?: string;
                    file_size?: number;
                    mime_type?: string;
                    created_at?: string;
                };
            };
        };
    };
}
