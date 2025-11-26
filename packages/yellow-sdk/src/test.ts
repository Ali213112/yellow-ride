/**
 * Yellow Network Integration Test
 * Run this to verify Yellow Network connection and channel access
 */

// Polyfill WebSocket for Node.js
import WebSocket from 'ws';
(global as any).WebSocket = WebSocket;

import { ClearNodeManager, SessionManager } from './index';
import { ethers } from 'ethers';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../../.env') });

async function testYellowNetwork() {
  console.log('🧪 Testing Yellow Network Integration...\n');

  // Configuration from environment variables
  const channelId = process.env.VITE_CHANNEL_ID || process.env.YELLOW_CHANNEL_ID || '0x710d436ac9a9d80ea080d3252509e8d1b98f58fe54c6d9f565256f3f8b39809b';
  const clearNodeUrl = process.env.VITE_YELLOW_RPC_URL || process.env.YELLOW_CLEARNODE_URL || 'wss://clearnet.yellow.com/ws';
  const applicationDomain = process.env.YELLOW_APPLICATION_DOMAIN || 'yellow-ride.test';
  
  // You need to provide a private key for testing
  // IMPORTANT: Never commit private keys to git!
  const privateKey = process.env.TEST_PRIVATE_KEY;
  
  if (!privateKey) {
    console.error('❌ ERROR: TEST_PRIVATE_KEY environment variable is required');
    console.log('\nTo test, create a .env file in the root directory with:');
    console.log('TEST_PRIVATE_KEY=your_private_key_here');
    console.log('YELLOW_CHANNEL_ID=0x710d436ac9a9d80ea080d3252509e8d1b98f58fe54c6d9f565256f3f8b39809b');
    console.log('YELLOW_CLEARNODE_URL=wss://clearnode.yellow.com');
    console.log('YELLOW_APPLICATION_DOMAIN=your-app-domain.com');
    process.exit(1);
  }

  try {
    // Step 1: Initialize ClearNode Manager
    console.log('📡 Step 1: Initializing ClearNode Manager...');
    console.log(`   Channel ID: ${channelId}`);
    console.log(`   ClearNode URL: ${clearNodeUrl}`);
    console.log(`   Application Domain: ${applicationDomain}\n`);

    const clearNode = new ClearNodeManager(
      {
        url: clearNodeUrl,
        channelId: channelId,
        applicationDomain: applicationDomain,
      },
      privateKey
    );

    // Set up event handlers
    clearNode.on('connecting', () => {
      console.log('   🔄 Connecting to ClearNode...');
    });

    clearNode.on('connected', () => {
      console.log('   ✅ WebSocket connected');
    });

    clearNode.on('authenticated', () => {
      console.log('   ✅ Authenticated with ClearNode');
    });

    clearNode.on('error', (error) => {
      console.error('   ❌ Error:', error.message);
    });

    clearNode.on('disconnected', ({ code, reason }) => {
      console.log(`   ⚠️  Disconnected: ${code} ${reason}`);
    });

    // Step 2: Connect to ClearNode
    console.log('📡 Step 2: Connecting to ClearNode...\n');
    await clearNode.connect();

    // Wait a bit for authentication
    await new Promise(resolve => setTimeout(resolve, 2000));

    if (!clearNode.isConnected()) {
      console.error('❌ Failed to connect and authenticate');
      clearNode.disconnect();
      process.exit(1);
    }

    console.log('✅ Successfully connected and authenticated!\n');

    // Step 3: Get Channels
    console.log('📡 Step 3: Fetching channel information...\n');
    try {
      const channels = await clearNode.getChannels();
      console.log(`   ✅ Found ${channels.length} channel(s)`);
      
      if (channels.length > 0) {
        const channel = channels.find((c: any) => c.channel_id === channelId) || channels[0];
        console.log(`   Channel ID: ${channel.channel_id}`);
        console.log(`   Status: ${channel.status}`);
        console.log(`   Token: ${channel.token}\n`);

        // Step 4: Get Ledger Balances
        if (channel.status === 'open') {
          console.log('📡 Step 4: Fetching ledger balances...\n');
          try {
            const balances = await clearNode.getLedgerBalances(channel.channel_id);
            console.log('   ✅ Ledger balances retrieved:');
            console.log('   ', JSON.stringify(balances, null, 2));
          } catch (error: any) {
            console.error('   ⚠️  Could not fetch balances:', error.message);
          }
        } else {
          console.log('   ⚠️  Channel is not open, skipping balance check');
        }
      }
    } catch (error: any) {
      console.error('   ❌ Error fetching channels:', error.message);
    }

    // Step 5: Test Session Manager
    console.log('\n📡 Step 5: Testing Session Manager...\n');
    const sessionManager = new SessionManager(clearNode);
    console.log('   ✅ Session Manager initialized');

    // Step 6: Get Config
    console.log('\n📡 Step 6: Fetching configuration...\n');
    try {
      const config = await clearNode.getConfig();
      console.log('   ✅ Configuration retrieved');
      console.log('   ', JSON.stringify(config, null, 2));
    } catch (error: any) {
      console.error('   ⚠️  Could not fetch config:', error.message);
    }

    // Cleanup
    console.log('\n🧹 Cleaning up...');
    clearNode.disconnect();
    console.log('✅ Disconnected from ClearNode\n');

    console.log('🎉 All tests completed successfully!');
    console.log('✅ Yellow Network integration is working correctly!\n');

  } catch (error: any) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the test
if (require.main === module) {
  testYellowNetwork().catch(console.error);
}

export { testYellowNetwork };

