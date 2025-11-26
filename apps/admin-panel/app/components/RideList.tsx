'use client';

import { useState, useEffect } from 'react';
import { getAllRides, getRiderRides, subscribeToAllRides, type Ride } from '../../lib/api/rides';
import { getOrCreateUser } from '../../lib/api/users';

interface RideListProps {
  walletAddress: string | null;
}

export default function RideList({ walletAddress }: RideListProps) {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');

  useEffect(() => {
    const fetchRides = async () => {
      try {
        let fetchedRides: Ride[] = [];
        
        if (walletAddress) {
          // Get or create user, then get rides
          const user = await getOrCreateUser(walletAddress, 'rider');
          if (user) {
            fetchedRides = await getRiderRides(user.id);
          }
        } else {
          // Get all rides (admin view)
          fetchedRides = await getAllRides();
        }
        
        setRides(fetchedRides);
      } catch (error) {
        console.error('Error fetching rides:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRides();

    // Subscribe to real-time updates
    const unsubscribe = subscribeToAllRides((updatedRide) => {
      setRides((prev) => {
        const index = prev.findIndex((r) => r.id === updatedRide.id);
        if (index >= 0) {
          const newRides = [...prev];
          newRides[index] = updatedRide;
          return newRides;
        } else {
          return [updatedRide, ...prev];
        }
      });
    });

    // Listen for storage events (new ride created)
    const handleStorage = () => {
      fetchRides();
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorage);
    };
  }, [walletAddress]);

  const filteredRides = rides.filter((ride: Ride) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return ride.status === 'pending' || ride.status === 'searching';
    if (filter === 'in_progress') return ride.status === 'in_progress' || ride.status === 'driver_arriving';
    if (filter === 'completed') return ride.status === 'completed';
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
      case 'searching':
        return 'bg-yellow-100 text-yellow-800';
      case 'matched':
      case 'driver_assigned':
      case 'driver_arriving':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${meters}m`;
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Rides</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-yellow text-gray-900' : 'bg-gray-100'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded ${filter === 'pending' ? 'bg-yellow text-gray-900' : 'bg-gray-100'}`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('in_progress')}
              className={`px-4 py-2 rounded ${filter === 'in_progress' ? 'bg-yellow text-gray-900' : 'bg-gray-100'}`}
            >
              In Progress
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-4 py-2 rounded ${filter === 'completed' ? 'bg-yellow text-gray-900' : 'bg-gray-100'}`}
            >
              Completed
            </button>
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {filteredRides.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No rides found
          </div>
        ) : (
          filteredRides.map((ride: Ride) => (
            <div key={ride.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(ride.status)}`}>
                      {ride.status.replace('_', ' ').toUpperCase()}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(ride.created_at).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="space-y-1 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-green-600">📍</span>
                      <span className="text-gray-700">{ride.pickup_address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-red-600">🎯</span>
                      <span className="text-gray-700">{ride.dropoff_address}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>💰 ${ride.fare.toFixed(2)}</span>
                    <span>📏 {formatDistance(ride.distance)}</span>
                    <span>⏱️ {formatDuration(ride.duration)}</span>
                  </div>
                </div>

                <div className="ml-4">
                  {ride.driver_id ? (
                    <span className="text-sm text-gray-600">Driver: {ride.driver_id.slice(0, 8)}...</span>
                  ) : (
                    <span className="text-sm text-yellow-600">No driver assigned</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

