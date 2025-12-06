import express, { Request, Response } from 'express';
import { 
  getTransactionsByWalletId, 
  createTransaction 
} from '../services/transactionService';

const router = express.Router();

// Get transactions by wallet
router.get('/wallet/:walletId', async (req: Request, res: Response) => {
  try {
    const { walletId } = req.params;
    
    const transactions = await getTransactionsByWalletId(walletId);
    
    res.json({ transactions });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Create a new transaction
router.post('/', async (req: Request, res: Response) => {
  try {
    const transactionData = req.body;
    
    // Validate required fields
    if (!transactionData.wallet_id || !transactionData.type || !transactionData.amount) {
      return res.status(400).json({ 
        error: 'wallet_id, type, and amount are required' 
      });
    }
    
    const transaction = await createTransaction(transactionData);
    
    res.status(201).json({ transaction });
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

export default router;