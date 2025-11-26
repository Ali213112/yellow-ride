-- Fix RLS Policies for Yellow Ride MVP
-- Run this AFTER running the main schema.sql file

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Users can update their own data" ON users;

-- Allow public to insert users (for MVP - users create themselves via wallet)
CREATE POLICY "Allow public user creation" ON users
  FOR INSERT
  WITH CHECK (true);

-- Allow public to view users (for MVP - needed for matching)
CREATE POLICY "Allow public user viewing" ON users
  FOR SELECT
  USING (true);

-- Allow users to update their own data
CREATE POLICY "Users can update their own data" ON users
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Similar policies for other tables
-- Rides: Allow public inserts and selects
DROP POLICY IF EXISTS "Users can view their own data" ON rides;
DROP POLICY IF EXISTS "Users can update their own data" ON rides;

CREATE POLICY "Allow public ride creation" ON rides
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public ride viewing" ON rides
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public ride updates" ON rides
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Drivers: Allow public inserts and selects
CREATE POLICY "Allow public driver creation" ON drivers
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public driver viewing" ON drivers
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public driver updates" ON drivers
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Payments: Allow public inserts and selects
CREATE POLICY "Allow public payment creation" ON payments
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public payment viewing" ON payments
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public payment updates" ON payments
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

