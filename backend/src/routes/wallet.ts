import express, { Request, Response } from 'express';
import { 
  getWalletByUserId, 
  createWallet, 
  updateWalletBalance 
} from '../services/walletService';

const router = express.Router();

// Get wallet by user
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    const wallet = await getWalletByUserId(userId);
    
    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }
    
    res.json({ wallet });
  } catch (error) {
    console.error('Error fetching wallet:', error);
    res.status(500).json({ error: 'Failed to fetch wallet' });
  }
});

// Create wallet for user
router.post('/', async (req: Request, res: Response) => {
  try {
    const walletData = req.body;
    
    // Validate required fields
    if (!walletData.user_id) {
      return res.status(400).json({ error: 'user_id is required' });
    }
    
    const wallet = await createWallet(walletData.user_id, {
      currency: walletData.currency || 'NGN',
      balance: walletData.balance || 0
    });
    
    res.status(201).json({ wallet });
  } catch (error) {
    console.error('Error creating wallet:', error);
    res.status(500).json({ error: 'Failed to create wallet' });
  }
});

// Update wallet balance (for testing purposes)
router.put('/:walletId/balance', async (req: Request, res: Response) => {
  try {
    const { walletId } = req.params;
    const { amount, type } = req.body; // type: 'credit' or 'debit'
    
    if (type !== 'credit' && type !== 'debit') {
      return res.status(400).json({ error: 'Type must be either "credit" or "debit"' });
    }
    
    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number' });
    }
    
    const wallet = await updateWalletBalance(walletId, amount, type);
    
    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }
    
    res.json({ wallet });
  } catch (error) {
    console.error('Error updating wallet balance:', error);
    res.status(500).json({ error: 'Failed to update wallet balance' });
  }
});

export default router;