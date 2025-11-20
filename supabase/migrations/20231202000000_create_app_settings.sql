-- Create App Settings Table
-- This migration creates the app_settings table for storing application configuration

-- App Settings Table
CREATE TABLE IF NOT EXISTS app_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT NOT NULL UNIQUE,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_app_settings_key ON app_settings(key);

-- Enable RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow public read access to app_settings" ON app_settings
    FOR SELECT
    USING (true);

CREATE POLICY "Only admins can insert app_settings" ON app_settings
    FOR INSERT
    WITH CHECK (is_admin());

CREATE POLICY "Only admins can update app_settings" ON app_settings
    FOR UPDATE
    USING (is_admin())
    WITH CHECK (is_admin());

CREATE POLICY "Only admins can delete app_settings" ON app_settings
    FOR DELETE
    USING (is_admin());

-- Trigger: Update updated_at timestamp
CREATE TRIGGER update_app_settings_updated_at
    BEFORE UPDATE ON app_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

