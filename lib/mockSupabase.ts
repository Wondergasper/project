// lib/mockSupabase.ts
import { UserProfile, CollectorProfile, Pickup, Wallet, Transaction, Redemption, Notification } from '@/types/database';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock data generators
const generateMockUser = (): UserProfile => ({
  id: 'mock-user-1',
  role: 'household',
  full_name: 'John Doe',
  phone: '+2348012345678',
  email: 'john@example.com',
  avatar_url: null,
  address: {
    street: '123 Main Street',
    city: 'Lagos',
    state: 'Lagos',
    country: 'Nigeria',
    coordinates: { lat: 6.455, lng: 3.387 }
  },
  kyc_status: 'verified',
  kyc_documents: [],
  is_active: true,
  language_preference: 'en',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
});

const generateMockWallet = (): Wallet => ({
  id: 'mock-wallet-1',
  user_id: 'mock-user-1',
  balance: 5000,
  currency: 'NGN',
  total_earned: 12500,
  total_withdrawn: 7500,
  pending_balance: 0,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
});

const generateMockPickups = (): Pickup[] => [
  {
    id: 'mock-pickup-1',
    user_id: 'mock-user-1',
    collector_id: 'mock-collector-1',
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
    qr_code: 'mock-qr-code-1',
    notes: 'Scheduled pickup',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'mock-pickup-2',
    user_id: 'mock-user-1',
    status: 'pending',
    material_types: [
      { type: 'glass', estimated_weight: 8 }
    ],
    location: {
      address: '456 Oak Avenue, Lagos',
      coordinates: { lat: 6.451, lng: 3.391 },
      instructions: 'Front door'
    },
    scheduled_at: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    photos: [],
    estimated_reward: 200,
    co2_saved: 5.2,
    notes: 'New pickup request',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

const generateMockTransactions = (): Transaction[] => [
  {
    id: 'mock-tx-1',
    wallet_id: 'mock-wallet-1',
    type: 'credit',
    amount: 150,
    status: 'completed',
    description: 'Payment for plastic recycling',
    metadata: { pickup_id: 'mock-pickup-1' },
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'mock-tx-2',
    wallet_id: 'mock-wallet-1',
    type: 'debit',
    amount: 100,
    status: 'completed',
    description: 'Airtime redemption',
    metadata: { redemption_id: 'mock-red-1' },
    created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
  }
];

export class MockSupabaseClient {
  auth = {
    signInWithOtp: async ({ phone }: { phone: string }) => {
      // Simulate sending OTP
      console.log(`Mock: OTP sent to ${phone}`);
      return { error: null };
    },
    
    verifyOtp: async ({ phone, token }: { phone: string; token: string; type: string }) => {
      // Simulate OTP verification
      if (token === '123456') {
        return {
          data: { 
            user: { 
              id: 'mock-user-1', 
              phone,
              email: null 
            },
            session: { 
              access_token: 'mock-access-token',
              refresh_token: 'mock-refresh-token',
              expires_at: Date.now() + 3600000 // 1 hour from now
            }
          },
          error: null
        };
      } else {
        return {
          data: { user: null, session: null },
          error: { message: 'Invalid OTP' }
        };
      }
    },
    
    getSession: async () => {
      const session = await AsyncStorage.getItem('mock_session');
      return {
        data: { 
          session: session ? JSON.parse(session) : null 
        },
        error: null
      };
    },
    
    onAuthStateChange: (callback: (event: string, session: any) => void) => {
      // Simulate auth state changes
      callback('SIGNED_IN', { 
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expires_at: Date.now() + 3600000 
      });
      
      return { 
        data: { 
          subscription: { 
            unsubscribe: () => {} 
          } 
        } 
      };
    },
    
    signOut: async () => {
      await AsyncStorage.removeItem('mock_session');
      return { error: null };
    }
  };

  from = (table: string) => {
    return {
      select: (columns?: string) => this.select(table, columns),
      insert: (data: any) => this.insert(table, data),
      update: (data: any) => this.update(table, data),
      eq: (column: string, value: any) => this.eq(table, column, value),
      maybeSingle: () => this.maybeSingle(),
      single: () => this.single(),
      or: (conditions: string) => this.or(table, conditions),
      gte: (column: string, value: any) => this.gte(table, column, value),
      limit: (count: number) => this.limit(count),
      order: (column: string, options?: any) => this.order(column, options),
      in: (column: string, values: any[]) => this.in(table, column, values),
    };
  };

  private select = (table: string, columns?: string) => {
    switch(table) {
      case 'profiles':
        return {
          eq: (column: string, value: any) => ({
            maybeSingle: async () => {
              // If it's looking for the mock user, return it
              if (column === 'id' && value === 'mock-user-1') {
                return { data: generateMockUser(), error: null };
              }
              return { data: null, error: null };
            }
          })
        };
      case 'wallets':
        return {
          eq: (column: string, value: any) => ({
            maybeSingle: async () => {
              if (column === 'user_id' && value === 'mock-user-1') {
                return { data: generateMockWallet(), error: null };
              }
              return { data: null, error: null };
            }
          })
        };
      case 'pickups':
        return {
          eq: (column: string, value: any) => ({
            order: (col: string, options: any) => ({
              limit: (count: number) => ({
                data: generateMockPickups().slice(0, count),
                error: null
              })
            })
          }),
          in: (column: string, values: any[]) => ({
            order: (col: string, options: any) => ({
              data: generateMockPickups().filter(p => 
                values.includes(p.status)
              ),
              error: null
            })
          })
        };
      case 'transactions':
        return {
          eq: (column: string, value: any) => ({
            order: (col: string, options: any) => ({
              limit: (count: number) => ({
                data: generateMockTransactions().slice(0, count),
                error: null
              })
            })
          })
        };
      default:
        return {
          eq: (column: string, value: any) => ({
            maybeSingle: async () => ({ data: null, error: null })
          })
        };
    }
  };

  private insert = async (table: string, data: any) => {
    if (table === 'profiles') {
      // Save to mock storage
      await AsyncStorage.setItem('mock_profile', JSON.stringify({ ...data, id: 'mock-user-1' }));
      return { data: { ...data, id: 'mock-user-1' }, error: null };
    }
    
    if (table === 'pickups') {
      const newPickup = {
        ...data,
        id: `mock-pickup-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      return { data: newPickup, error: null };
    }
    
    return { data: { ...data, id: `mock-${table}-1` }, error: null };
  };

  private update = async (table: string, data: any) => {
    if (table === 'profiles') {
      const existing = await AsyncStorage.getItem('mock_profile');
      const profile = existing ? JSON.parse(existing) : generateMockUser();
      const updatedProfile = { ...profile, ...data };
      await AsyncStorage.setItem('mock_profile', JSON.stringify(updatedProfile));
      return { data: updatedProfile, error: null };
    }
    
    return { data: { ...data }, error: null };
  };

  private eq = (table: string, column: string, value: any) => {
    return this.select(table);
  };

  private maybeSingle = async () => {
    return { data: null, error: null };
  };

  private single = async () => {
    return { data: null, error: null };
  };

  private or = (table: string, conditions: string) => {
    if (table === 'pickups') {
      return {
        order: (col: string, options: any) => ({
          limit: (count: number) => ({
            data: generateMockPickups().slice(0, count),
            error: null
          })
        })
      };
    }
    return this.select(table);
  };

  private gte = (table: string, column: string, value: any) => {
    return this.select(table);
  };

  private limit = (count: number) => {
    return { data: [], error: null };
  };

  private order = (column: string, options?: any) => {
    return this;
  };

  private in = (table: string, column: string, values: any[]) => {
    return this.select(table);
  };
}

// Create and export mock client instance
export const mockSupabase = new MockSupabaseClient();