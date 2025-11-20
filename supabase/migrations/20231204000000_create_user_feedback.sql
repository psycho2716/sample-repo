-- Create User Feedback Table
-- This migration creates the user_feedback table for storing user feedback submissions

-- User Feedback Table
CREATE TABLE IF NOT EXISTS user_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'new' CHECK (status = ANY (ARRAY['new'::text, 'reviewed'::text, 'resolved'::text])),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_feedback_status ON user_feedback(status);
CREATE INDEX IF NOT EXISTS idx_user_feedback_created_at ON user_feedback(created_at DESC);

-- Enable RLS
ALTER TABLE user_feedback ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow public insert to user_feedback" ON user_feedback
    FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Only admins can read user_feedback" ON user_feedback
    FOR SELECT
    USING (is_admin());

CREATE POLICY "Only admins can update user_feedback" ON user_feedback
    FOR UPDATE
    USING (is_admin())
    WITH CHECK (is_admin());

CREATE POLICY "Only admins can delete user_feedback" ON user_feedback
    FOR DELETE
    USING (is_admin());

-- Trigger: Update updated_at timestamp
CREATE TRIGGER update_user_feedback_updated_at
    BEFORE UPDATE ON user_feedback
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

