'use client';

import { useYellow } from '../contexts/YellowContext';

interface YellowNetworkStatusProps {
  walletAddress: string | null;
}

export default function YellowNetworkStatus({ walletAddress }: YellowNetworkStatusProps) {
  const { isConnected, isAuthenticated, channelId, clearNodeUrl, error, connect, disconnect } = useYellow();

  const getStatusText = () => {
    if (isAuthenticated) return 'Authenticated';
    if (isConnected) return 'Connected';
    return 'Disconnected';
  };

  const getStatusColor = () => {
    if (isAuthenticated) return 'bg-green-500';
    if (isConnected) return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Yellow Network Status</h2>
      
      <div className="space-y-4">
        {/* Connection Status */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 mb-1">ClearNode Connection</p>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${getStatusColor()}`}></div>
              <span className="text-sm font-medium">{getStatusText()}</span>
            </div>
          </div>
          {walletAddress && (
            <div className="flex gap-2">
              {!isConnected && (
                <button
                  onClick={connect}
                  className="bg-yellow hover:bg-yellow-dark text-gray-900 px-4 py-2 rounded-lg text-sm font-semibold"
                >
                  Connect
                </button>
              )}
              {isConnected && (
                <button
                  onClick={disconnect}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                >
                  Disconnect
                </button>
              )}
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
            <p className="text-red-800 text-sm font-semibold mb-2">⚠️ {error}</p>
            {error.includes('Base network') || error.includes('Chain ID: 8453') ? (
              <div className="mt-2 space-y-1">
                <p className="text-red-700 text-xs font-medium">How to switch to Base network:</p>
                <ol className="text-red-600 text-xs list-decimal list-inside space-y-1 ml-2">
                  <li>Open MetaMask extension</li>
                  <li>Click the network dropdown (top of MetaMask)</li>
                  <li>Select "Base" or "Add Network" if Base is not listed</li>
                  <li>If adding manually: Network Name: "Base", RPC URL: "https://mainnet.base.org", Chain ID: 8453</li>
                  <li>Refresh this page after switching</li>
                </ol>
              </div>
            ) : null}
          </div>
        )}

        {/* Status Details */}
        {isAuthenticated && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-green-700 text-sm">
              ✅ <strong>Fully Connected!</strong> Yellow Network is ready for ride payments.
            </p>
          </div>
        )}

        {/* Channel Info */}
        <div className="space-y-2 pt-2 border-t">
          <p className="text-gray-600 text-sm">
            <span className="font-semibold">Channel ID:</span>{' '}
            <span className="font-mono text-xs">
              {channelId || 'Not connected'}
            </span>
          </p>
          <p className="text-gray-600 text-sm">
            <span className="font-semibold">Network:</span> Base (Chain ID: 8453)
          </p>
          <p className="text-gray-600 text-sm">
            <span className="font-semibold">ClearNode URL:</span>{' '}
            <span className="font-mono text-xs">{clearNodeUrl}</span>
          </p>
        </div>

        {/* Console Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
          <p className="text-blue-700 text-sm">
            💡 <strong>Check Browser Console</strong> for WebSocket connection logs
          </p>
          <p className="text-blue-600 text-xs mt-1">
            Open DevTools (F12) → Console tab to see connection details
          </p>
        </div>
      </div>
    </div>
  );
}

