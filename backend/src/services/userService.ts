import { v4 as uuidv4 } from 'uuid';
import { Profile } from '../types';
import { profiles } from '../data';

export const getProfileByUserId = async (userId: string): Promise<Profile | undefined> => {
  return profiles.find(profile => profile.user_id === userId);
};

export const createProfile = async (userId: string, profileData: Partial<Profile>): Promise<Profile> => {
  // Check if profile already exists
  const existingProfile = profiles.find(p => p.user_id === userId);
  if (existingProfile) {
    throw new Error('Profile already exists');
  }
  
  const newProfile: Profile = {
    id: uuidv4(),
    user_id: userId,
    role: profileData.role || 'household',
    full_name: profileData.full_name,
    email: profileData.email,
    phone: profileData.phone,
    kyc_status: profileData.kyc_status || 'pending',
    kyc_documents: profileData.kyc_documents || [],
    is_active: profileData.is_active !== undefined ? profileData.is_active : true,
    language_preference: profileData.language_preference || 'en',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...profileData
  };
  
  profiles.push(newProfile);
  
  return newProfile;
};

export const updateProfile = async (userId: string, updateData: Partial<Profile>): Promise<Profile | undefined> => {
  const profileIndex = profiles.findIndex(p => p.user_id === userId);
  
  if (profileIndex === -1) {
    return undefined;
  }
  
  // Update the profile
  profiles[profileIndex] = {
    ...profiles[profileIndex],
    ...updateData,
    updated_at: new Date().toISOString()
  };
  
  return profiles[profileIndex];
};