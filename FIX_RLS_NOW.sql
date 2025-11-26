-- COPY THIS ENTIRE FILE AND RUN IN SUPABASE SQL EDITOR
-- This fixes the "row-level security policy" error

-- Fix Users table
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Users can update their own data" ON users;

CREATE POLICY "Allow public user creation" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public user viewing" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public user updates" ON users FOR UPDATE USING (true) WITH CHECK (true);

-- Fix Rides table
CREATE POLICY "Allow public ride creation" ON rides FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public ride viewing" ON rides FOR SELECT USING (true);
CREATE POLICY "Allow public ride updates" ON rides FOR UPDATE USING (true) WITH CHECK (true);

-- Fix Drivers table
CREATE POLICY "Allow public driver creation" ON drivers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public driver viewing" ON drivers FOR SELECT USING (true);
CREATE POLICY "Allow public driver updates" ON drivers FOR UPDATE USING (true) WITH CHECK (true);

-- Fix Payments table
CREATE POLICY "Allow public payment creation" ON payments FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public payment viewing" ON payments FOR SELECT USING (true);
CREATE POLICY "Allow public payment updates" ON payments FOR UPDATE USING (true) WITH CHECK (true);

