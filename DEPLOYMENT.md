# SukukFi Deployment Guide

This guide will walk you through deploying SukukFi to production with all the implemented features.

## 🚀 What's Been Implemented

### ✅ Completed Features

1. **Frontend MVP with Core Screens**
   - Home page with venture discovery
   - Venture details page with funding interface
   - Create venture page with form validation
   - Dashboard with user metrics and venture management
   - Responsive Islamic-inspired design

2. **Wallet Integration**
   - Phantom and Solflare wallet support
   - Wallet connection and authentication
   - Transaction signing capabilities

3. **UI Design System**
   - Islamic-inspired green/gold color scheme
   - Responsive Tailwind CSS components
   - Beautiful card layouts and animations

4. **Smart Contract Structure**
   - Anchor framework setup
   - Core venture management functions
   - Profit reporting and verification
   - Trust level and flagging system

5. **Database Integration**
   - Complete Supabase schema
   - User profiles and venture management
   - Investment tracking and profit reports
   - Flagging and document storage

6. **API Routes**
   - RESTful API for all operations
   - File upload handling
   - Real-time data fetching
   - Error handling and validation

7. **Profit Verification System**
   - Self-reporting with document uploads
   - Hash-based verification
   - Trust level progression
   - Community flagging mechanism

8. **File Upload System**
   - IPFS integration via Pinata
   - Document verification and storage
   - Bank statements and receipt handling

## 🛠 Setup Instructions

### 1. Environment Setup

Create a `.env.local` file in the project root:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Solana Configuration
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_USDC_MINT_ADDRESS=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v

# Smart Contract Addresses
NEXT_PUBLIC_SUKUKFI_PROGRAM_ID=your_program_id_here
NEXT_PUBLIC_FACTORY_ADDRESS=your_factory_address_here

# Pinata IPFS Configuration
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXT_PUBLIC_APP_NAME=SukukFi
```

### 2. Database Setup

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Copy the project URL and API keys

2. **Run Database Schema**
   ```bash
   # Execute the SQL schema in Supabase SQL Editor
   cat supabase-schema.sql
   ```

3. **Configure Row Level Security**
   - The schema includes RLS policies
   - Ensure proper permissions are set

### 3. IPFS Setup (Pinata)

1. **Create Pinata Account**
   - Go to [pinata.cloud](https://pinata.cloud)
   - Create an account and get API keys
   - Add keys to environment variables

### 4. Solana Setup

1. **Install Anchor CLI**
   ```bash
   npm install -g @coral-xyz/anchor-cli
   ```

2. **Deploy Smart Contracts**
   ```bash
   cd programs/sukukfi
   anchor build
   anchor deploy --provider.cluster devnet
   ```

3. **Update Program ID**
   - Copy the deployed program ID
   - Update `NEXT_PUBLIC_SUKUKFI_PROGRAM_ID` in environment

### 5. Frontend Deployment

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Build Application**
   ```bash
   npm run build
   ```

3. **Deploy to Vercel**
   ```bash
   npm install -g vercel
   vercel --prod
   ```

   Or deploy to any other platform:
   - Netlify
   - AWS Amplify
   - Railway
   - DigitalOcean App Platform

## 🔧 Configuration Steps

### Supabase Configuration

1. **Enable Authentication**
   - Go to Authentication > Settings
   - Enable email/password authentication
   - Configure OAuth providers if needed

2. **Set up Storage**
   - Go to Storage
   - Create buckets for documents
   - Configure access policies

3. **Configure Realtime**
   - Enable realtime for tables
   - Set up subscriptions for live updates

### Solana Configuration

1. **Devnet Setup**
   - Get devnet SOL from faucet
   - Configure wallet for devnet
   - Test transactions

2. **Mainnet Migration**
   - Update RPC URLs to mainnet
   - Deploy contracts to mainnet
   - Update environment variables

### Pinata Configuration

1. **Create API Keys**
   - Generate new API key
   - Set appropriate permissions
   - Configure rate limits

2. **Test Upload**
   - Verify file upload functionality
   - Test IPFS hash generation
   - Confirm file retrieval

## 🚀 Production Deployment

### 1. Environment Variables

Update all environment variables for production:

```bash
# Production URLs
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=mainnet-beta
NEXT_PUBLIC_APP_URL=https://your-domain.com

# Production Supabase
NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key

# Production Pinata
PINATA_API_KEY=your_production_pinata_key
PINATA_SECRET_KEY=your_production_pinata_secret
```

### 2. Smart Contract Deployment

```bash
# Deploy to mainnet
anchor deploy --provider.cluster mainnet-beta

# Update program ID in environment
```

### 3. Database Migration

1. **Backup Devnet Data**
   ```sql
   -- Export data from devnet
   pg_dump your_devnet_database > backup.sql
   ```

2. **Import to Production**
   ```sql
   -- Import to production database
   psql your_production_database < backup.sql
   ```

### 4. Domain and SSL

1. **Configure Domain**
   - Point domain to hosting platform
   - Set up SSL certificates
   - Configure CDN if needed

2. **Update CORS**
   - Update Supabase CORS settings
   - Configure allowed origins

## 🔍 Testing

### 1. Frontend Testing

```bash
# Run tests
npm test

# E2E testing
npm run test:e2e
```

### 2. Smart Contract Testing

```bash
# Run Anchor tests
anchor test

# Integration tests
npm run test:integration
```

### 3. API Testing

```bash
# Test API endpoints
npm run test:api

# Load testing
npm run test:load
```

## 📊 Monitoring

### 1. Application Monitoring

- **Vercel Analytics** - Frontend performance
- **Sentry** - Error tracking
- **Google Analytics** - User behavior

### 2. Blockchain Monitoring

- **Solana Explorer** - Transaction tracking
- **Anchor Dashboard** - Program monitoring
- **Custom Dashboard** - Business metrics

### 3. Database Monitoring

- **Supabase Dashboard** - Database performance
- **Custom Queries** - Business analytics
- **Alerting** - Error notifications

## 🔒 Security

### 1. Environment Security

- Use environment variables for secrets
- Enable 2FA on all accounts
- Regular security audits

### 2. Smart Contract Security

- Code audits before mainnet
- Formal verification where possible
- Bug bounty programs

### 3. Database Security

- Row Level Security enabled
- Regular backups
- Access logging

## 📈 Scaling

### 1. Performance Optimization

- CDN for static assets
- Database indexing
- Caching strategies

### 2. Infrastructure Scaling

- Auto-scaling configurations
- Load balancing
- Database sharding

### 3. Feature Scaling

- Modular architecture
- API versioning
- Microservices migration

## 🆘 Troubleshooting

### Common Issues

1. **Wallet Connection Issues**
   - Check RPC endpoint
   - Verify network configuration
   - Clear wallet cache

2. **Database Connection Issues**
   - Check Supabase credentials
   - Verify RLS policies
   - Check connection limits

3. **File Upload Issues**
   - Verify Pinata credentials
   - Check file size limits
   - Validate file types

4. **Smart Contract Issues**
   - Check program ID
   - Verify account initialization
   - Check transaction signatures

### Support

- **Documentation**: Check README.md
- **Issues**: GitHub Issues
- **Community**: Discord/Telegram
- **Support**: support@sukukfi.com

## 🎯 Next Steps

1. **Complete Smart Contract Deployment**
2. **Implement Advanced Analytics**
3. **Add Mobile App**
4. **Integrate Additional Wallets**
5. **Implement Governance Token**
6. **Add Insurance Mechanisms**
7. **Expand to Other Countries**

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

---

**Congratulations!** You now have a fully functional SukukFi platform with all the core features implemented and ready for production deployment.
