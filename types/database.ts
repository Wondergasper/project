export type UserRole = 'household' | 'collector' | 'recycler' | 'admin';
export type KYCStatus = 'pending' | 'verified' | 'rejected';
export type PickupStatus = 'pending' | 'accepted' | 'enroute' | 'completed' | 'cancelled';
export type TransactionType = 'credit' | 'debit' | 'withdrawal' | 'redemption';
export type TransactionStatus = 'pending' | 'completed' | 'failed';
export type RedemptionType = 'airtime' | 'mobile_money' | 'voucher' | 'bank_transfer';
export type NotificationType = 'pickup_update' | 'wallet_credit' | 'promo' | 'safety' | 'verification';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string;
  email?: string;
  avatar_url?: string;
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    coordinates?: { lat: number; lng: number };
  };
  kyc_status: KYCStatus;
  kyc_documents: any[];
  is_active: boolean;
  language_preference: string;
  created_at: string;
  updated_at: string;
}

export interface CollectorProfile {
  id: string;
  user_id: string;
  verification_status: KYCStatus;
  id_number?: string;
  id_documents: any[];
  vehicle_info: any;
  service_areas: any[];
  is_available: boolean;
  current_location?: { lat: number; lng: number };
  rating: number;
  total_pickups: number;
  verified_badge: boolean;
  created_at: string;
  updated_at: string;
}

export interface MaterialItem {
  type: string;
  estimated_weight?: number;
  actual_weight?: number;
}

export interface Pickup {
  id: string;
  user_id: string;
  collector_id?: string;
  status: PickupStatus;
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
  collector?: CollectorProfile;
  user?: Profile;
}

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

export interface Transaction {
  id: string;
  wallet_id: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  description?: string;
  metadata: any;
  created_at: string;
}

export interface Redemption {
  id: string;
  user_id: string;
  transaction_id?: string;
  type: RedemptionType;
  amount: number;
  destination: string;
  provider?: string;
  status: TransactionStatus;
  external_reference?: string;
  created_at: string;
  completed_at?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  data: any;
  read: boolean;
  sent_via: string[];
  created_at: string;
}
