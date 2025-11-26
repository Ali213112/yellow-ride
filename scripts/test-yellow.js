/**
 * Test Yellow Network Integration
 * Run: node scripts/test-yellow.js
 */

require('dotenv').config();
const { execSync } = require('child_process');
const path = require('path');

console.log('🧪 Running Yellow Network Integration Test...\n');

// Check if required environment variables are set
const requiredVars = ['TEST_PRIVATE_KEY'];
const missingVars = requiredVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingVars.forEach(varName => {
    console.error(`   - ${varName}`);
  });
  console.log('\n📝 Create a .env file in the root directory with:');
  console.log('TEST_PRIVATE_KEY=your_private_key_here');
  console.log('YELLOW_CHANNEL_ID=0x710d436ac9a9d80ea080d3252509e8d1b98f58fe54c6d9f565256f3f8b39809b');
  console.log('YELLOW_CLEARNODE_URL=wss://clearnode.yellow.com');
  console.log('YELLOW_APPLICATION_DOMAIN=your-app-domain.com\n');
  process.exit(1);
}

try {
  // Run the test using tsx
  const testPath = path.join(__dirname, '../packages/yellow-sdk/src/test.ts');
  execSync(`npx tsx ${testPath}`, {
    stdio: 'inherit',
    cwd: path.join(__dirname, '..'),
  });
} catch (error) {
  console.error('\n❌ Test execution failed');
  process.exit(1);
}

