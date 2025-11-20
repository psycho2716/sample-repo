-- Create Generation Points Table
-- This migration creates the generation_points table for tracking generation points per user IP address

-- Generation Points Table
CREATE TABLE IF NOT EXISTS generation_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address TEXT NOT NULL UNIQUE,
    remaining_points INTEGER NOT NULL DEFAULT 10920,
    reset_at BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table Comment
COMMENT ON TABLE generation_points IS 'Tracks generation points per user IP address for rate limiting';

-- Column Comments
COMMENT ON COLUMN generation_points.ip_address IS 'Public IP address of the user';
COMMENT ON COLUMN generation_points.remaining_points IS 'Current remaining generation points';
COMMENT ON COLUMN generation_points.reset_at IS 'Unix timestamp (milliseconds) when points will reset';

-- Indexes
CREATE INDEX IF NOT EXISTS idx_generation_points_ip_address ON generation_points(ip_address);
CREATE INDEX IF NOT EXISTS idx_generation_points_reset_at ON generation_points(reset_at);

-- Enable RLS
ALTER TABLE generation_points ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Service role can manage generation points" ON generation_points
    FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Trigger: Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_generation_points_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER update_generation_points_updated_at
    BEFORE UPDATE ON generation_points
    FOR EACH ROW
    EXECUTE FUNCTION update_generation_points_updated_at();

