'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

interface WalletConnectProps {
  onConnect?: (address: string | null) => void;
}

export default function WalletConnect({ onConnect }: WalletConnectProps) {
  const [account, setAccount] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMetaMask, setHasMetaMask] = useState(false);

  // Helper function to get MetaMask provider specifically
  const getMetaMaskProvider = () => {
    if (typeof window === 'undefined') return null;
    
    const ethereum = (window as any).ethereum;
    if (!ethereum) return null;
    
    // Check if it's an array (multiple wallets installed)
    if (Array.isArray(ethereum.providers)) {
      // Find MetaMask in the array
      const metaMask = ethereum.providers.find((p: any) => p.isMetaMask);
      return metaMask || null;
    }
    
    // Single provider - check if it's MetaMask
    if (ethereum.isMetaMask) {
      return ethereum;
    }
    
    return null;
  };

  // Check if MetaMask is installed (don't auto-connect)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setHasMetaMask(!!getMetaMaskProvider());
    }
  }, []);

  const connectWallet = async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const metaMaskProvider = getMetaMaskProvider();
      if (!metaMaskProvider) {
        throw new Error('MetaMask is not installed. Please install MetaMask extension.');
      }

      // Request account access using MetaMask specifically
      const provider = new ethers.BrowserProvider(metaMaskProvider);
      const accounts = await provider.send('eth_requestAccounts', []);
      
      if (accounts && accounts.length > 0) {
        setAccount(accounts[0]);
        if (onConnect) {
          onConnect(accounts[0]);
        }
        console.log('✅ Wallet connected:', accounts[0]);
      }

      // Listen for account changes on MetaMask
      metaMaskProvider.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          if (onConnect) {
            onConnect(accounts[0]);
          }
        } else {
          setAccount(null);
          if (onConnect) {
            onConnect(null);
          }
        }
      });
    } catch (err: any) {
      // Handle MetaMask errors gracefully
      if (err.code === -32002) {
        setError('MetaMask request already pending. Please check your MetaMask extension.');
      } else {
        setError(err.message || 'Failed to connect wallet');
      }
      console.error('Wallet connection error:', err);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    if (onConnect) {
      onConnect(null);
    }
    console.log('🔌 Wallet disconnected');
  };

  if (account) {
    return (
      <div className="flex items-center gap-4">
        <div className="bg-green-100 px-4 py-2 rounded-lg">
          <p className="text-sm text-green-800">
            Connected: {account.slice(0, 6)}...{account.slice(-4)}
          </p>
        </div>
        <button
          onClick={disconnectWallet}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={connectWallet}
        disabled={isConnecting}
        className="bg-yellow hover:bg-yellow-dark text-gray-900 px-6 py-3 rounded-lg font-semibold disabled:opacity-50"
      >
        {isConnecting ? 'Connecting...' : 'Connect MetaMask'}
      </button>
      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}
      {!hasMetaMask && (
        <p className="text-yellow-600 text-sm mt-2">
          Install <a href="https://metamask.io" target="_blank" rel="noopener noreferrer" className="underline">MetaMask</a> to connect
        </p>
      )}
    </div>
  );
}

