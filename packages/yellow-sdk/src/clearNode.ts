/**
 * ClearNode Connection Manager
 * Handles WebSocket connection to Yellow Network ClearNode
 */

// Try to import from @erc7824/nitrolite, fallback to stub if not available
let nitrolite: any;
try {
  nitrolite = require('@erc7824/nitrolite');
} catch {
  nitrolite = require('./nitrolite-stub');
}

const {
  createAuthRequestMessage,
  createAuthVerifyMessage,
  createEIP712AuthMessageSigner,
  parseRPCResponse,
  RPCMethod,
  createGetChannelsMessage,
  createGetLedgerBalancesMessage,
  createGetConfigMessage,
} = nitrolite;
import { ethers } from 'ethers';
import type {
  ClearNodeConfig,
  AuthConfig,
  ClearNodeConnection,
  ClearNodeConnectionEvents,
  ChannelInfo,
} from './types';

// WebSocket type definition
type WebSocketType = {
  new (url: string): {
    onopen: ((event: any) => void) | null;
    onmessage: ((event: { data: string }) => void) | null;
    onerror: ((error: any) => void) | null;
    onclose: ((event: { code: number; reason: string }) => void) | null;
    send: (data: string) => void;
    close: (code?: number, reason?: string) => void;
    readyState: number;
  };
  CONNECTING?: number;
  OPEN?: number;
  CLOSING?: number;
  CLOSED?: number;
};

// Use global WebSocket if available (browser/React Native), otherwise will be polyfilled
const getWebSocket = (): WebSocketType => {
  if (typeof global !== 'undefined' && (global as any).WebSocket) {
    return (global as any).WebSocket;
  }
  if (typeof window !== 'undefined' && (window as any).WebSocket) {
    return (window as any).WebSocket;
  }
  // Fallback - will be polyfilled in test environment
  return WebSocket as any;
};

export class ClearNodeManager implements ClearNodeConnection {
  private ws: ReturnType<WebSocketType> | null = null;
  private isConnectedFlag = false;
  private isAuthenticated = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private requestMap = new Map<
    string,
    {
      resolve: (response: any) => void;
      reject: (error: Error) => void;
      timeout: NodeJS.Timeout;
    }
  >();
  private events: {
    [K in keyof ClearNodeConnectionEvents]?: ClearNodeConnectionEvents[K][];
  } = {};
  private stateWallet: ethers.Wallet;
  private config: ClearNodeConfig;
  private jwtToken: string | null = null;
  private messageSigner: (payload: any) => Promise<string>;

  constructor(config: ClearNodeConfig, privateKey: string) {
    this.config = config;
    this.stateWallet = new ethers.Wallet(privateKey);
    this.messageSigner = createEIP712AuthMessageSigner(this.stateWallet);
  }

