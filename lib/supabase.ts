import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mockSupabase } from './mockSupabase';
import { apiClient } from './apiClient';

// Check if we should use mock backend
const USE_MOCK_BACKEND = process.env.EXPO_PUBLIC_USE_MOCK_BACKEND === 'true';

// Export the appropriate client based on configuration
export const supabase = USE_MOCK_BACKEND ? mockSupabase : apiClient;
