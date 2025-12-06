# RecycleLink Africa Backend

A simple Node.js/Express/TypeScript backend for the RecycleLink Africa application.

## Features

- User authentication with phone OTP
- User profiles management
- Pickup scheduling and tracking
- Wallet and transaction system
- In-memory data storage for development
- RESTful API endpoints

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory with the following content:
```
PORT=3000
NODE_ENV=development
```

## Running the Server

### Development mode:
```bash
npm run dev
```

### Production mode:
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/otp` - Send OTP to phone number
- `POST /api/auth/verify` - Verify OTP and authenticate user

### Users
- `GET /api/users/:userId` - Get user profile
- `POST /api/users` - Create user profile
- `PUT /api/users/:userId` - Update user profile

### Pickups
- `GET /api/pickups/user/:userId` - Get pickups by user
- `GET /api/pickups/:pickupId` - Get specific pickup
- `POST /api/pickups` - Create new pickup
- `PUT /api/pickups/:pickupId` - Update pickup

### Wallet
- `GET /api/wallet/user/:userId` - Get wallet by user
- `POST /api/wallet` - Create wallet for user
- `PUT /api/wallet/:walletId/balance` - Update wallet balance

### Transactions
- `GET /api/transactions/wallet/:walletId` - Get transactions by wallet
- `POST /api/transactions` - Create new transaction

### Health Check
- `GET /api/health` - Check API status

## Sample Usage

### Authentication Flow:
1. Send OTP: `POST /api/auth/otp` with body `{ "phone": "+2348012345678" }`
2. Verify OTP: `POST /api/auth/verify` with body `{ "phone": "+2348012345678", "otp": "123456" }`

## Data Structure

The backend uses in-memory data storage for development purposes. The following entities are supported:

- Users: Basic user information with phone authentication
- Profiles: Extended user information with role-based access
- Pickups: Recycling pickup requests with status tracking
- Wallets: User wallets for rewards and transactions
- Transactions: Financial transactions and records

## Testing with Sample Data

The backend comes pre-populated with sample data for testing:

- User: `+2348012345678` with profile, wallet, and pickup history
- Sample OTP: `123456` (for testing only)

## Notes

- This is a development-only backend with in-memory storage
- For production, integrate with a real database like PostgreSQL
- Add proper security measures and rate limiting for production
- Implement actual SMS service for OTP delivery in production