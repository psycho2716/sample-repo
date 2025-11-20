-- Script to add admin@ai-assess.app as admin user
--
-- IMPORTANT: This script requires you to first create the user in Supabase Auth Dashboard
--
-- Steps:
-- 1. Go to Supabase Dashboard → Authentication → Users
-- 2. Click "Add User"
-- 3. Email: admin@ai-assess.app
-- 4. Password: (Set a secure password)
-- 5. Click "Create User"
-- 6. Copy the User ID that is generated
-- 7. Replace 'USER_ID_HERE' below with the actual User ID
-- 8. Run this SQL in Supabase SQL Editor

-- Add user to admin_users table
INSERT INTO
    admin_users (user_id, email)
VALUES (
        'USER_ID_HERE',
        'admin@ai-assess.app'
    ) ON CONFLICT (email) DO NOTHING;

-- Verify the user was added
SELECT * FROM admin_users WHERE email = 'admin@ai-assess.app';