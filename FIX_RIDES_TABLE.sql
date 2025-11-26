-- Fix rides table to allow NULL locations (for MVP)
-- Run this in Supabase SQL Editor

-- Make pickup_location and dropoff_location nullable
ALTER TABLE rides ALTER COLUMN pickup_location DROP NOT NULL;
ALTER TABLE rides ALTER COLUMN dropoff_location DROP NOT NULL;

