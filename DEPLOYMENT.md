# SmartLoad Deployment Guide

## Overview
SmartLoad is a full-stack VTU (Virtual Top-Up) platform built with Next.js, React, Tailwind CSS, Express, tRPC, and MySQL. It provides users with a wallet-based system to purchase airtime, data, utility bills, and digital education products.

## Prerequisites
- Node.js 22.13.0 or higher
- pnpm 10.4.1 or higher
- MySQL database
- Paystack account (for wallet funding)
- VTPass account (for VTU services)

## Environment Variables

Create a `.env` file in the project root with the following variables:

```bash
# Database
DATABASE_URL=mysql://user:password@host:port/database

# OAuth & Auth
JWT_SECRET=your-jwt-secret-key
VITE_APP_ID=your-manus-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im

# Owner Info
OWNER_NAME=Your Name
OWNER_OPEN_ID=your-open-id

# Paystack (Test Mode)
PAYSTACK_PUBLIC_KEY=pk_test_your_key
PAYSTACK_SECRET_KEY=sk_test_your_key

# VTPass (Sandbox)
VTPASS_API_KEY=your-vtpass-key
VTPASS_SECRET_KEY=your-vtpass-secret
VTPASS_BASE_URL=https://sandbox.vtpass.com/api

# Frontend URLs
VITE_APP_TITLE=SmartLoad
VITE_APP_LOGO=https://your-logo-url.png
NEXT_PUBLIC_APP_URL=https://your-domain.com

# Analytics (Optional)
VITE_ANALYTICS_ENDPOINT=your-analytics-endpoint
VITE_ANALYTICS_WEBSITE_ID=your-website-id

# Manus APIs
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-forge-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-forge-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
```

## Local Development

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Set up database:**
   ```bash
   pnpm db:push
   ```

3. **Start development server:**
   ```bash
   pnpm dev
   ```

4. **Run tests:**
   ```bash
   pnpm test
   ```

5. **Build for production:**
   ```bash
   pnpm build
   ```

6. **Start production server:**
   ```bash
   pnpm start
   ```

## Vercel Deployment

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Initial SmartLoad commit"
git push origin main
```

### Step 2: Connect to Vercel
1. Go to [Vercel](https://vercel.com)
2. Click "New Project"
3. Select your GitHub repository
4. Configure project settings

### Step 3: Set Environment Variables
In Vercel project settings, add all environment variables from the `.env` file.

### Step 4: Deploy
Vercel will automatically deploy on every push to the main branch.

## Features

### User Features
- **Wallet Management**: Fund wallet via Paystack
- **Airtime Purchase**: Buy airtime for MTN, Airtel, Glo, 9mobile
- **Data Plans**: Purchase data plans from all networks
- **Electricity Bills**: Generate electricity tokens for PHCN, AEDC, IKEDC
- **Education Pins**: Buy WAEC and JAMB result checker pins
- **Cable TV**: Subscribe to DSTV, GOtv, Startimes
- **Transaction History**: View all transactions with real-time status updates
- **Ebook Store**: Access digital study materials via Payhip

### Admin Features
- **User Management**: View all registered users
- **Transaction Monitoring**: Track all platform transactions
- **Revenue Analytics**: Monitor total platform revenue

## API Endpoints

### Paystack Integration
- `POST /api/paystack/initialize` - Initialize payment
- `POST /api/paystack/verify` - Verify payment

### VTPass Integration
- `POST /api/vtpass/airtime` - Buy airtime
- `POST /api/vtpass/data` - Buy data
- `POST /api/vtpass/electricity` - Generate electricity token
- `POST /api/vtpass/waec` - Buy WAEC pins
- `POST /api/vtpass/jamb` - Buy JAMB pins
- `POST /api/vtpass/cable` - Subscribe to cable TV

### tRPC Endpoints
- `wallet.getBalance` - Get user's wallet balance
- `wallet.getOrCreate` - Create or get wallet
- `transactions.list` - Get user's transactions
- `transactions.create` - Create new transaction
- `transactions.updateStatus` - Update transaction status
- `admin.getAllUsers` - Get all users (admin only)
- `admin.getAllTransactions` - Get all transactions (admin only)
- `admin.getTotalRevenue` - Get total revenue (admin only)

## Database Schema

### Users Table
- id (Primary Key)
- openId (Unique, from OAuth)
- name
- email
- loginMethod
- role (admin/user)
- createdAt
- updatedAt
- lastSignedIn

### Wallets Table
- id (Primary Key)
- userId (Foreign Key)
- balance
- createdAt
- updatedAt

### Transactions Table
- id (Primary Key)
- userId (Foreign Key)
- type (airtime/data/electricity/waec/jamb/cable/wallet_funding)
- provider
- amount
- status (pending/success/failed)
- reference
- metadata (JSON)
- createdAt
- updatedAt

## Testing

### Test Credentials
- **Paystack Test Mode**: Use test card `4111 1111 1111 1111` with any future date and any CVC
- **VTPass Sandbox**: All transactions will be processed in sandbox mode

### Manual Testing Checklist
- [ ] User registration and login
- [ ] Wallet funding with Paystack
- [ ] Airtime purchase
- [ ] Data plan purchase
- [ ] Electricity token generation
- [ ] Education pins purchase
- [ ] Cable TV subscription
- [ ] Transaction history updates
- [ ] Admin panel access
- [ ] Real-time wallet balance updates

## Troubleshooting

### Database Connection Issues
- Verify `DATABASE_URL` is correct
- Ensure MySQL server is running
- Check network connectivity

### Paystack Payment Failures
- Verify `PAYSTACK_SECRET_KEY` is correct
- Ensure test mode is enabled
- Check webhook configuration

### VTPass API Errors
- Verify `VTPASS_API_KEY` and `VTPASS_SECRET_KEY`
- Ensure using sandbox URL for testing
- Check request payload format

## Support & Maintenance

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check logs in `.manus-logs/` directory
4. Contact Smartpath Digital Works support

## License
MIT License - See LICENSE file for details

## Brand Information
- **App Name**: SmartLoad
- **Brand**: Smartpath Digital Works
- **Tagline**: "Load Smart. Live Smart."
- **Ebook Store**: https://payhip.com/SmartpathDigitalWorks
