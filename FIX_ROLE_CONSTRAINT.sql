-- Fix role constraint in users table
-- Run this in Supabase SQL Editor

-- First, drop the existing constraint if it exists (in case it's wrong)
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;

-- Add the correct constraint
ALTER TABLE users ADD CONSTRAINT users_role_check 
  CHECK (role IN ('rider', 'driver', 'admin'));

-- Verify it works
SELECT constraint_name, constraint_type 
FROM information_schema.table_constraints 
WHERE table_name = 'users' AND constraint_name = 'users_role_check';

