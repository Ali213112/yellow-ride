'use client';

import { useState, useEffect } from 'react';
import { getRiderRides, subscribeToRide, updateRideStatus, type Ride } from '../../lib/api/rides';
import { getOrCreateUser } from '../../lib/api/users';
import { getDriverById } from '../../lib/api/drivers';
import { supabase, type Driver } from '../../lib/supabase';

interface ActiveRideProps {
  walletAddress: string | null;
}

export default function ActiveRide({ walletAddress }: ActiveRideProps) {
  const [activeRide, setActiveRide] = useState<Ride | null>(null);
  const [driver, setDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!walletAddress) {
      setLoading(false);
      return;
    }

    // Get user and fetch active rides
    const fetchActiveRide = async () => {
      try {
        // First, get or create user
        const user = await getOrCreateUser(walletAddress, 'rider');
        if (!user) {
          console.warn('Could not get or create user');
          setLoading(false);
          return;
        }

        const rides = await getRiderRides(user.id);
        // Find active ride (not completed or cancelled)
        const active = rides.find(
          (ride) =>
            ride.status !== 'completed' &&
            ride.status !== 'cancelled'
        );

        if (active) {
          setActiveRide(active);
          
          // Fetch driver details if driver is assigned
          if (active.driver_id) {
            const driverData = await getDriverById(active.driver_id);
            if (driverData) {
              setDriver(driverData);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching active ride:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveRide();

    // Listen for storage events (when new ride is created)
    const handleStorage = () => {
      fetchActiveRide();
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [walletAddress]);

  // Subscribe to real-time updates for active ride
  useEffect(() => {
    if (!activeRide) return;

    const unsubscribe = subscribeToRide(activeRide.id, async (updatedRide) => {
      setActiveRide(updatedRide);
      
      // Fetch driver details if driver is assigned
      if (updatedRide.driver_id && !driver) {
        const driverData = await getDriverById(updatedRide.driver_id);
        if (driverData) {
          setDriver(driverData);
        }
      }
    });

    return unsubscribe;
  }, [activeRide?.id, driver]);

  const handleCancelRide = async () => {
    if (!activeRide) return;

    if (confirm('Are you sure you want to cancel this ride?')) {
      const success = await updateRideStatus(activeRide.id, 'cancelled');
      if (success) {
        setActiveRide(null);
      }
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!activeRide) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'searching':
        return 'bg-yellow-100 text-yellow-800';
      case 'matched':
      case 'driver_assigned':
        return 'bg-blue-100 text-blue-800';
      case 'driver_arriving':
        return 'bg-purple-100 text-purple-800';
      case 'in_progress':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'searching':
        return '🔍 Searching for drivers...';
      case 'matched':
        return '✅ Driver matched!';
      case 'driver_assigned':
        return '👤 Driver assigned - Waiting for driver to start';
      case 'driver_arriving':
        return '🚗 Driver arriving...';
      case 'in_progress':
        return '🚕 Ride in progress';
      case 'completed':
        return '✅ Ride completed';
      case 'cancelled':
        return '❌ Ride cancelled';
      default:
        return status;
    }
  };

  const handleStartRide = async () => {
    if (!activeRide) return;
    const success = await updateRideStatus(activeRide.id, 'in_progress');
    if (success) {
      // Status will update via real-time subscription
    }
  };

  const handleCompleteRide = async () => {
    if (!activeRide) return;
    if (confirm('Mark this ride as completed?')) {
      const success = await updateRideStatus(activeRide.id, 'completed');
      if (success) {
        setActiveRide(null);
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Active Ride</h2>
      
      <div className="space-y-4">
        <div className={`px-4 py-2 rounded-lg text-center font-semibold ${getStatusColor(activeRide.status)}`}>
          {getStatusText(activeRide.status)}
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="text-green-600 text-xl">📍</span>
            <div>
              <p className="text-xs text-gray-500">Pickup</p>
              <p className="text-gray-900 font-medium">{activeRide.pickup_address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="text-red-600 text-xl">🎯</span>
            <div>
              <p className="text-xs text-gray-500">Dropoff</p>
              <p className="text-gray-900 font-medium">{activeRide.dropoff_address}</p>
            </div>
          </div>
        </div>

        {activeRide.driver_id && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-900 mb-1">
                  👤 Driver Assigned
                </p>
                {driver ? (
                  <div className="text-sm text-blue-800 space-y-1">
                    <p><strong>Vehicle:</strong> {driver.vehicle_type} • {driver.vehicle_number}</p>
                    <p><strong>Rating:</strong> ⭐ {driver.rating.toFixed(1)} ({driver.total_rides} rides)</p>
                  </div>
                ) : (
                  <p className="text-sm text-blue-700">Loading driver details...</p>
                )}
              </div>
              {driver?.is_online && (
                <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-4 border-t">
          <div>
            <p className="text-sm text-gray-600">Fare</p>
            <p className="text-2xl font-bold text-yellow-600">
              ${activeRide.fare.toFixed(2)}
            </p>
          </div>
          <div className="flex gap-2">
            {activeRide.status === 'driver_assigned' && (
              <button
                onClick={handleStartRide}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold"
              >
                Start Ride
              </button>
            )}
            {activeRide.status === 'in_progress' && (
              <button
                onClick={handleCompleteRide}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold"
              >
                Complete Ride
              </button>
            )}
            {activeRide.status !== 'completed' && activeRide.status !== 'cancelled' && (
              <button
                onClick={handleCancelRide}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold"
              >
                Cancel Ride
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

