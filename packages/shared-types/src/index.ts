/**
 * Shared TypeScript types for Yellow Ride
 */

// User Types
export type UserRole = 'rider' | 'driver' | 'admin';

export interface User {
  id: string;
  walletAddress: string;
  role: UserRole;
  email?: string;
  phone?: string;
  name?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// Ride Types
export type RideStatus = 
  | 'pending' 
  | 'searching' 
  | 'matched' 
  | 'driver_assigned' 
  | 'driver_arriving' 
  | 'in_progress' 
  | 'completed' 
  | 'cancelled';

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  timestamp?: string;
}

export interface Ride {
  id: string;
  riderId: string;
  driverId?: string;
  status: RideStatus;
  pickupLocation: Location;
  dropoffLocation: Location;
  fare: number;
  distance: number; // in meters
  duration: number; // in seconds
  paymentChannelId?: string;
  paymentSessionId?: string;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
}

// Yellow Network Types
export interface YellowChannel {
  channelId: string;
  status: 'open' | 'closed' | 'pending';
  token: string;
  balances?: {
    [address: string]: string;
  };
}

export interface YellowSession {
  sessionId: string;
  channelId: string;
  participants: string[];
  status: 'active' | 'closed';
  createdAt: string;
}

// Payment Types
export interface Payment {
  id: string;
  rideId: string;
  fromAddress: string;
  toAddress: string;
  amount: string;
  token: string;
  channelId: string;
  sessionId?: string;
  status: 'pending' | 'completed' | 'failed';
  transactionHash?: string;
  createdAt: string;
}

// Driver Types
export interface Driver {
  id: string;
  userId: string;
  vehicleType: string;
  vehicleNumber: string;
  licenseNumber: string;
  isOnline: boolean;
  currentLocation?: Location;
  rating: number;
  totalRides: number;
  createdAt: string;
}

