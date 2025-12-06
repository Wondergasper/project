import { v4 as uuidv4 } from 'uuid';
import { Wallet } from '../types';
import { wallets } from '../data';

export const getWalletByUserId = async (userId: string): Promise<Wallet | undefined> => {
  return wallets.find(wallet => wallet.user_id === userId);
};

export const createWallet = async (userId: string, walletData: Partial<Wallet>): Promise<Wallet> => {
  // Check if wallet already exists
  const existingWallet = wallets.find(w => w.user_id === userId);
  if (existingWallet) {
    throw new Error('Wallet already exists for this user');
  }
  
  const newWallet: Wallet = {
    id: uuidv4(),
    user_id: userId,
    balance: walletData.balance || 0,
    currency: walletData.currency || 'NGN',
    total_earned: 0,
    total_withdrawn: 0,
    pending_balance: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  wallets.push(newWallet);
  
  return newWallet;
};

export const updateWalletBalance = async (
  walletId: string, 
  amount: number, 
  type: 'credit' | 'debit'
): Promise<Wallet | undefined> => {
  const walletIndex = wallets.findIndex(w => w.id === walletId);
  
  if (walletIndex === -1) {
    return undefined;
  }
  
  const wallet = wallets[walletIndex];
  
  if (type === 'debit' && wallet.balance < amount) {
    throw new Error('Insufficient balance');
  }
  
  // Update the wallet
  if (type === 'credit') {
    wallets[walletIndex] = {
      ...wallet,
      balance: wallet.balance + amount,
      total_earned: wallet.total_earned + amount,
      updated_at: new Date().toISOString()
    };
  } else if (type === 'debit') {
    wallets[walletIndex] = {
      ...wallet,
      balance: wallet.balance - amount,
      total_withdrawn: wallet.total_withdrawn + amount,
      updated_at: new Date().toISOString()
    };
  }
  
  return wallets[walletIndex];
};