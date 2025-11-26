'use client';

import { useState } from 'react';
import { createRide } from '../../lib/api/rides';
import { getOrCreateUser } from '../../lib/api/users';

interface RideRequestProps {
  walletAddress: string | null;
  onRideCreated?: (rideId: string) => void;
}

export default function RideRequest({ walletAddress, onRideCreated }: RideRequestProps) {
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [isRequesting, setIsRequesting] = useState(false);
  const [rideRequested, setRideRequested] = useState(false);
  const [estimatedFare, setEstimatedFare] = useState<number | null>(null);

  // Simple fare calculation (mock - replace with OSRM routing later)
  const calculateFare = () => {
    if (!pickupLocation || !dropoffLocation) return null;
    // Mock calculation: $2 base + $1.50 per km
    const baseFare = 2.00;
    const perKm = 1.50;
    const estimatedKm = 5; // Mock distance
    return baseFare + (estimatedKm * perKm);
  };

  const handleLocationChange = () => {
    const fare = calculateFare();
    setEstimatedFare(fare);
  };

  const handleRequestRide = async () => {
    if (!walletAddress) {
      alert('Please connect your wallet first');
      return;
    }

    if (!pickupLocation.trim() || !dropoffLocation.trim()) {
      alert('Please enter both pickup and dropoff locations');
      return;
    }

    setIsRequesting(true);

    try {
      // Get or create user
      const user = await getOrCreateUser(walletAddress, 'rider');
      if (!user) {
        throw new Error('Failed to get or create user');
      }

      // Create ride in Supabase (with auto-driver matching)
      const ride = await createRide({
        rider_id: user.id,
        pickup_address: pickupLocation,
        dropoff_address: dropoffLocation,
        fare: estimatedFare || 10.00,
        distance: 5000, // Mock distance in meters (5km)
        duration: 900, // Mock duration in seconds (15 min)
        autoMatchDriver: true, // Auto-match driver after creation
      });

      if (!ride) {
        throw new Error('Failed to create ride');
      }

      console.log('✅ Ride created:', ride);
      setRideRequested(true);
      
      // Notify parent component (if callback provided)
      try {
        if (onRideCreated && typeof onRideCreated === 'function') {
          onRideCreated(ride.id);
        }
      } catch (err) {
        console.warn('Callback error (non-critical):', err);
      }

      // Trigger storage event for ActiveRide component
      window.dispatchEvent(new Event('storage'));
    } catch (error) {
      console.error('Failed to request ride:', error);
      alert('Failed to request ride. Please try again.');
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Request a Ride</h2>

      {!walletAddress ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">
            ⚠️ Please connect your wallet to request a ride
          </p>
        </div>
      ) : rideRequested ? (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-semibold mb-2">
              ✅ Ride Requested Successfully!
            </p>
            <p className="text-green-700 text-sm">
              Looking for nearby drivers... You'll be notified when a driver accepts.
            </p>
          </div>
          <button
            onClick={() => {
              setRideRequested(false);
              setPickupLocation('');
              setDropoffLocation('');
              setEstimatedFare(null);
            }}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-semibold"
          >
            Request Another Ride
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRequestRide();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📍 Pickup Location
            </label>
            <input
              type="text"
              value={pickupLocation}
              onChange={(e) => {
                setPickupLocation(e.target.value);
                handleLocationChange();
              }}
              placeholder="Enter pickup address"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              🎯 Dropoff Location
            </label>
            <input
              type="text"
              value={dropoffLocation}
              onChange={(e) => {
                setDropoffLocation(e.target.value);
                handleLocationChange();
              }}
              placeholder="Enter dropoff address"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              required
            />
          </div>

          {estimatedFare && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">Estimated Fare</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    ${estimatedFare.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    ~5 km • ~15 min (estimated)
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isRequesting || !pickupLocation || !dropoffLocation}
            className="w-full bg-yellow hover:bg-yellow-600 text-gray-900 px-6 py-3 rounded-lg font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isRequesting ? 'Requesting Ride...' : 'Request Ride'}
          </button>
        </form>
      )}
    </div>
  );
}

