-- SukukFi Database Schema for Supabase
-- Run this SQL in your Supabase SQL editor

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_address TEXT UNIQUE NOT NULL,
  trust_level INTEGER DEFAULT 0 CHECK (trust_level >= 0 AND trust_level <= 4),
  successful_reports INTEGER DEFAULT 0,
  failed_reports INTEGER DEFAULT 0,
  total_ventures INTEGER DEFAULT 0,
  max_funding_limit INTEGER DEFAULT 500,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create ventures table
CREATE TABLE IF NOT EXISTS ventures (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_wallet TEXT NOT NULL REFERENCES profiles(wallet_address),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  long_description TEXT,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  funding_goal INTEGER NOT NULL CHECK (funding_goal > 0),
  amount_raised INTEGER DEFAULT 0,
  profit_share_percentage INTEGER NOT NULL CHECK (profit_share_percentage > 0 AND profit_share_percentage <= 50),
  duration_months INTEGER NOT NULL CHECK (duration_months > 0),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'fully_funded', 'under_review', 'suspended', 'completed')),
  trust_level INTEGER DEFAULT 0,
  flag_count INTEGER DEFAULT 0,
  smart_contract_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create investments table
CREATE TABLE IF NOT EXISTS investments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  venture_id UUID NOT NULL REFERENCES ventures(id) ON DELETE CASCADE,
  investor_wallet TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount > 0),
  transaction_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create profit_reports table
CREATE TABLE IF NOT EXISTS profit_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  venture_id UUID NOT NULL REFERENCES ventures(id) ON DELETE CASCADE,
  month TEXT NOT NULL,
  profit_amount INTEGER NOT NULL CHECK (profit_amount >= 0),
  verification_hash TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewer_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reviewed_at TIMESTAMP WITH TIME ZONE
);

-- Create flags table
CREATE TABLE IF NOT EXISTS flags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  venture_id UUID NOT NULL REFERENCES ventures(id) ON DELETE CASCADE,
  reporter_wallet TEXT NOT NULL,
  reason TEXT NOT NULL,
  evidence_hash TEXT,
  status TEXT DEFAULT 'under_review' CHECK (status IN ('under_review', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  venture_id UUID NOT NULL REFERENCES ventures(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('bank_statement', 'receipt', 'evidence')),
  file_hash TEXT NOT NULL,
  ipfs_hash TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_wallet_address ON profiles(wallet_address);
CREATE INDEX IF NOT EXISTS idx_ventures_owner_wallet ON ventures(owner_wallet);
CREATE INDEX IF NOT EXISTS idx_ventures_status ON ventures(status);
CREATE INDEX IF NOT EXISTS idx_ventures_category ON ventures(category);
CREATE INDEX IF NOT EXISTS idx_investments_venture_id ON investments(venture_id);
CREATE INDEX IF NOT EXISTS idx_investments_investor_wallet ON investments(investor_wallet);
CREATE INDEX IF NOT EXISTS idx_profit_reports_venture_id ON profit_reports(venture_id);
CREATE INDEX IF NOT EXISTS idx_flags_venture_id ON flags(venture_id);
CREATE INDEX IF NOT EXISTS idx_documents_venture_id ON documents(venture_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ventures_updated_at BEFORE UPDATE ON ventures
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ventures ENABLE ROW LEVEL SECURITY;
ALTER TABLE investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE profit_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Profiles are viewable by everyone" ON profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" ON profiles
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own profile" ON profiles
    FOR UPDATE USING (true);

-- Ventures policies
CREATE POLICY "Ventures are viewable by everyone" ON ventures
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own ventures" ON ventures
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own ventures" ON ventures
    FOR UPDATE USING (true);

-- Investments policies
CREATE POLICY "Investments are viewable by everyone" ON investments
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own investments" ON investments
    FOR INSERT WITH CHECK (true);

-- Profit reports policies
CREATE POLICY "Profit reports are viewable by everyone" ON profit_reports
    FOR SELECT USING (true);

CREATE POLICY "Venture owners can insert profit reports" ON profit_reports
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM ventures 
            WHERE ventures.id = venture_id 
            AND ventures.owner_wallet = current_setting('request.jwt.claims', true)::json->>'wallet_address'
        )
    );

-- Flags policies
CREATE POLICY "Flags are viewable by everyone" ON flags
    FOR SELECT USING (true);

CREATE POLICY "Users can insert flags" ON flags
    FOR INSERT WITH CHECK (true);

-- Documents policies
CREATE POLICY "Documents are viewable by everyone" ON documents
    FOR SELECT USING (true);

CREATE POLICY "Venture owners can insert documents" ON documents
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM ventures 
            WHERE ventures.id = venture_id 
            AND ventures.owner_wallet = current_setting('request.jwt.claims', true)::json->>'wallet_address'
        )
    );