  async connect(): Promise<void> {
    if (this.ws && this.isConnectedFlag) {
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        this.emit('connecting');
        const WS = getWebSocket();
        this.ws = new WS(this.config.url);

        this.ws.onopen = async () => {
          console.log('WebSocket connected to ClearNode');
          this.isConnectedFlag = true;
          this.reconnectAttempts = 0;
          this.emit('connected');

          // Authenticate
          try {
            await this.authenticate();
            resolve();
          } catch (error) {
            reject(error as Error);
          }
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event);
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.emit('error', new Error('WebSocket error'));
          reject(error);
        };

        this.ws.onclose = (event) => {
          this.isConnectedFlag = false;
          this.isAuthenticated = false;
          console.log(`WebSocket closed: ${event.code} ${event.reason}`);
          this.emit('disconnected', { code: event.code, reason: event.reason });

          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.attemptReconnect();
          }
        };
      } catch (error) {
        reject(error as Error);
      }
    });
  }

  private async authenticate(): Promise<void> {
    // If we have a JWT token, use it for reconnection
    if (this.jwtToken) {
      const reconnectMsg = JSON.stringify({
        req: [Date.now().toString(), 'auth_reconnect', { token: this.jwtToken }],
      });
      this.ws?.send(reconnectMsg);
      return;
    }

    // Initial authentication
    const expiresAt = Math.floor(Date.now() / 1000) + 3600; // 1 hour

    const authRequest = await createAuthRequestMessage({
      address: this.stateWallet.address,
      session_key: this.stateWallet.address,
      application: this.config.applicationDomain,
      expires_at: expiresAt.toString(),
      scope: 'console',
      allowances: [],
    });

    this.ws?.send(authRequest);
  }

  private handleMessage(event: MessageEvent): void {
    try {
      const message = parseRPCResponse(event.data);
      this.emit('message', message);

      // Handle authentication flow
      if (message.method === RPCMethod.AuthChallenge) {
        this.handleAuthChallenge(message);
        return;
      }

      if (message.method === RPCMethod.AuthSuccess) {
        this.jwtToken = message.res?.[2]?.token || null;
        this.isAuthenticated = true;
        this.emit('authenticated');
        return;
      }

      if (message.method === RPCMethod.AuthFailure) {
        const error = new Error('Authentication failed');
        this.emit('error', error);
        return;
      }

      // Handle request/response pattern
      if (message.req && message.req[0]) {
        const requestId = message.req[0];
        const handler = this.requestMap.get(requestId);
        if (handler) {
          clearTimeout(handler.timeout);
          this.requestMap.delete(requestId);
          handler.resolve(message);
        }
      }
    } catch (error) {
      console.error('Error handling message:', error);
      this.emit('error', error as Error);
    }
  }

  private async handleAuthChallenge(message: any): Promise<void> {
    try {
      const challenge = message.res?.[2];
      if (!challenge) {
        throw new Error('Invalid auth challenge');
      }

      const authVerify = await createAuthVerifyMessage(
        this.messageSigner,
        challenge
      );
      this.ws?.send(authVerify);
    } catch (error) {
      console.error('Error handling auth challenge:', error);
      this.emit('error', error as Error);
    }
  }

  private attemptReconnect(): void {
    this.reconnectAttempts++;
    const delay =
      this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);

    this.emit('reconnecting', {
      attempt: this.reconnectAttempts,
      delay,
    });

    setTimeout(() => {
      console.log('Attempting to reconnect...');
      this.connect().catch((error) => {
        console.error(`Reconnection attempt ${this.reconnectAttempts} failed:`, error);
      });
    }, delay);
  }

  send(message: any): boolean {
    if (!this.isConnectedFlag || !this.ws) {
      console.error('Cannot send message: not connected');
      return false;
    }

    try {
      const messageStr =
        typeof message === 'string' ? message : JSON.stringify(message);
      this.ws.send(messageStr);
      return true;
    } catch (error) {
      console.error('Error sending message:', error);
      return false;
    }
  }

  async request(method: string, params: any, timeout = 30000): Promise<any> {
    if (!this.isConnectedFlag) {
      throw new Error('Not connected to ClearNode');
    }

    return new Promise((resolve, reject) => {
      const requestId = Date.now().toString();
      const request = {
        req: [requestId, method, params],
      };

      const timeoutId = setTimeout(() => {
        this.requestMap.delete(requestId);
        reject(new Error(`Request timeout for ${method}`));
      }, timeout);

      this.requestMap.set(requestId, {
        resolve: (response) => {
          clearTimeout(timeoutId);
          resolve(response);
        },
        reject,
        timeout: timeoutId,
      });

      try {
        this.send(request);
      } catch (error) {
        clearTimeout(timeoutId);
        this.requestMap.delete(requestId);
        reject(error);
      }
    });
  }

  async getChannels(): Promise<ChannelInfo[]> {
    const message = await createGetChannelsMessage(
      this.messageSigner,
      this.stateWallet.address
    );
    const response = await this.request('get_channels', {});
    return response.res?.[2]?.[0] || [];
  }

  async getLedgerBalances(channelId: string): Promise<any> {
    const message = await createGetLedgerBalancesMessage(
      this.messageSigner,
      channelId
    );
    const response = await this.request('get_ledger_balances', {
      channel_id: channelId,
    });
    return response.res?.[2] || {};
  }

  async getConfig(): Promise<any> {
    const message = await createGetConfigMessage(
      this.messageSigner,
      this.stateWallet.address
    );
    const response = await this.request('get_config', {});
    return response.res?.[2] || {};
  }

  disconnect(): void {
    if (this.ws) {
      // Clear all pending requests
      for (const [requestId, handler] of this.requestMap.entries()) {
        clearTimeout(handler.timeout);
        handler.reject(new Error('Connection closed'));
        this.requestMap.delete(requestId);
      }

      this.ws.close(1000, 'User initiated disconnect');
      this.ws = null;
      this.isConnectedFlag = false;
      this.isAuthenticated = false;
    }
  }

  isConnected(): boolean {
    return this.isConnectedFlag && this.isAuthenticated;
  }

  on<K extends keyof ClearNodeConnectionEvents>(
    event: K,
    handler: ClearNodeConnectionEvents[K]
  ): void {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    (this.events[event] as any[]).push(handler);
  }

  off<K extends keyof ClearNodeConnectionEvents>(
    event: K,
    handler: ClearNodeConnectionEvents[K]
  ): void {
    if (!this.events[event]) return;
    const handlers = this.events[event] as any[];
    const index = handlers.indexOf(handler);
    if (index > -1) {
      handlers.splice(index, 1);
    }
  }

  private emit<K extends keyof ClearNodeConnectionEvents>(
    event: K,
    ...args: Parameters<ClearNodeConnectionEvents[K]>
  ): void {
    const handlers = this.events[event];
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          (handler as any)(...args);
        } catch (error) {
          console.error(`Error in event handler for ${event}:`, error);
        }
      });
    }
  }
}

