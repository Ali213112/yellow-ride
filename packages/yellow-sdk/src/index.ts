/**
 * Yellow Network SDK
 * Main entry point for Yellow Network integration
 */

export { ClearNodeManager } from './clearNode';
export { SessionManager } from './sessionManager';
export type {
  ClearNodeConfig,
  AuthConfig,
  ChannelInfo,
  SessionConfig,
  ClearNodeConnection,
  ClearNodeConnectionEvents,
} from './types';

// Re-export NitroliteClient utilities if needed
// Note: These will throw errors if @erc7824/nitrolite is not installed
let nitrolite: any;
try {
  nitrolite = require('@erc7824/nitrolite');
} catch {
  nitrolite = require('./nitrolite-stub');
}

export {
  createAuthRequestMessage,
  createAuthVerifyMessage,
  createEIP712AuthMessageSigner,
  createGetChannelsMessage,
  createGetLedgerBalancesMessage,
  createCreateSessionMessage,
  createCloseSessionMessage,
  parseRPCResponse,
  RPCMethod,
} = nitrolite;