-- Functions for trust level management
CREATE OR REPLACE FUNCTION update_trust_level()
RETURNS TRIGGER AS $$
DECLARE
    new_trust_level INTEGER;
    new_max_funding INTEGER;
BEGIN
    -- Calculate new trust level based on successful reports
    new_trust_level := LEAST(4, FLOOR(NEW.successful_reports / 3.0));
    
    -- Calculate new max funding limit
    CASE new_trust_level
        WHEN 0 THEN new_max_funding := 500;
        WHEN 1 THEN new_max_funding := 1000;
        WHEN 2 THEN new_max_funding := 2000;
        WHEN 3 THEN new_max_funding := 3000;
        WHEN 4 THEN new_max_funding := 5000;
        ELSE new_max_funding := 500;
    END CASE;
    
    -- Update trust level and max funding limit
    NEW.trust_level := new_trust_level;
    NEW.max_funding_limit := new_max_funding;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for automatic trust level updates
CREATE TRIGGER update_trust_level_trigger
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_trust_level();

-- Function to get venture statistics
CREATE OR REPLACE FUNCTION get_venture_stats(venture_uuid UUID)
RETURNS TABLE (
    backers_count BIGINT,
    total_invested BIGINT,
    total_profit_shared BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(DISTINCT i.investor_wallet) as backers_count,
        COALESCE(SUM(i.amount), 0) as total_invested,
        COALESCE(SUM(pr.profit_amount), 0) as total_profit_shared
    FROM ventures v
    LEFT JOIN investments i ON v.id = i.venture_id
    LEFT JOIN profit_reports pr ON v.id = pr.venture_id AND pr.status = 'approved'
    WHERE v.id = venture_uuid
    GROUP BY v.id;
END;
$$ LANGUAGE plpgsql;

-- Insert sample data for testing
INSERT INTO profiles (wallet_address, trust_level, successful_reports, failed_reports, total_ventures, max_funding_limit)
VALUES 
    ('Ahmad1234567890123456789012345678901234567890', 2, 6, 1, 3, 2000),
    ('Fatimah1234567890123456789012345678901234567890', 1, 3, 0, 2, 1000),
    ('Hassan1234567890123456789012345678901234567890', 3, 9, 0, 5, 3000)
ON CONFLICT (wallet_address) DO NOTHING;

INSERT INTO ventures (owner_wallet, title, description, long_description, category, location, funding_goal, amount_raised, profit_share_percentage, duration_months, status, trust_level)
VALUES 
    ('Ahmad1234567890123456789012345678901234567890', 'Ahmad''s Nasi Lemak Stall', 'Traditional nasi lemak stall looking to expand with new equipment and ingredients', 'Ahmad has been serving authentic Malaysian nasi lemak for over 5 years from his humble stall in the heart of Kuala Lumpur. His secret family recipe has garnered a loyal following, with customers often waiting in line for his signature coconut rice and sambal.', 'Food & Beverage', 'Kuala Lumpur, Malaysia', 500, 350, 15, 6, 'active', 2),
    ('Fatimah1234567890123456789012345678901234567890', 'Fatimah''s Tailoring Service', 'Home-based tailoring service seeking funds for premium fabrics and sewing machines', 'Fatimah specializes in traditional Malaysian clothing and modern fashion. She needs new equipment to expand her business and serve more customers.', 'Fashion', 'Johor Bahru, Malaysia', 800, 120, 12, 8, 'active', 1),
    ('Hassan1234567890123456789012345678901234567890', 'Hassan''s Mobile Repair Shop', 'Mobile phone repair service expanding to include laptop repairs', 'Hassan has been repairing mobile phones for 3 years and wants to expand into laptop repairs to serve the growing tech community.', 'Technology', 'Penang, Malaysia', 1200, 900, 18, 10, 'active', 3)
ON CONFLICT DO NOTHING;

-- Grant necessary permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;
