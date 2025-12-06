// User types
export interface User {
  id: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  role: 'household' | 'collector' | 'recycler' | 'admin';
  full_name?: string;
  email?: string;
  avatar_url?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    coordinates?: { lat: number; lng: number };
  };
  kyc_status: 'pending' | 'verified' | 'rejected';
  kyc_documents: any[];
  is_active: boolean;
  language_preference: string;
  created_at: string;
  updated_at: string;
}

// Pickup types
export interface MaterialItem {
  type: string;
  estimated_weight?: number;
  actual_weight?: number;
}

export interface Pickup {
  id: string;
  user_id: string;
  collector_id?: string;
  status: 'pending' | 'accepted' | 'enroute' | 'completed' | 'cancelled';
  material_types: MaterialItem[];
  location: {
    address: string;
    coordinates: { lat: number; lng: number };
    instructions?: string;
  };
  scheduled_at: string;
  accepted_at?: string;
  completed_at?: string;
  photos: string[];
  proof_photos: string[];
  estimated_reward: number;
  actual_reward: number;
  co2_saved: number;
  receipt_url?: string;
  qr_code?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Wallet types
export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  currency: string;
  total_earned: number;
  total_withdrawn: number;
  pending_balance: number;
  created_at: string;
  updated_at: string;
}

// Transaction types
export interface Transaction {
  id: string;
  wallet_id: string;
  type: 'credit' | 'debit' | 'withdrawal' | 'redemption';
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  description?: string;
  metadata: any;
  created_at: string;
}