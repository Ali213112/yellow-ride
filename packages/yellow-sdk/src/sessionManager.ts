/**
 * Application Session Manager
 * Handles creating and managing Yellow Network application sessions
 */

// Try to import from @erc7824/nitrolite, fallback to stub if not available
let nitrolite: any;
try {
  nitrolite = require('@erc7824/nitrolite');
} catch {
  nitrolite = require('./nitrolite-stub');
}

const {
  createCreateSessionMessage,
  createCloseSessionMessage,
  parseRPCResponse,
  RPCMethod,
} = nitrolite;
import type { ClearNodeManager } from './clearNode';
import type { SessionConfig } from './types';

export interface SessionData {
  sessionId: string;
  channelId: string;
  participants: string[];
  status: 'active' | 'closed';
  createdAt: string;
}

export class SessionManager {
  constructor(private clearNode: ClearNodeManager) {}

  /**
   * Create a new application session
   */
  async createSession(config: SessionConfig): Promise<SessionData> {
    if (!this.clearNode.isConnected()) {
      throw new Error('Not connected to ClearNode');
    }

    const message = await createCreateSessionMessage(
      async (payload) => {
        // Use the clearNode's message signer
        return this.clearNode['messageSigner'](payload);
      },
      config.channelId,
      config.participants,
      config.applicationData || {}
    );

    const response = await this.clearNode['request'](
      'create_session',
      {
        channel_id: config.channelId,
        participants: config.participants,
        application_data: config.applicationData || {},
      },
      30000
    );

    if (response.res?.[1] === 'error') {
      throw new Error(response.res[2]?.message || 'Failed to create session');
    }

    const sessionData = response.res?.[2];
    return {
      sessionId: sessionData?.session_id || '',
      channelId: config.channelId,
      participants: config.participants,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Close an application session
   */
  async closeSession(
    channelId: string,
    sessionId: string,
    finalState?: any
  ): Promise<void> {
    if (!this.clearNode.isConnected()) {
      throw new Error('Not connected to ClearNode');
    }

    const message = await createCloseSessionMessage(
      async (payload) => {
        return this.clearNode['messageSigner'](payload);
      },
      channelId,
      sessionId,
      finalState || {}
    );

    const response = await this.clearNode['request'](
      'close_session',
      {
        channel_id: channelId,
        session_id: sessionId,
        final_state: finalState || {},
      },
      30000
    );

    if (response.res?.[1] === 'error') {
      throw new Error(response.res[2]?.message || 'Failed to close session');
    }
  }
}

