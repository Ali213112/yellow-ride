# 🚗 Yellow Ride

**Decentralized ride-sharing app built on Yellow Network (ERC-7824) with instant off-chain payments**

## Quick Navigation

- [Tutorial Guide](#tutorial-guide) - Complete conceptual explanation
- [Quick Start](#quick-start) - 5-minute setup guide
- [Architecture](#architecture) - System design and structure
- [Summary](#summary) - Project overview and features

## What This Project Does

Yellow Ride demonstrates a complete trustless ride-sharing payment system using Yellow Network application sessions with quorum-based governance and three participants:

1. **Rider (40% voting weight)** - Requests rides, deposits payment, approves final settlement
2. **Driver (40% voting weight)** - Provides service, receives payment
3. **App (20% voting weight)** - Mediates and validates transactions

**Key Innovation:** Instead of simple transfers, this uses multi-party application sessions where fund allocation changes require quorum approval (60% threshold = 2 out of 3 parties).

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm 9+
- MetaMask wallet
- Yellow Network channel access
- Supabase account (for database)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Ali213112/yellow-ride.git
cd yellow-ride

# 2. Install dependencies
npm install

# 3. Set up environment variables
# Create .env file in root directory
```

### Environment Setup

Create a `.env` file in the root directory:

```env
# Yellow Network Configuration
NEXT_PUBLIC_YELLOW_CLEARNODE_URL=wss://clearnet.yellow.com/ws
NEXT_PUBLIC_VITE_YELLOW_RPC_URL=wss://clearnet.yellow.com/ws

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Yellow Network Channel
NEXT_PUBLIC_CHANNEL_ID=0x710d436ac9a9d80ea080d3252509e8d1b98f58fe54c6d9f565256f3f8b39809b
```

### Running the Application

```bash
# Admin Panel (Web Dashboard)
npm run dev:admin

# Rider App (Mobile)
npm run dev:rider

# Driver App (Mobile)
npm run dev:driver
```

## 📱 Project Structure

```
yellow-ride/
├── apps/
│   ├── admin-panel/          # Admin dashboard (Next.js + Tailwind)
│   ├── rider-app/            # Rider mobile app (React Native + Expo)
│   └── driver-app/           # Driver mobile app (React Native + Expo)
├── packages/
│   ├── yellow-sdk/           # Yellow Network integration
│   ├── shared-types/         # Shared TypeScript types
│   └── utils/                # Shared utilities
└── docs/                     # Documentation
```

## 🛠️ Tech Stack

### Frontend
- **Admin Panel**: Next.js 14, React 18, Tailwind CSS
- **Mobile Apps**: React Native, Expo
- **Web3**: viem, wagmi, @erc7824/nitrolite

### Backend
- **Database**: Supabase (PostgreSQL + PostGIS)
- **Payments**: Yellow Network (ERC-7824 state channels)
- **Network**: Base (Chain ID: 8453)

## 🏗️ Architecture

### Application Session Model

Yellow Ride uses Yellow Network's application sessions with quorum-based governance:

- **Protocol**: `rideshare-app-v1`
- **Quorum Threshold**: 60%
- **Voting Weights**:
  - Rider: 40%
  - Driver: 40%
  - App: 20%

### State Flow

```
IDLE → RIDE_REQUESTED → DRIVER_ASSIGNED → PICKUP_CONFIRMED → 
RIDE_IN_PROGRESS → RIDE_COMPLETED → PAYMENT_SETTLED
```

### Key Components

#### Yellow Network Integration

- **ClearNode Connection**: WebSocket connection to Yellow Network
- **Authentication**: EIP-712 based challenge-response flow
- **Session Management**: Application sessions for ride payments
- **Quorum Governance**: Multi-party approval for fund allocation

#### Payment Flow

1. **Ride Request**: Rider creates ride request with deposit
2. **Driver Assignment**: Driver accepts and signs
3. **Pickup Confirmation**: Driver confirms pickup (off-chain signature)
4. **Ride Completion**: Both parties sign completion
5. **Payment Settlement**: Quorum approves fund transfer (Rider + App or Driver + App)

## 🔐 Security Features

### Session Keys
- Temporary session keys generated per session
- Expire after 1 hour (configurable)
- Cannot access funds directly
- Revoked on logout

### Multi-Signature Escrow
- Funds require multiple signatures
- Lock funds: Rider signature
- Release funds: Quorum approval (60%)
- Dispute: Can escalate to on-chain resolution

### State Validation
- Every transition validated
- Signature verification
- Balance checks
- Sequence number validation
- Timeout enforcement

## 📚 Documentation

- [Yellow Network Setup](./docs/YELLOW_NETWORK_SETUP.md)
- [Architecture Details](./docs/ARCHITECTURE.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## 🧪 Testing

```bash
# Test Yellow Network integration
npm run test:yellow
```

## 🚢 Production Deployment

### Before Going Live

1. ✅ Separate wallets for each participant
2. ✅ Implement proper error handling
3. ✅ Add timeout mechanisms
4. ✅ Set up monitoring and alerts
5. ✅ Security audit of signature logic
6. ✅ Test dispute resolution flow
7. ✅ Add rate limiting
8. ✅ Implement cancellation fees
9. ✅ Build frontend UI
10. ✅ Legal compliance (KYC/AML)

## 🤝 Contributing

Contributions are welcome! To improve this project:

1. Fork the repository
2. Make your changes
3. Test thoroughly
4. Submit a pull request

**Ideas for improvements:**
- Add TypeScript strict mode
- Implement proper error types
- Add integration tests
- Build React frontend components
- Add WebSocket reconnection logic
- Implement dispute resolution
- Add multi-currency support

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details.

## 🔗 Links

- [Yellow Network](https://yellow.com)
- [ERC-7824 Documentation](https://erc7824.org/)
- [Submit to Yellow Apps](https://yellow.com/apps)
- [GitHub Repository](https://github.com/Ali213112/yellow-ride)

## 💬 Support

Questions? Check:
- [Yellow Network Docs](https://erc7824.org/)
- [ERC-7824 Specification](https://eips.ethereum.org/EIPS/eip-7824)
- [GitHub Issues](https://github.com/Ali213112/yellow-ride/issues)

---

**Built with Yellow State Channels** - Fast, cheap, and trustless ⚡
