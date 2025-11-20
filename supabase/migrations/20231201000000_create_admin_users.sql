-- Create Admin Users Table
-- This migration creates the admin_users table for managing admin user accounts

-- Admin Users Table
CREATE TABLE IF NOT EXISTS admin_users (
    user_id UUID NOT NULL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Foreign Key Constraint
ALTER TABLE admin_users
    ADD CONSTRAINT admin_users_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users(id);

-- Indexes (created automatically by PRIMARY KEY and UNIQUE constraints)
-- admin_users_pkey on user_id
-- admin_users_email_key on email

-- Enable RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Only admins can read admin_users" ON admin_users
    FOR SELECT
    USING (
        user_id = auth.uid() OR
        user_id IN (SELECT user_id FROM admin_users WHERE user_id = auth.uid())
    );

-- Trigger: Protect Primary Admin
-- This trigger prevents deletion of the primary admin account
CREATE OR REPLACE FUNCTION prevent_primary_admin_deletion()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    IF OLD.email = 'admin@ai-assess.app' THEN
        RAISE EXCEPTION 'Cannot delete the primary admin account (admin@ai-assess.app)';
    END IF;
    RETURN OLD;
END;
$$;

CREATE TRIGGER protect_primary_admin_trigger
    BEFORE DELETE ON admin_users
    FOR EACH ROW
    EXECUTE FUNCTION prevent_primary_admin_deletion();

