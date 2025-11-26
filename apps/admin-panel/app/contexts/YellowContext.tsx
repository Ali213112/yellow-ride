'use client';

import { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import { createWalletClient, custom, type Address, type WalletClient } from 'viem';
import { base } from 'viem/chains';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import {
  createAuthRequestMessage,
  createAuthVerifyMessage,
  createEIP712AuthMessageSigner,
  parseAnyRPCResponse,
  RPCMethod,
  type AuthChallengeResponse,
  type AuthRequestParams,
} from '@erc7824/nitrolite';

// Session key interface
interface SessionKey {
  privateKey: `0x${string}`;
  address: Address;
}

// Session key management
const SESSION_KEY_STORAGE = 'yellow_ride_session_key';

const generateSessionKey = (): SessionKey => {
  const privateKey = generatePrivateKey();
  const account = privateKeyToAccount(privateKey);
  return { privateKey, address: account.address };
};

const getStoredSessionKey = (): SessionKey | null => {
  try {
    const stored = localStorage.getItem(SESSION_KEY_STORAGE);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (!parsed.privateKey || !parsed.address) return null;
    return parsed as SessionKey;
  } catch {
    return null;
  }
};

const storeSessionKey = (sessionKey: SessionKey): void => {
  try {
    localStorage.setItem(SESSION_KEY_STORAGE, JSON.stringify(sessionKey));
  } catch {}
};

// Extend Window interface for ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}

interface YellowContextType {
  isConnected: boolean;
  isAuthenticated: boolean;
  channelId: string | null;
  clearNodeUrl: string;
  connect: () => Promise<void>;
  disconnect: () => void;
  error: string | null;
}

const YellowContext = createContext<YellowContextType | undefined>(undefined);

// EIP-712 domain for authentication (as per official example - no chainId)
const getAuthDomain = () => ({
  name: 'Yellow Ride',
});

// Authentication constants
const AUTH_SCOPE = 'console';
const APP_NAME = 'Yellow Ride';
const SESSION_DURATION = 3600; // 1 hour

export function YellowProvider({ children, walletAddress }: { children: ReactNode; walletAddress: string | null }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [channelId, setChannelId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [walletClient, setWalletClient] = useState<WalletClient | null>(null);
  const [sessionKey, setSessionKey] = useState<SessionKey | null>(null);
  const [sessionExpireTimestamp, setSessionExpireTimestamp] = useState<string>('');
  const [isAuthAttempted, setIsAuthAttempted] = useState(false);
  const expireTimestampRef = useRef<string>(''); // Use ref for immediate access

  const clearNodeUrl = process.env.NEXT_PUBLIC_VITE_YELLOW_RPC_URL || 
                      process.env.NEXT_PUBLIC_YELLOW_CLEARNODE_URL || 
                      'wss://clearnet.yellow.com/ws';
  
  const defaultChannelId = '0x710d436ac9a9d80ea080d3252509e8d1b98f58fe54c6d9f565256f3f8b39809b';

  // Initialize session key on mount (CRITICAL: Must persist across page refreshes)
  useEffect(() => {
    const existingSessionKey = getStoredSessionKey();
    if (existingSessionKey) {
      setSessionKey(existingSessionKey);
      console.log('✅ Using existing session key:', existingSessionKey.address);
    } else {
      const newSessionKey = generateSessionKey();
      storeSessionKey(newSessionKey);
      setSessionKey(newSessionKey);
      console.log('✅ Generated new session key:', newSessionKey.address);
    }
  }, []);

  // Initialize wallet client when wallet address is available
  useEffect(() => {
    if (walletAddress && typeof window !== 'undefined' && window.ethereum) {
      console.log('🟡 Wallet connected, initializing Yellow Network...');
      
      const getMetaMaskProvider = () => {
        const ethereum = (window as any).ethereum;
        if (!ethereum) return null;
        if (Array.isArray(ethereum.providers)) {
          return ethereum.providers.find((p: any) => p.isMetaMask) || null;
        }
        return ethereum.isMetaMask ? ethereum : null;
      };

      const initializeWalletClient = async () => {
        try {
          const metaMaskProvider = getMetaMaskProvider();
          if (!metaMaskProvider) {
            setError('MetaMask is not installed or not detected.');
            return;
          }

          // First get the address (as per official example)
          const tempClient = createWalletClient({
            chain: base,
            transport: custom(metaMaskProvider),
          });
          const [address] = await tempClient.requestAddresses();

          // Create wallet client with account for EIP-712 signing (as per official example)
          const client = createWalletClient({
            account: address,
            chain: base, // Base network (Chain ID: 8453)
            transport: custom(metaMaskProvider),
          });

          setWalletClient(client);
          console.log('✅ Wallet client initialized with MetaMask');
        } catch (err) {
          console.error('❌ Failed to initialize wallet client:', err);
          setError('Failed to initialize wallet provider');
        }
      };

      initializeWalletClient();
    } else {
      disconnect();
    }
  }, [walletAddress]);

  // Auto-trigger authentication when conditions are met
  useEffect(() => {
    if (walletClient && walletClient.account && sessionKey && isConnected && !isAuthenticated && !isAuthAttempted) {
      setIsAuthAttempted(true);

      // Generate fresh timestamp for this auth attempt (CRITICAL: Must be same in auth_request and auth_verify)
      const expireTimestamp = String(Math.floor(Date.now() / 1000) + SESSION_DURATION);
      expireTimestampRef.current = expireTimestamp; // Store in ref for immediate access
      setSessionExpireTimestamp(expireTimestamp);

      // CRITICAL: Use session key address for session_key (NOT wallet address!)
      const authParams: AuthRequestParams = {
        address: walletClient.account.address, // Wallet address
        session_key: sessionKey.address, // Session key address (NOT wallet address!)
        app_name: APP_NAME,
        expire: expireTimestamp,
        scope: AUTH_SCOPE,
        application: walletClient.account.address, // Wallet address
        allowances: [],
      };

      console.log('📋 Auth request params:', {
        address: authParams.address,
        session_key: authParams.session_key,
        application: authParams.application,
        expire: authParams.expire,
        scope: authParams.scope,
      });

      createAuthRequestMessage(authParams).then((payload) => {
        if (ws && ws.readyState === WebSocket.OPEN) {
          console.log('📤 Sending auth request...');
          console.log('📋 Auth request payload:', payload);
          ws.send(payload);
        }
      }).catch((err) => {
        console.error('❌ Failed to create auth request:', err);
        setIsAuthAttempted(false);
      });
    }
  }, [walletClient, isConnected, isAuthenticated, isAuthAttempted, ws]);

  const connect = async () => {
    if (!walletAddress || !walletClient) return;
    await connectToClearNode();
  };

  const connectToClearNode = async () => {
    if (!walletAddress || !walletClient) return;

    try {
      console.log('🔌 Connecting to Yellow Network ClearNode...');
      const websocket = new WebSocket(clearNodeUrl);
      setWs(websocket);

      websocket.onopen = () => {
        console.log('✔ WebSocket connected to ClearNode');
        setIsConnected(true);
      };

      websocket.onmessage = async (event) => {
        await handleMessage(websocket, event);
      };

      websocket.onerror = () => {
        setError('WebSocket connection error');
        setIsConnected(false);
      };

      websocket.onclose = () => {
        setIsConnected(false);
        setIsAuthenticated(false);
      };

    } catch (err: any) {
      setError(err.message || 'Failed to connect to ClearNode');
    }
  };

  const handleMessage = async (websocket: WebSocket, event: MessageEvent) => {
    try {
      const rawData = typeof event.data === 'string' ? event.data : JSON.stringify(event.data);
      const response = parseAnyRPCResponse(rawData);
      
      const methodStr = String(response.method || 'unknown');
      console.log('📨 Received message:', methodStr);

      // Handle auth challenge - check both enum and string
      const isAuthChallenge = response.method === RPCMethod.AuthChallenge || methodStr === 'auth_challenge';
      
      // Debug logging
      if (isAuthChallenge) {
        const expireTs = expireTimestampRef.current || sessionExpireTimestamp;
        console.log('🔍 Auth challenge detected, checking conditions:', {
          isAuthChallenge,
          hasWalletClient: !!walletClient,
          hasAccount: !!walletClient?.account,
          hasSessionKey: !!sessionKey,
          hasExpireTimestamp: !!expireTs,
          expireTimestamp: expireTs,
        });
      }
      
      // Use ref value if state is not set yet (React state updates are async)
      const expireTimestamp = expireTimestampRef.current || sessionExpireTimestamp;
      
      if (
        isAuthChallenge &&
        walletClient &&
        walletClient.account &&
        sessionKey &&
        expireTimestamp
      ) {
        console.log('✅ Received auth challenge, sending verify...');
        const challengeResponse = response as AuthChallengeResponse;
        
        // Extract challenge for logging
        const challenge = challengeResponse.params?.challengeMessage || 
                         (challengeResponse as any).params?.challenge ||
                         (challengeResponse as any).challenge;
        if (challenge) {
          console.log(`Challenge length: ${challenge.length} First 50 chars: ${challenge.substring(0, 50)}`);
        }

        // CRITICAL: participant must be session key address, NOT wallet address!
        const authParams = {
          scope: AUTH_SCOPE,
          application: walletClient.account.address as `0x${string}`, // Wallet address
          participant: sessionKey.address as `0x${string}`, // Session key address (NOT wallet!)
          expire: expireTimestamp, // Use the local variable from ref/state
          allowances: [],
        };

        console.log('Creating EIP-712 signer with:', {
          walletAddress: walletClient.account.address,
          chainId: base.id,
          hasWalletClient: !!walletClient,
          hasAccount: !!walletClient.account,
          authParams,
        });

        // Create a signer function that uses viem's signTypedData
        // The SDK expects a function that can sign typed data, not a wallet client directly
        const typedDataSigner = async (payload: { domain: any; types: any; primaryType?: string; message: any }): Promise<`0x${string}`> => {
          // Use viem's signTypedData from wallet client
          if (!walletClient.account) {
            throw new Error('Wallet client has no account');
          }
          return await walletClient.signTypedData({
            account: walletClient.account,
            domain: payload.domain,
            types: payload.types,
            primaryType: payload.primaryType || 'Policy',
            message: payload.message,
          });
        };

        // Try using the SDK function with wallet client first (as per official example)
        // If that fails with "cannot use a wallet as a signer", use our signer function
        let eip712Signer: (payload: any) => Promise<`0x${string}`>;
        try {
          // First try with wallet client (as shown in official example)
          const sdkSigner = createEIP712AuthMessageSigner(walletClient, authParams, getAuthDomain());
          eip712Signer = sdkSigner as (payload: any) => Promise<`0x${string}`>;
        } catch (err: any) {
          // If SDK rejects wallet client, create signer function manually
          if (err.message?.includes('cannot use a wallet as a signer') || err.message?.includes('wallet')) {
            console.log('⚠️ SDK rejected wallet client, creating signer function manually');
            // Use our typedDataSigner directly
            eip712Signer = typedDataSigner;
          } else {
            throw err;
          }
        }
        
        console.log('✔ EIP-712 signer created successfully');

        try {
          console.log('Creating auth verify message from challenge...');
          
          let authVerifyPayload: string;
          
          // Try using SDK's createAuthVerifyMessage first (as per official example)
          try {
            console.log('Trying SDK createAuthVerifyMessage...');
            authVerifyPayload = await createAuthVerifyMessage(eip712Signer, challengeResponse);
            console.log('✅ Auth verify message created successfully (using SDK)');
          } catch (sdkError: any) {
            // If SDK fails, use manual approach
            console.log('⚠️ SDK createAuthVerifyMessage failed, using manual approach:', sdkError.message);
            
            // Extract challenge
            const challenge = challengeResponse.params?.challengeMessage || 
                             (challengeResponse as any).params?.challenge;
            
            if (!challenge) {
              throw new Error('No challenge found in response');
            }
            
            // Extract requestId
            const requestId = challengeResponse.requestId || 
                             (challengeResponse as any).req?.[0] || 
                             (challengeResponse as any).res?.[0] || 
                             Date.now();
            
            console.log('Signing challenge with EIP-712 (manual)...');
            console.log('EIP-712 signing details:', {
              domain: getAuthDomain(),
              message: {
                ...authParams,
                challenge: challenge.substring(0, 20) + '...',
              },
              expireTimestamp: expireTimestamp,
            });
            
            // Sign the challenge using our typedDataSigner
            const signature = await typedDataSigner({
              domain: getAuthDomain(),
              types: {
                Policy: [
                  { name: 'scope', type: 'string' },
                  { name: 'application', type: 'address' },
                  { name: 'participant', type: 'address' },
                  { name: 'expire', type: 'string' },
                  { name: 'allowances', type: 'string[]' },
                  { name: 'challenge', type: 'string' },
                ],
              },
              primaryType: 'Policy',
              message: {
                scope: authParams.scope,
                application: authParams.application,
                participant: authParams.participant,
                expire: expireTimestamp,
                allowances: authParams.allowances,
                challenge: challenge,
              },
            });
            
            console.log('✅ Signature created (manual)');
            
            // Create auth_verify message manually
            const requestIdNum = typeof requestId === 'string' ? parseInt(requestId) : Number(requestId);
            const timestamp = Date.now();
            authVerifyPayload = JSON.stringify({
              req: [requestIdNum, 'auth_verify', { challenge: challenge }, timestamp],
              sig: [signature],
            });
            
            console.log('✅ Auth verify message created successfully (manual)');
          }
          
          console.log('📋 Full auth verify payload:', authVerifyPayload);
          console.log('📤 Sending auth verify...');
          websocket.send(authVerifyPayload);
          console.log('✔ Sent auth verify');
        } catch (error: any) {
          console.error('❌ Failed to send auth verify:', error);
          if (error.code === 4001 || error.message?.includes('rejected')) {
            setError('Signature rejected. Please try again.');
            // Only reset on user rejection, not on other errors
            setIsAuthAttempted(false);
          } else {
            setError(`Authentication failed: ${error.message || 'Unknown error'}`);
            // DON'T reset isAuthAttempted on server/network errors - prevents retry loop
            // setIsAuthAttempted(false); // REMOVED to prevent retry loop
          }
        }
        return; // Important: return early to prevent "Unhandled message" warning
      }

      // Handle auth success - check for auth_verify success or auth_success method
      if (response.method === RPCMethod.AuthVerify) {
        const params = response.params as any;
        if (params?.success || params?.jwtToken) {
          console.log('✔ Authenticated with ClearNode');
          setIsAuthenticated(true);
          setChannelId(defaultChannelId);
          setError(null);
          const jwtToken = params?.jwtToken;
          if (jwtToken) {
            try {
              localStorage.setItem('yellow_ride_jwt_token', jwtToken);
            } catch {}
          }
          return;
        }
      }

      // Also check for string-based method names (fallback)
      const methodStr2 = String(response.method);
      if (methodStr2 === 'auth_success' || methodStr2 === 'auth_verify') {
        const params = (response as any).params || {};
        if (params.success || params.jwtToken || params.token) {
          console.log('✔ Authenticated with ClearNode');
          setIsAuthenticated(true);
          setChannelId(defaultChannelId);
          setError(null);
          const jwtToken = params.jwtToken || params.token;
          if (jwtToken) {
            try {
              localStorage.setItem('yellow_ride_jwt_token', jwtToken);
            } catch {}
          }
          return;
        }
      }

      // Handle errors
      if (response.method === RPCMethod.Error) {
        const params = response.params as any;
        const errorMsg = params?.error || 'Authentication failed';
        console.error('❌ Error:', errorMsg);
        setError(errorMsg);
        setIsAuthenticated(false);
        // DON'T reset isAuthAttempted - this prevents retry loop
        // User can manually retry by disconnecting and reconnecting
        // setIsAuthAttempted(false); // REMOVED to prevent retry loop
        return;
      }

      // Also check for string-based error methods (fallback)
      const methodStr3 = String(response.method);
      if (methodStr3 === 'error' || methodStr3 === 'auth_failure') {
        const params = (response as any).params || {};
        const errorMsg = params.error || params.message || 'Authentication failed';
        console.error('❌ Error:', errorMsg);
        setError(errorMsg);
        setIsAuthenticated(false);
        // DON'T reset isAuthAttempted - this prevents retry loop
        // User can manually retry by disconnecting and reconnecting
        // setIsAuthAttempted(false); // REMOVED to prevent retry loop
        return;
      }

      // Log unhandled but don't error (exclude common informational messages)
      // These are normal server messages that don't need handling
      const ignoredMessages = ['assets', 'auth_challenge', 'channels', 'bu', 'auth_verify', 'auth_success'];
      if (methodStr && !ignoredMessages.includes(methodStr)) {
        console.log('⚠️ Unhandled message:', methodStr);
      }

    } catch (err) {
      console.error('❌ Error handling message:', err);
    }
  };

  const disconnect = () => {
    if (ws) {
      ws.close();
      setWs(null);
    }
    setIsConnected(false);
    setIsAuthenticated(false);
    setChannelId(null);
    setIsAuthAttempted(false);
  };

  useEffect(() => {
    return () => disconnect();
  }, []);

  return (
    <YellowContext.Provider
      value={{
        isConnected,
        isAuthenticated,
        channelId,
        clearNodeUrl,
        connect,
        disconnect,
        error,
      }}
    >
      {children}
    </YellowContext.Provider>
  );
}

export function useYellow() {
  const context = useContext(YellowContext);
  if (context === undefined) {
    throw new Error('useYellow must be used within a YellowProvider');
  }
  return context;
}
