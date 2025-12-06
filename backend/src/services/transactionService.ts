import { v4 as uuidv4 } from 'uuid';
import { Transaction } from '../types';
import { transactions } from '../data';

export const getTransactionsByWalletId = async (walletId: string): Promise<Transaction[]> => {
  return transactions.filter(transaction => transaction.wallet_id === walletId);
};

export const createTransaction = async (transactionData: Partial<Transaction>): Promise<Transaction> => {
  const newTransaction: Transaction = {
    id: uuidv4(),
    wallet_id: transactionData.wallet_id!,
    type: transactionData.type!,
    amount: transactionData.amount!,
    status: transactionData.status || 'pending',
    description: transactionData.description,
    metadata: transactionData.metadata || {},
    created_at: new Date().toISOString(),
    ...transactionData
  };
  
  // Update status to completed by default
  newTransaction.status = 'completed';
  
  transactions.push(newTransaction);
  
  return newTransaction;
};