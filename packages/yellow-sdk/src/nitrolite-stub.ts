/**
 * Nitrolite SDK Stub
 * This is a temporary stub until we can install the actual @erc7824/nitrolite package
 * 
 * To install the actual package:
 * 1. Check https://github.com/erc7824/nitrolite for installation instructions
 * 2. Or install from GitHub: npm install github:erc7824/nitrolite
 * 3. Then remove this stub file
 */

// Temporary type definitions
export type RPCMethod = string;

export interface AuthRequestParams {
  address: string;
  session_key: string;
  application: string;
  expires_at: string;
  scope: string;
  allowances: any[];
}

export interface AuthChallenge {
  challenge: string;
  [key: string]: any;
}

// Stub functions - replace with actual imports when package is available
export function createAuthRequestMessage(params: AuthRequestParams): Promise<string> {
  throw new Error('Nitrolite SDK not installed. Please install @erc7824/nitrolite package.');
}

export function createAuthVerifyMessage(
  signer: (payload: any) => Promise<string>,
  challenge: AuthChallenge
): Promise<string> {
  throw new Error('Nitrolite SDK not installed. Please install @erc7824/nitrolite package.');
}

export function createEIP712AuthMessageSigner(wallet: any): (payload: any) => Promise<string> {
  throw new Error('Nitrolite SDK not installed. Please install @erc7824/nitrolite package.');
}

export function parseRPCResponse(data: string): any {
  try {
    return JSON.parse(data);
  } catch {
    return {};
  }
}

export const RPCMethod = {
  AuthChallenge: 'auth_challenge',
  AuthSuccess: 'auth_success',
  AuthFailure: 'auth_failure',
  GetChannels: 'get_channels',
  GetLedgerBalances: 'get_ledger_balances',
  GetConfig: 'get_config',
  CreateSession: 'create_session',
  CloseSession: 'close_session',
} as const;

export function createGetChannelsMessage(
  signer: (payload: any) => Promise<string>,
  address: string
): Promise<string> {
  throw new Error('Nitrolite SDK not installed. Please install @erc7824/nitrolite package.');
}

export function createGetLedgerBalancesMessage(
  signer: (payload: any) => Promise<string>,
  channelId: string
): Promise<string> {
  throw new Error('Nitrolite SDK not installed. Please install @erc7824/nitrolite package.');
}

export function createGetConfigMessage(
  signer: (payload: any) => Promise<string>,
  address: string
): Promise<string> {
  throw new Error('Nitrolite SDK not installed. Please install @erc7824/nitrolite package.');
}

export function createCreateSessionMessage(
  signer: (payload: any) => Promise<string>,
  channelId: string,
  participants: string[],
  applicationData: any
): Promise<string> {
  throw new Error('Nitrolite SDK not installed. Please install @erc7824/nitrolite package.');
}

export function createCloseSessionMessage(
  signer: (payload: any) => Promise<string>,
  channelId: string,
  sessionId: string,
  finalState: any
): Promise<string> {
  throw new Error('Nitrolite SDK not installed. Please install @erc7824/nitrolite package.');
}

