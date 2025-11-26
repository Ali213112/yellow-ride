/**
 * Yellow Network SDK Types
 */

import { ethers } from 'ethers';

export interface ClearNodeConfig {
  url: string;
  channelId: string;
  applicationDomain: string;
  chainId?: number;
  custodyAddress?: string;
  adjudicatorAddress?: string;
  brokerAddress?: string;
  tokenAddress?: string;
}

export interface AuthConfig {
  address: string;
  sessionKey: string;
  expiresAt: number;
  scope?: string;
  allowances?: any[];
}

export interface ChannelInfo {
  channel_id: string;
  status: string;
  token: string;
  balances?: {
    [address: string]: string;
  };
}

export interface SessionConfig {
  channelId: string;
  participants: string[];
  applicationData?: any;
}

export interface ClearNodeConnectionEvents {
  connecting: () => void;
  connected: () => void;
  authenticated: () => void;
  disconnected: (event: { code: number; reason: string }) => void;
  error: (error: Error) => void;
  message: (message: any) => void;
  reconnecting: (info: { attempt: number; delay: number }) => void;
}

export interface ClearNodeConnection {
  connect(): Promise<void>;
  disconnect(): void;
  isConnected(): boolean;
  send(message: any): boolean;
  on<K extends keyof ClearNodeConnectionEvents>(
    event: K,
    handler: ClearNodeConnectionEvents[K]
  ): void;
  off<K extends keyof ClearNodeConnectionEvents>(
    event: K,
    handler: ClearNodeConnectionEvents[K]
  ): void;
}

