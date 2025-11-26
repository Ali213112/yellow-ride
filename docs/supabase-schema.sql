-- Yellow Ride Supabase Schema
-- Enable PostGIS extension for geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('rider', 'driver', 'admin')),
  email TEXT,
  phone TEXT,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Drivers table
CREATE TABLE IF NOT EXISTS drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL,
  vehicle_number TEXT NOT NULL,
  license_number TEXT NOT NULL,
  is_online BOOLEAN DEFAULT false,
  current_location GEOGRAPHY(POINT, 4326),
  rating DECIMAL(3, 2) DEFAULT 0.00,
  total_rides INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Rides table
CREATE TABLE IF NOT EXISTS rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rider_id UUID REFERENCES users(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN (
    'pending', 'searching', 'matched', 'driver_assigned',
    'driver_arriving', 'in_progress', 'completed', 'cancelled'
  )),
  pickup_location GEOGRAPHY(POINT, 4326), -- Optional for MVP (will add geocoding later)
  dropoff_location GEOGRAPHY(POINT, 4326), -- Optional for MVP (will add geocoding later)
  pickup_address TEXT,
  dropoff_address TEXT,
  fare DECIMAL(10, 2) NOT NULL,
  distance INTEGER NOT NULL, -- in meters
  duration INTEGER NOT NULL, -- in seconds
  payment_channel_id TEXT,
  payment_session_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID REFERENCES rides(id) ON DELETE CASCADE,
  from_address TEXT NOT NULL,
  to_address TEXT NOT NULL,
  amount TEXT NOT NULL, -- Store as string for precision
  token TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  session_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed')),
  transaction_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_wallet_address ON users(wallet_address);
CREATE INDEX IF NOT EXISTS idx_drivers_user_id ON drivers(user_id);
CREATE INDEX IF NOT EXISTS idx_drivers_is_online ON drivers(is_online);
CREATE INDEX IF NOT EXISTS idx_drivers_location ON drivers USING GIST(current_location);
CREATE INDEX IF NOT EXISTS idx_rides_rider_id ON rides(rider_id);
CREATE INDEX IF NOT EXISTS idx_rides_driver_id ON rides(driver_id);
CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status);
CREATE INDEX IF NOT EXISTS idx_rides_pickup_location ON rides USING GIST(pickup_location);
CREATE INDEX IF NOT EXISTS idx_rides_dropoff_location ON rides USING GIST(dropoff_location);
CREATE INDEX IF NOT EXISTS idx_payments_ride_id ON payments(ride_id);
CREATE INDEX IF NOT EXISTS idx_payments_channel_id ON payments(channel_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_drivers_updated_at BEFORE UPDATE ON drivers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rides_updated_at BEFORE UPDATE ON rides
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- MVP-friendly RLS policies (allow public access for development)
-- TODO: Make more restrictive for production

-- Users: Allow public creation and viewing (for MVP)
CREATE POLICY "Allow public user creation" ON users
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public user viewing" ON users
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public user updates" ON users
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Rides: Allow public access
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

-- Drivers: Allow public access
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

-- Payments: Allow public access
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

