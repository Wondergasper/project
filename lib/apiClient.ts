// lib/apiClient.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { UserProfile, Pickup, Wallet, Transaction, Profile } from '@/types/database';

// Base API URL - can be configured via environment variable
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

// Define the same interface as Supabase for compatibility
interface SupabaseAuthResponse {
  data: {
    user: SupabaseUser | null;
    session: any;
  };
  error: any;
}

interface SupabaseAuth {
  signInWithOtp: (options: { phone: string }) => Promise<{ error: any }>;
  verifyOtp: (options: { phone: string; token: string; type: string }) => Promise<SupabaseAuthResponse>;
  getSession: () => Promise<{ data: { session: any }; error: any }>;
  onAuthStateChange: (callback: (event: string, session: any) => void) => { data: { subscription: { unsubscribe: () => void } } };
  signOut: () => Promise<{ error: any }>;
}

interface SupabaseFromResponse<T = any> {
  select: (columns?: string) => any;
  insert: (data: any) => Promise<{ data: T | null; error: any }>;
  update: (data: any) => Promise<{ data: T | null; error: any }>;
  eq: (column: string, value: any) => any;
  maybeSingle: () => Promise<{ data: T | null; error: any }>;
  single: () => Promise<{ data: T | null; error: any }>;
  or: (conditions: string) => any;
  gte: (column: string, value: any) => any;
  limit: (count: number) => any;
  order: (column: string, options?: any) => any;
  in: (column: string, values: any[]) => any;
}

interface SupabaseClient {
  auth: SupabaseAuth;
  from: <T = any>(table: string) => SupabaseFromResponse<T>;
}

type SelectQueryResponse<T> = {
  data: T | T[] | null;
  error: any;
}

