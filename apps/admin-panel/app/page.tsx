'use client';

import { useState, useEffect } from 'react';
import WalletConnect from './components/WalletConnect';
import YellowNetworkStatus from './components/YellowNetworkStatus';
import RideList from './components/RideList';
import DriverList from './components/DriverList';
import RideRequest from './components/RideRequest';
import ActiveRide from './components/ActiveRide';
import { YellowProvider } from './contexts/YellowContext';

export default function AdminDashboard() {
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalRides: 0,
    activeDrivers: 0,
    totalRevenue: 0,
  });
  const [activeTab, setActiveTab] = useState<'rides' | 'drivers' | 'analytics'>('rides');

  useEffect(() => {
    // TODO: Replace with actual Supabase queries
    // For now, using mock data
    setStats({
      totalRides: 1,
      activeDrivers: 1,
      totalRevenue: 15.50,
    });
  }, []);

  return (
    <YellowProvider walletAddress={connectedAddress}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-yellow p-4 shadow flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Yellow Ride Admin</h1>
          <WalletConnect onConnect={setConnectedAddress} />
        </div>

        <main className="container mx-auto p-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-2 text-gray-700">Total Rides</h2>
              <p className="text-3xl font-bold text-yellow-600">{stats.totalRides}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-2 text-gray-700">Active Drivers</h2>
              <p className="text-3xl font-bold text-yellow-600">{stats.activeDrivers}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-2 text-gray-700">Total Revenue</h2>
              <p className="text-3xl font-bold text-yellow-600">${stats.totalRevenue.toFixed(2)}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-6 border-b border-gray-200">
            <nav className="flex gap-4">
              <button
                onClick={() => setActiveTab('rides')}
                className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                  activeTab === 'rides'
                    ? 'border-yellow-600 text-yellow-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Rides
              </button>
              <button
                onClick={() => setActiveTab('drivers')}
                className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                  activeTab === 'drivers'
                    ? 'border-yellow-600 text-yellow-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Drivers
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                  activeTab === 'analytics'
                    ? 'border-yellow-600 text-yellow-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Analytics
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="mb-8">
            {activeTab === 'rides' && (
              <div className="space-y-6">
                {/* Active Ride (if any) */}
                <ActiveRide walletAddress={connectedAddress} />
                
                {/* Request Ride Form */}
                <RideRequest 
                  walletAddress={connectedAddress}
                  onRideCreated={(rideId) => {
                    // Refresh ride list
                    window.dispatchEvent(new Event('storage'));
                  }}
                />
                
                {/* Ride History */}
                <RideList walletAddress={connectedAddress} />
              </div>
            )}
            {activeTab === 'drivers' && <DriverList />}
            {activeTab === 'analytics' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Analytics</h2>
                <p className="text-gray-600">Analytics dashboard coming soon...</p>
              </div>
            )}
          </div>
          
          {/* Yellow Network Status (collapsed for now) */}
          <div className="mt-8">
            <YellowNetworkStatus walletAddress={connectedAddress} />
          </div>
        </main>
      </div>
    </YellowProvider>
  );
}

