# DeCharge - Powering the EVolution on Solana

DeCharge is a decentralized, community-powered EV charging network on Solana that bridges real-world electric vehicle charging activity with on-chain engagement. By connecting physical EV charging sessions to blockchain rewards, DeCharge creates a transparent, community-owned sustainable energy ecosystem.

## 🌟 Features

- **Live Charging Feed**: Real-time visualization of verified charging sessions and DePoints earned
- **Per-Watt/Per-Second Billing**: Seamless microtransactions using Solana Pay
- **DePoints Economy**: Tokenized rewards for every watt of energy consumed
- **Proof of Sustainability**: All charging data and rewards linked to Solana smart contracts
- **Community Dashboard**: Track your charging sessions, DePoints balance, and environmental impact
- **WebSocket Integration**: Live updates for charging sessions and real-time data

## 🚀 Tech Stack

- **Frontend**: Next.js 15 + TypeScript + Tailwind CSS
- **Blockchain**: Solana + Anchor Framework
- **Wallet Integration**: Solana Wallet Adapter
- **Payments**: Solana Pay for micropayments
- **Real-time**: WebSocket for live updates
- **UI Components**: Radix UI + Lucide React icons

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Solana CLI (for smart contract deployment)
- Anchor CLI (for smart contract development)

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd decharge
```

### 2. Install Dependencies

#### Frontend (Next.js App)
```bash
cd app
npm install
```

#### Backend (Mock API Server)
```bash
cd server
npm install
```

#### Smart Contracts (Anchor)
```bash
# Install Anchor CLI (if not already installed)
npm install -g @coral-xyz/anchor-cli

# Install Rust dependencies
cd programs/decharge_program
cargo build
```

### 3. Environment Setup

Create a `.env.local` file in the `app` directory:

```env
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_DEPOINTS_MINT=11111111111111111111111111111111
```

### 4. Start the Development Servers

#### Terminal 1: Start the Mock API Server
```bash
cd server
npm run dev
```

#### Terminal 2: Start the Next.js App
```bash
cd app
npm run dev
```

#### Terminal 3: Start the Smart Contract (Optional)
```bash
cd programs/decharge_program
anchor build
anchor deploy
```

## 🎯 Usage

### 1. Connect Your Wallet
- Click the "Connect Wallet" button in the top-right corner
- Select your preferred Solana wallet (Phantom, Solflare, etc.)

### 2. Explore the Features

#### Live Feed Tab
- View real-time charging sessions across the network
- See energy consumption, DePoints earned, and session duration
- Monitor environmental impact in real-time

#### Dashboard Tab
- Track your personal charging statistics
- View your DePoints balance and earnings
- See your environmental impact (CO₂ saved, trees equivalent)

#### Map Tab
- Browse available charging stations
- Filter by status (available, active, maintenance)
- Start charging sessions directly from the map

#### Payments Tab
- Create Solana Pay QR codes for payments
- Send direct payments using your connected wallet
- Generate payment requests with custom amounts and messages

#### About Tab
- Learn about DeCharge's mission and features
- Understand the DePoints economy and sustainability impact

### 3. Start a Charging Session

1. Go to the Map tab
2. Find an available charging station
3. Click "Start" on an available connector
4. Your session will appear in the Live Feed
5. Earn DePoints as you charge!

## 🏗️ Project Structure

```
decharge/
├── app/                          # Next.js frontend application
│   ├── src/
│   │   ├── app/                 # Next.js app router pages
│   │   ├── components/          # React components
│   │   │   ├── ui/             # Reusable UI components
│   │   │   ├── ChargingFeed.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ChargePointMap.tsx
│   │   │   └── SolanaPay.tsx
│   │   ├── contexts/           # React contexts
│   │   │   ├── WalletContext.tsx
│   │   │   └── SolanaContext.tsx
│   │   └── lib/                # Utility functions
│   └── package.json
├── server/                      # Mock API server
│   ├── server.js               # Express server with WebSocket
│   └── package.json
├── programs/                    # Anchor smart contracts
│   └── decharge_program/
│       ├── src/
│       │   └── lib.rs          # Main smart contract logic
│       └── Cargo.toml
├── charge_point_sample.json     # Sample charging station data
├── prd.md                      # Product Requirements Document
└── README.md
```

## 🔧 Smart Contract

The DeCharge smart contract (`programs/decharge_program/src/lib.rs`) includes:

- **DePoints Token Minting**: Initialize and manage the DePoints token
- **Charging Session Recording**: Record verified charging sessions on-chain
- **Reward Distribution**: Automatically mint DePoints based on energy consumed
- **User Account Management**: Track user statistics and rewards
- **Transfer Functionality**: Enable DePoints trading between users

### Key Functions:
- `initialize_depoints_mint`: Set up the DePoints token
- `mint_depoints_for_charging`: Mint rewards for charging sessions
- `transfer_depoints`: Transfer DePoints between users
- `initialize_user_account`: Create user profiles

## 🌐 API Endpoints

The mock server provides the following endpoints:

- `GET /api/charge-points` - Get all charging stations
- `GET /api/charge-points/:code` - Get specific charging station
- `GET /api/sessions` - Get active charging sessions
- `POST /api/sessions/start` - Start a new charging session
- `POST /api/sessions/:id/stop` - Stop a charging session

### WebSocket Events:
- `activeSessions` - Current active sessions
- `sessionStarted` - New session started
- `sessionUpdate` - Session progress update
- `sessionCompleted` - Session finished

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode Support**: Automatic theme switching
- **Modern Animations**: Smooth transitions and hover effects
- **Accessibility**: Keyboard navigation and screen reader support
- **Real-time Updates**: Live data without page refreshes

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd app
npm run build
# Deploy to Vercel or your preferred platform
```

### Backend (Railway/Heroku)
```bash
cd server
# Deploy to your preferred cloud platform
```

### Smart Contract (Solana Mainnet)
```bash
cd programs/decharge_program
anchor build
anchor deploy --provider.cluster mainnet
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Solana Foundation for the blockchain infrastructure
- Anchor Framework for smart contract development
- Next.js team for the amazing React framework
- Radix UI for accessible component primitives

## 📞 Support

For support, email support@decharge.app or join our Discord community.

---

**DeCharge** - Powering the EVolution on Solana ⚡🌱





