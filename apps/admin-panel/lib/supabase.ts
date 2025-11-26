import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// TODO: Replace with your actual Supabase URL and anon key
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase credentials not found. Using mock data.');
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Database types (matching your schema)
export interface User {
  id: string;
  wallet_address: string;
  role: 'rider' | 'driver' | 'admin';
  email?: string;
  phone?: string;
  name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Driver {
  id: string;
  user_id: string;
  vehicle_type: string;
  vehicle_number: string;
  license_number: string;
  is_online: boolean;
  current_location?: any; // PostGIS geography
  rating: number;
  total_rides: number;
  created_at: string;
  updated_at: string;
}

export interface Ride {
  id: string;
  rider_id: string;
  driver_id?: string | null;
  status: 'pending' | 'searching' | 'matched' | 'driver_assigned' | 'driver_arriving' | 'in_progress' | 'completed' | 'cancelled';
  pickup_location?: any; // PostGIS geography
  dropoff_location?: any; // PostGIS geography
  pickup_address: string;
  dropoff_address: string;
  fare: number;
  distance: number; // in meters
  duration: number; // in seconds
  payment_channel_id?: string;
  payment_session_id?: string;
  created_at: string;
  updated_at: string;
  started_at?: string;
  completed_at?: string;
}

export interface Payment {
  id: string;
  ride_id: string;
  from_address: string;
  to_address: string;
  amount: string;
  token: string;
  channel_id: string;
  session_id?: string;
  status: 'pending' | 'completed' | 'failed';
  transaction_hash?: string;
  created_at: string;
}