// API client implementation
class ApiClientImpl implements SupabaseClient {
  auth: SupabaseAuth = {
    signInWithOtp: async ({ phone }: { phone: string }) => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/otp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ phone }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to send OTP');
        }

        return { error: null };
      } catch (error: any) {
        return { error: { message: error.message } };
      }
    },

    verifyOtp: async ({ phone, token, type }: { phone: string; token: string; type: string }) => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ phone, otp: token }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Failed to verify OTP');
        }

        // Simulate a session object for compatibility
        const session = {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          expires_at: Date.now() + 3600000, // 1 hour from now
          user: { id: result.user?.id || 'mock-user-id', phone: result.user?.phone || phone } as SupabaseUser
        };

        // Store session in AsyncStorage
        await AsyncStorage.setItem('api_session', JSON.stringify(session));

        return {
          data: {
            user: session.user,
            session
          },
          error: null
        };
      } catch (error: any) {
        return {
          data: { user: null, session: null },
          error: { message: error.message }
        };
      }
    },

    getSession: async () => {
      try {
        const session = await AsyncStorage.getItem('api_session');
        return {
          data: { session: session ? JSON.parse(session) : null },
          error: null
        };
      } catch (error: any) {
        return { data: { session: null }, error: { message: error.message } };
      }
    },

    onAuthStateChange: (callback: (event: string, session: any) => void) => {
      // For simplicity in this mock, we'll just call the callback once
      AsyncStorage.getItem('api_session').then(session => {
        if (session) {
          callback('SIGNED_IN', JSON.parse(session));
        } else {
          callback('SIGNED_OUT', null);
        }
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
      try {
        await AsyncStorage.removeItem('api_session');
        return { error: null };
      } catch (error: any) {
        return { error: { message: error.message } };
      }
    }
  };

  from = <T = any>(table: string): SupabaseFromResponse<T> => {
    return {
      select: (columns?: string) => this.select(table, columns),
      insert: (data: any) => this.insert<T>(table, data),
      update: (data: any) => this.update<T>(table, data),
      eq: (column: string, value: any) => this.eq(table, column, value),
      maybeSingle: () => this.maybeSingle<T>(),
      single: () => this.single<T>(),
      or: (conditions: string) => this.or(table, conditions),
      gte: (column: string, value: any) => this.gte(table, column, value),
      limit: (count: number) => this.limit(count),
      order: (column: string, options?: any) => this.order(column, options),
      in: (column: string, values: any[]) => this.in(table, column, values),
    };
  };

  private select = <T = any>(table: string, columns?: string) => {
    return {
      eq: (column: string, value: any) => ({
        maybeSingle: async (): Promise<{ data: T | null; error: any }> => {
          try {
            let endpoint = '';

            switch (table) {
              case 'profiles':
                endpoint = `/users/${value}`;
                break;
              case 'wallets':
                endpoint = `/wallet/user/${value}`;
                break;
              case 'pickups':
                endpoint = `/pickups/user/${value}`;
                break;
              case 'transactions':
                // For transactions, we need wallet_id
                // This is simplified - in a real app we'd need to get wallet first
                endpoint = `/transactions/wallet/${value}`;
                break;
              default:
                return { data: null, error: { message: 'Unknown table' } };
            }

            const response = await fetch(`${API_BASE_URL}${endpoint}`);
            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.error || 'Request failed');
            }

            // Adjust response to match Supabase format
            if (table === 'pickups' && Array.isArray(result.pickups)) {
              return { data: result.pickups as T, error: null };
            } else if (result[table.slice(0, -1)] || result[table]) { // Handle singular forms
              return { data: (result[table.slice(0, -1)] || result[table]) as T, error: null };
            } else {
              return {
                data: (result.profile || result.wallet || result.pickup || result.transaction || null) as T,
                error: null
              };
            }
          } catch (error: any) {
            return { data: null, error: { message: error.message } };
          }
        },
        order: (col: string, options: any) => ({
          limit: (count: number) => this.selectWithLimit(table, value, count)
        })
      }),
      in: (column: string, values: any[]) => ({
        order: (col: string, options: any) => ({
          data: [], // Simplified
          error: null
        })
      })
    };
  };

  private selectWithLimit = async (table: string, userId: string, limit: number) => {
    try {
      let endpoint = '';

      switch (table) {
        case 'pickups':
          endpoint = `/pickups/user/${userId}`;
          break;
        case 'transactions':
          // We'd need to get wallet ID first in a real app
          endpoint = `/transactions/wallet/${userId}`;
          break;
        default:
          return { data: [], error: { message: 'Unknown table for limit query' } };
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Request failed');
      }

      // Limit the results
      const data = Array.isArray(result.pickups) ?
        result.pickups.slice(0, limit) :
        (Array.isArray(result.transactions) ?
          result.transactions.slice(0, limit) : []);

      return { data, error: null };
    } catch (error: any) {
      return { data: [], error: { message: error.message } };
    }
  };

  private insert = async <T = any>(table: string, data: any): Promise<{ data: T | null; error: any }> => {
    try {
      let endpoint = '';
      let bodyData = { ...data };

      switch (table) {
        case 'profiles':
          endpoint = '/users';
          // Map fields to expected API format
          bodyData = {
            user_id: data.id || data.user_id,
            ...data
          };
          break;
        case 'pickups':
          endpoint = '/pickups';
          break;
        case 'wallets':
          endpoint = '/wallet';
          break;
        case 'transactions':
          endpoint = '/transactions';
          break;
        default:
          return { data: null, error: { message: 'Unknown table' } };
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bodyData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Request failed');
      }

      return { data: (result[table.slice(0, -1)] || result) as T, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.message } };
    }
  };

  private update = async <T = any>(table: string, data: any): Promise<{ data: T | null; error: any }> => {
    try {
      // For updates, we need to know the specific ID
      if (!data.id) {
        throw new Error('ID is required for updates');
      }

      let endpoint = '';

      switch (table) {
        case 'profiles':
          endpoint = `/users/${data.id}`;
          break;
        case 'pickups':
          endpoint = `/pickups/${data.id}`;
          break;
        case 'wallets':
          endpoint = `/wallet/${data.id}`;
          break;
        default:
          return { data: null, error: { message: 'Unknown table' } };
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Request failed');
      }

      return { data: (result[table.slice(0, -1)] || result) as T, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.message } };
    }
  };

  private eq = (table: string, column: string, value: any) => {
    return this.select(table, undefined);
  };

  private maybeSingle = async <T = any>(): Promise<{ data: T | null; error: any }> => {
    return { data: null, error: null };
  };

  private single = async <T = any>(): Promise<{ data: T | null; error: any }> => {
    return { data: null, error: null };
  };

  private or = (table: string, conditions: string) => {
    return this.select(table, undefined);
  };

  private gte = (table: string, column: string, value: any) => {
    return this.select(table, undefined);
  };

  private limit = (count: number) => {
    return { data: [], error: null };
  };

  private order = (column: string, options?: any) => {
    return this;
  };

  private in = (table: string, column: string, values: any[]) => {
    return this.select(table, undefined);
  };
}

// Create and export API client instance
export const apiClient = new ApiClientImpl();