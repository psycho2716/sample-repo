-- Create Stardust System Tables
-- This migration creates tables for the Tetris game Stardust rewards system

-- Stardust Balances Table
CREATE TABLE IF NOT EXISTS stardust_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address TEXT NOT NULL UNIQUE,
    balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
    total_earned INTEGER NOT NULL DEFAULT 0,
    total_spent INTEGER NOT NULL DEFAULT 0,
    last_transaction_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for stardust_balances
CREATE INDEX IF NOT EXISTS idx_stardust_balances_ip ON stardust_balances(ip_address);

-- Stardust Transactions Table
CREATE TABLE IF NOT EXISTS stardust_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address TEXT NOT NULL,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('earned', 'spent', 'reset')),
    amount INTEGER NOT NULL,
    source TEXT,
    reference_id UUID,
    balance_after INTEGER NOT NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for stardust_transactions
CREATE INDEX IF NOT EXISTS idx_stardust_transactions_ip ON stardust_transactions(ip_address);
CREATE INDEX IF NOT EXISTS idx_stardust_transactions_created ON stardust_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stardust_transactions_type ON stardust_transactions(transaction_type);

-- Tetris Game Sessions Table
CREATE TABLE IF NOT EXISTS tetris_game_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address TEXT NOT NULL,
    level INTEGER NOT NULL CHECK (level >= 1 AND level <= 5),
    score INTEGER NOT NULL DEFAULT 0,
    lines_cleared INTEGER NOT NULL DEFAULT 0,
    max_combo INTEGER NOT NULL DEFAULT 0,
    game_duration INTEGER NOT NULL,
    stardust_earned INTEGER NOT NULL DEFAULT 0,
    completed BOOLEAN NOT NULL DEFAULT false,
    game_state JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for tetris_game_sessions
CREATE INDEX IF NOT EXISTS idx_tetris_sessions_ip ON tetris_game_sessions(ip_address);
CREATE INDEX IF NOT EXISTS idx_tetris_sessions_created ON tetris_game_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tetris_sessions_level ON tetris_game_sessions(level);

-- Function: Award Stardust
CREATE OR REPLACE FUNCTION award_stardust(
    p_ip_address TEXT,
    p_amount INTEGER,
    p_source TEXT,
    p_reference_id UUID DEFAULT NULL
) RETURNS INTEGER AS $$
DECLARE
    v_balance_id UUID;
    v_new_balance INTEGER;
    v_transaction_id UUID;
BEGIN
    -- Get or create balance record
    INSERT INTO stardust_balances (ip_address, balance, total_earned)
    VALUES (p_ip_address, p_amount, p_amount)
    ON CONFLICT (ip_address) 
    DO UPDATE SET 
        balance = stardust_balances.balance + p_amount,
        total_earned = stardust_balances.total_earned + p_amount,
        last_transaction_at = now(),
        updated_at = now()
    RETURNING id, balance INTO v_balance_id, v_new_balance;
    
    -- Create transaction record
    INSERT INTO stardust_transactions (
        ip_address,
        transaction_type,
        amount,
        source,
        reference_id,
        balance_after
    ) VALUES (
        p_ip_address,
        'earned',
        p_amount,
        p_source,
        p_reference_id,
        v_new_balance
    ) RETURNING id INTO v_transaction_id;
    
    RETURN v_new_balance;
END;
$$ LANGUAGE plpgsql;

-- Function: Get Stardust Balance
CREATE OR REPLACE FUNCTION get_stardust_balance(p_ip_address TEXT)
RETURNS TABLE (
    balance INTEGER,
    total_earned INTEGER,
    total_spent INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(sb.balance, 0)::INTEGER as balance,
        COALESCE(sb.total_earned, 0)::INTEGER as total_earned,
        COALESCE(sb.total_spent, 0)::INTEGER as total_spent
    FROM stardust_balances sb
    WHERE sb.ip_address = p_ip_address
    
    UNION ALL
    
    SELECT 0, 0, 0
    WHERE NOT EXISTS (
        SELECT 1 FROM stardust_balances WHERE ip_address = p_ip_address
    )
    LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Enable RLS on all tables
ALTER TABLE stardust_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE stardust_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tetris_game_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies (allow all operations for now - can be restricted later)
CREATE POLICY "Allow all operations on stardust_balances" ON stardust_balances
    FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on stardust_transactions" ON stardust_transactions
    FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on tetris_game_sessions" ON tetris_game_sessions
    FOR ALL USING (true) WITH CHECK (true);

