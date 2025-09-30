# SukukFi - Shariah-Compliant Micro-Financing Platform

SukukFi is a decentralized micro-financing platform built on Solana, designed to empower small, local entrepreneurs in Malaysia through Shariah-compliant profit-sharing agreements. It digitizes the traditional principles of *Mudarabah* (profit-sharing) by allowing a global community of backers to fund real-world ventures using stablecoins like USDC.

## 🌟 Features

- **Shariah-Compliant**: Built on Islamic finance principles (Mudarabah) - no interest, just profit sharing
- **Micro-Financing**: Support small businesses with funding amounts from $100 - $1,500
- **Real-World Impact**: Fund verified local businesses like street food stalls, tailoring services, and repair shops
- **Transparent**: All transactions are on-chain and verifiable
- **Decentralized**: Built on Solana blockchain for fast, low-cost transactions

## 🎯 Target Audience

- **Primary**: Malaysian micro-entrepreneurs (hawker stall operators, artisans, gig workers)
- **Secondary**: Socially-conscious and Halal investors globally

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Solana CLI (for smart contract development)
- Rust (for Anchor development)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd SukukFi
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 🏗️ Architecture

### Frontend
- **Next.js 15** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling with Islamic-inspired design
- **Solana Wallet Adapter** for wallet integration

### Smart Contracts
- **Anchor Framework** for Solana program development
- **Factory Contract** for deploying new venture contracts
- **Venture Contracts** for individual funding campaigns

### Backend
- **Supabase** for off-chain data storage
- **IPFS** for decentralized file storage

## 📱 Key Screens

1. **Home & Venture Discovery**: Browse active funding campaigns
2. **Venture Details**: View detailed information and fund ventures
3. **Create Venture**: Entrepreneurs can create funding campaigns
4. **Dashboard**: Manage ventures and track investments

## 🎨 Design Philosophy

- Clean, trustworthy, and highly accessible
- Islamic-inspired color palette (green and gold)
- Geometric patterns inspired by Islamic art
- Mobile-first responsive design
- Clear typography in English and Bahasa Malaysia

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Smart Contract Development

```bash
# Install Anchor
npm install -g @coral-xyz/anchor-cli

# Build programs
anchor build

# Test programs
anchor test
```

## 🌐 Deployment

### Frontend (Vercel)
```bash
npm run build
# Deploy to Vercel
```

### Smart Contracts (Solana Mainnet)
```bash
anchor deploy --provider.cluster mainnet-beta
```

## 📋 Roadmap

- [x] Frontend MVP with core screens
- [x] Wallet integration (Phantom, Solflare)
- [ ] Smart contract development (Anchor)
- [ ] Database setup (Supabase)
- [ ] Testing on Solana Devnet
- [ ] Mainnet deployment
- [ ] Business verification system
- [ ] Shariah compliance certification

## 🤝 Contributing

We welcome contributions! Please read our contributing guidelines and submit pull requests for any improvements.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support, email support@sukukfi.com or join our community Discord.

---

**Built with ❤️ for the Malaysian entrepreneurial community**

*Shariah-compliant • Transparent • Decentralized*
