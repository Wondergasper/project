import { User, Profile, Pickup, Wallet, Transaction } from '../types';

// In-memory data stores
export const users: User[] = [
  {
    id: 'user-1',
    phone: '+2348012345678',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const profiles: Profile[] = [
  {
    id: 'profile-1',
    user_id: 'user-1',
    role: 'household',
    full_name: 'John Doe',
    phone: '+2348012345678',
    email: 'john@example.com',
    kyc_status: 'verified',
    kyc_documents: [],
    is_active: true,
    language_preference: 'en',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const pickups: Pickup[] = [
  {
    id: 'pickup-1',
    user_id: 'user-1',
    collector_id: 'collector-1',
    status: 'completed',
    material_types: [
      { type: 'plastic', estimated_weight: 5, actual_weight: 4.8 },
      { type: 'paper', estimated_weight: 3, actual_weight: 3.2 }
    ],
    location: {
      address: '123 Main Street, Lagos',
      coordinates: { lat: 6.455, lng: 3.387 },
      instructions: 'Please ring the bell at the gate'
    },
    scheduled_at: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    accepted_at: new Date(Date.now() - 86400000 + 3600000).toISOString(), // 1 hour after scheduling
    completed_at: new Date(Date.now() - 86400000 + 7200000).toISOString(), // 2 hours after scheduling
    photos: [],
    proof_photos: [],
    estimated_reward: 150,
    actual_reward: 145,
    co2_saved: 3.5,
    receipt_url: null,
    qr_code: 'qr-12345',
    notes: 'Scheduled pickup',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const wallets: Wallet[] = [
  {
    id: 'wallet-1',
    user_id: 'user-1',
    balance: 5000,
    currency: 'NGN',
    total_earned: 12500,
    total_withdrawn: 7500,
    pending_balance: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const transactions: Transaction[] = [
  {
    id: 'tx-1',
    wallet_id: 'wallet-1',
    type: 'credit',
    amount: 150,
    status: 'completed',
    description: 'Payment for plastic recycling',
    metadata: { pickup_id: 'pickup-1' },
    created_at: new Date().toISOString()
  }
];