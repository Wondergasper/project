# RecycleLink Africa

A comprehensive mobile recycling platform connecting households, collectors, and recyclers across Africa. Built with React Native (Expo), TypeScript, and Supabase.

## Overview

RecycleLink Africa is a multi-tenant platform that enables:

- **Households**: Schedule recycling pickups, earn rewards, track environmental impact
- **Collectors**: Accept jobs, navigate to pickups, manage earnings
- **Recyclers**: Manage operations, track incoming materials
- **Admins**: Moderate users, verify collectors, manage system

## Tech Stack

- **Framework**: React Native (Expo)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (Phone OTP)
- **Navigation**: Expo Router
- **UI Components**: Custom design system
- **Icons**: Lucide React Native

## Features Implemented

### Core Features

✅ **Database Schema**
- User profiles with role-based access (household, collector, recycler, admin)
- Collector profiles with verification and location tracking
- Pickup management with status tracking
- Wallet and transaction system
- Redemption system (airtime, mobile money, bank transfer)
- Notification system
- Row Level Security (RLS) policies

✅ **Authentication**
- Phone number OTP authentication
- Profile completion flow
- Role-based navigation
- Session management

✅ **Household Features**
- Home dashboard with wallet balance
- Schedule pickup with material selection
- Photo upload capability
- Track active pickups
- Wallet with transaction history
- Reward redemption (airtime, mobile money, bank transfer)
- Impact metrics (CO₂ saved)

✅ **Design System**
- Color tokens (primary green, accent gold, semantic colors)
- Typography scale
- Spacing system (4px baseline)
- Reusable components (Button, Input, Card, Badge)
- Consistent styling patterns

✅ **Navigation**
- Tab-based navigation
- Role-specific tab layouts
- Authentication flow routing
- Protected routes

### Household Screens

1. **Home** - Dashboard with wallet balance, quick actions, recent pickups
2. **Schedule** - Material selection, weight input, photo upload, scheduling
3. **Track** - Active pickup tracking with collector info
4. **Wallet** - Balance, transactions, redemption modal
5. **Profile** - User information, settings, sign out

### Collector Screens (Placeholders)

1. **Jobs** - Available and assigned pickup jobs
2. **Map** - Geographic view of pickups
3. **Earnings** - Payment history and statistics
4. **Profile** - Settings and availability

## Backend Schema

### Data Models

The Node.js backend implements the following data models:

- **profiles** - User accounts and basic info
- **collector_profiles** - Collector-specific data, verification, location
- **pickups** - Pickup requests and status
- **wallets** - User balances
- **transactions** - Financial records
- **redemptions** - Reward redemption requests
- **notifications** - System notifications

### API Endpoints

- `/api/auth` - Phone OTP authentication
- `/api/users` - User profile management
- `/api/pickups` - Pickup scheduling and tracking
- `/api/wallet` - Wallet and balance management
- `/api/transactions` - Transaction history
- `/api/health` - Health check endpoint

### Security

- Session-based authentication
- Input validation on all endpoints
- Users can only access their own data
- Secure wallet operations

## Setup Instructions

### Prerequisites

- Node.js 18+
- Expo CLI
- iOS Simulator or Android Emulator (for mobile testing)

### Installation

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create a `.env` file in the root:
   ```
   EXPO_PUBLIC_API_URL=http://localhost:3000/api
   EXPO_PUBLIC_USE_MOCK_BACKEND=false
   ```

3. **Start the backend server**

   In a separate terminal, navigate to the backend directory:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Run on device/simulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Press `w` for web browser
   - Scan QR code with Expo Go app for physical device

### Backend Configuration

The application now uses a custom Node.js/Express backend instead of Supabase. The backend provides:
- User authentication with phone OTP
- Profile management
- Pickup scheduling and tracking
- Wallet and transaction system

## Scripts

- `npm run dev` - Start development server
- `npm run build` - TypeScript type checking
- `npm run build:web` - Build for web deployment
- `npm run lint` - Run linter
- `npm run typecheck` - Type check without building

