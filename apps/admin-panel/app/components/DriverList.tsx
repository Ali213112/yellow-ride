'use client';

import { useState, useEffect } from 'react';
import { getAllDrivers, updateDriverStatus } from '../../lib/api/drivers';
import { supabase, type Driver } from '../../lib/supabase';

export default function DriverList() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const allDrivers = await getAllDrivers();
        setDrivers(allDrivers);
      } catch (error) {
        console.error('Error fetching drivers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDrivers();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('drivers:changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'drivers',
        },
        () => {
          fetchDrivers(); // Refresh on any change
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredDrivers = drivers.filter((driver) => {
    if (filter === 'all') return true;
    if (filter === 'online') return driver.is_online;
    if (filter === 'offline') return !driver.is_online;
    return true;
  });

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Drivers</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-yellow text-gray-900' : 'bg-gray-100'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('online')}
              className={`px-4 py-2 rounded ${filter === 'online' ? 'bg-yellow text-gray-900' : 'bg-gray-100'}`}
            >
              Online
            </button>
            <button
              onClick={() => setFilter('offline')}
              className={`px-4 py-2 rounded ${filter === 'offline' ? 'bg-yellow text-gray-900' : 'bg-gray-100'}`}
            >
              Offline
            </button>
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {filteredDrivers.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No drivers found
          </div>
        ) : (
          filteredDrivers.map((driver) => (
            <div key={driver.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">
                        Driver {driver.id.slice(0, 8)}
                      </h3>
                      <span className={`w-3 h-3 rounded-full ${driver.is_online ? 'bg-green-500' : 'bg-gray-400'}`} title={driver.is_online ? 'Online' : 'Offline'}></span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {driver.vehicle_type} • {driver.vehicle_number}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Rating</div>
                    <div className="font-semibold">⭐ {driver.rating.toFixed(1)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Total Rides</div>
                    <div className="font-semibold">{driver.total_rides}</div>
                  </div>
                  <button
                    onClick={async () => {
                      const newStatus = !driver.is_online;
                      const success = await updateDriverStatus(driver.id, newStatus);
                      if (success) {
                        // Update local state
                        setDrivers(prev => prev.map(d => 
                          d.id === driver.id ? { ...d, is_online: newStatus } : d
                        ));
                      }
                    }}
                    className={`px-4 py-2 rounded font-semibold transition-colors ${
                      driver.is_online
                        ? 'bg-red-500 hover:bg-red-600 text-white'
                        : 'bg-green-500 hover:bg-green-600 text-white'
                    }`}
                  >
                    {driver.is_online ? 'Go Offline' : 'Go Online'}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

