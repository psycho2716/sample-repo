-- Create Features Table
-- This migration creates the features table for managing application features

-- Features Table
CREATE TABLE IF NOT EXISTS features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    icon_name TEXT NOT NULL,
    icon_color TEXT NOT NULL DEFAULT 'text-neon-green',
    href TEXT NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT false,
    coming_soon BOOLEAN NOT NULL DEFAULT false,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    generation_cost INTEGER DEFAULT 1820
);

-- Column Comments
COMMENT ON COLUMN features.generation_cost IS 'Generation points cost for this feature. Default is 1820 points per generation.';

-- Enable RLS
ALTER TABLE features ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow public read access to features" ON features
    FOR SELECT
    USING (true);

CREATE POLICY "Allow admin users to manage features" ON features
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM admin_users WHERE admin_users.user_id = auth.uid()
        )
    );

-- Trigger: Update updated_at timestamp
CREATE TRIGGER update_features_updated_at
    BEFORE UPDATE ON features
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