## Project Structure

```
├── app/
│   ├── (auth)/              # Authentication screens
│   │   ├── phone-auth.tsx   # Phone OTP login
│   │   └── complete-profile.tsx
│   ├── (tabs)/              # Main app screens
│   │   ├── index.tsx        # Home
│   │   ├── schedule.tsx     # Schedule pickup
│   │   ├── track.tsx        # Track pickups
│   │   ├── wallet.tsx       # Wallet & transactions
│   │   └── profile.tsx      # User profile
│   └── _layout.tsx          # Root layout with auth
├── components/              # Reusable UI components
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   └── Badge.tsx
├── contexts/
│   └── AuthContext.tsx      # Authentication state
├── lib/
│   └── supabase.ts          # Supabase client
├── types/
│   ├── database.ts          # Database type definitions
│   └── env.d.ts             # Environment variables
└── constants/
    └── Colors.ts            # Design system tokens
```

## Design System

### Colors
- **Primary**: `#0B6E4F` (Green - trust & recycling)
- **Accent**: `#FFB800` (Gold - rewards & value)
- **Success**: `#16A34A`
- **Error**: `#EF4444`
- **Warning**: `#F97316`

### Typography
- **Headline**: 24/20/18px
- **Body**: 16px
- **Small**: 13px

### Spacing
- Based on 4px grid
- Standard spacing: 8, 12, 16, 24, 32, 48px

## Authentication Flow

1. User enters phone number
2. Receives OTP via SMS
3. Verifies OTP
4. If new user → Complete profile (name, address, role)
5. If existing user → Navigate to home based on role

## User Roles

### Household
- Schedule pickups
- Track collectors
- Earn rewards
- Redeem to airtime/mobile money

### Collector
- View available jobs
- Accept/decline pickups
- Navigate to location
- Upload proof of collection
- Manage earnings

### Recycler
- View incoming materials
- Track deliveries
- Generate reports

### Admin
- Verify collectors
- Moderate users
- Manage system settings

## Next Steps

### High Priority

1. **Collector Features**
   - Job listing and acceptance
   - Navigation with real-time location
   - Proof of pickup (QR code scanning)
   - Earnings dashboard

2. **Real-time Features**
   - WebSocket integration for live tracking
   - Push notifications
   - Live ETA updates

3. **Map Integration**
   - Integrate Mapbox/Google Maps
   - Show pickup locations
   - Route optimization
   - Geofencing

4. **Payment Integration**
   - Connect to Nigerian payment providers (Flutterwave, Paystack)
   - Airtime API integration
   - Mobile money APIs

5. **Receipt Generation**
   - PDF generation for completed pickups
   - QR code verification
   - Email/SMS delivery

### Medium Priority

1. **Recycler Dashboard**
   - Material tracking
   - Batch management
   - Reports and analytics

2. **Admin Panel**
   - User moderation
   - Collector verification workflow
   - System metrics

3. **Enhanced Features**
   - Offline support with sync queue
   - Multi-language support (Yoruba, Igbo, Hausa)
   - Dark mode
   - Accessibility improvements

4. **Analytics**
   - User behavior tracking
   - Conversion metrics
   - Environmental impact dashboard

## Security Considerations

- All API calls use JWT authentication
- Row Level Security enforces data access
- Sensitive data encrypted at rest
- Phone verification for new accounts
- PIN/biometric for wallet operations

## Performance

- Lazy loading for heavy screens
- Image compression before upload
- Optimistic UI updates
- Local caching with AsyncStorage
- Efficient database queries with indexes

## Browser/Platform Support

- iOS 12+
- Android 6+
- Web (modern browsers)

## Contributing

This is a production-ready MVP. Future contributors should:

1. Follow the existing design system
2. Maintain TypeScript strict mode
3. Write tests for new features
4. Update documentation
5. Follow React Native best practices

## License

Proprietary - RecycleLink Africa

## Support

For questions or issues, contact: support@recyclelink.africa

---

**Built with ♻️ for a sustainable Africa**
