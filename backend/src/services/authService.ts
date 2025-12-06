import { v4 as uuidv4 } from 'uuid';
import { User } from '../types';
import { users } from '../data';

// In-memory storage for OTPs (in production, use Redis or similar)
const otpStore: { [key: string]: { otp: string; expiresAt: number } } = {};

// Generate a 6-digit OTP
export const generateOTP = (phone: string): Promise<string> => {
  return new Promise((resolve) => {
    // Generate a 6-digit random number
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP with expiration (5 minutes)
    otpStore[phone] = {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes
    };
    
    // In a real app, we would send this OTP via SMS service
    console.log(`Generated OTP for ${phone}: ${otp}`); // For development only
    
    resolve(otp);
  });
};

// Verify the OTP
export const verifyOTP = (phone: string, otp: string): Promise<boolean> => {
  return new Promise((resolve) => {
    const storedOtp = otpStore[phone];
    
    if (!storedOtp) {
      console.log(`No OTP found for phone: ${phone}`);
      return resolve(false);
    }
    
    if (storedOtp.expiresAt < Date.now()) {
      console.log(`OTP expired for phone: ${phone}`);
      delete otpStore[phone]; // Clean up expired OTP
      return resolve(false);
    }
    
    if (storedOtp.otp === otp) {
      console.log(`Valid OTP for phone: ${phone}`);
      delete otpStore[phone]; // Remove OTP after successful verification
      return resolve(true);
    }
    
    console.log(`Invalid OTP for phone: ${phone}`);
    return resolve(false);
  });
};

// Find or create user
export const authenticateUser = async (phone: string): Promise<User | null> => {
  // Find user by phone number
  const user = users.find(u => u.phone === phone);
  return user || null;
};

// Create a new user
export const createUser = async (phone: string): Promise<User> => {
  // Check if user already exists
  const existingUser = users.find(u => u.phone === phone);
  if (existingUser) {
    throw new Error('User already exists');
  }
  
  const newUser: User = {
    id: uuidv4(),
    phone,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  users.push(newUser);
  
  return newUser;
};