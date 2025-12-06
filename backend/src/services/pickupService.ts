import { v4 as uuidv4 } from 'uuid';
import { Pickup } from '../types';
import { pickups } from '../data';

export const getPickupsByUserId = async (userId: string): Promise<Pickup[]> => {
  return pickups.filter(pickup => pickup.user_id === userId);
};

export const getPickupById = async (pickupId: string): Promise<Pickup | undefined> => {
  return pickups.find(pickup => pickup.id === pickupId);
};

export const createPickup = async (pickupData: Partial<Pickup>): Promise<Pickup> => {
  const newPickup: Pickup = {
    id: uuidv4(),
    user_id: pickupData.user_id!,
    status: pickupData.status || 'pending',
    material_types: pickupData.material_types || [],
    location: pickupData.location!,
    scheduled_at: pickupData.scheduled_at || new Date().toISOString(),
    photos: pickupData.photos || [],
    estimated_reward: pickupData.estimated_reward || 0,
    co2_saved: pickupData.co2_saved || 0,
    notes: pickupData.notes,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...pickupData
  };
  
  pickups.push(newPickup);
  
  return newPickup;
};

export const updatePickup = async (pickupId: string, updateData: Partial<Pickup>): Promise<Pickup | undefined> => {
  const pickupIndex = pickups.findIndex(p => p.id === pickupId);
  
  if (pickupIndex === -1) {
    return undefined;
  }
  
  // Update the pickup
  pickups[pickupIndex] = {
    ...pickups[pickupIndex],
    ...updateData,
    updated_at: new Date().toISOString()
  };
  
  return pickups[pickupIndex];
};