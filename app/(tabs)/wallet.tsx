import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native';
import { ArrowUpRight, ArrowDownRight, X, Smartphone, Wallet as WalletIcon, Copy, Info } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Badge } from '@/components/Badge';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/Colors';
import { Wallet, Transaction } from '@/types/database';

const redeemOptions = [
  { id: 'airtime', label: 'Airtime', icon: '📱', provider: ['MTN', 'Airtel', 'Glo', '9mobile'] },
  { id: 'mobile_money', label: 'Mobile Money', icon: '💳', provider: ['OPay', 'PalmPay', 'Kuda', 'Paga'] },
  { id: 'bank_transfer', label: 'Bank Transfer', icon: '🏦', provider: ['Bank Account'] },
  { id: 'voucher', label: 'Voucher', icon: '🎁', provider: ['Amazon', 'Jumia', 'TakeALot'] },
];

export default function WalletScreen() {
  const { profile } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [selectedOption, setSelectedOption] = useState('');
  const [amount, setAmount] = useState('');
  const [destination, setDestination] = useState('');
  const [provider, setProvider] = useState('');
  const [showTransactionDetails, setShowTransactionDetails] = useState<Transaction | null>(null);

  useEffect(() => {
    if (profile) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: walletData } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', profile!.id)
        .maybeSingle();

      if (walletData) {
        setWallet(walletData);

        const { data: txData } = await supabase
          .from('transactions')
          .select('*')
          .eq('wallet_id', walletData.id)
          .order('created_at', { ascending: false })
          .limit(20);

        if (txData) setTransactions(txData);
      }
    } catch (error) {
      console.error('Error fetching wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    if (parseFloat(amount) > (wallet?.balance || 0)) {
      Alert.alert('Insufficient Balance', 'You do not have enough balance');
      return;
    }

    if (!destination) {
      Alert.alert('Destination Required', 'Please enter a phone number or account');
      return;
    }

    try {
      const { error } = await supabase.from('redemptions').insert({
        user_id: profile!.id,
        type: selectedOption,
        amount: parseFloat(amount),
        destination,
        provider,
        status: 'pending',
      });

      if (error) throw error;

      Alert.alert(
        'Success',
        'Your redemption request has been submitted. You will receive a notification once processed.'
      );
      setShowRedeemModal(false);
      setAmount('');
      setDestination('');
      setProvider('');
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to process redemption');
    }
  };

  const getTransactionIcon = (type: string) => {
    return type === 'credit' ? (
      <ArrowDownRight size={20} color={Colors.success} />
    ) : (
      <ArrowUpRight size={20} color={Colors.error} />
    );
  };

  const copyToClipboard = (text: string) => {
    // In a real app, you would use React Native's Clipboard API
    Alert.alert('Copied!', text);
  };

  const showTransactionDetail = (transaction: Transaction) => {
    setShowTransactionDetails(transaction);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Wallet</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
      >
        <Card style={styles.balanceCard} elevated>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balance}>₦{wallet?.balance.toLocaleString() || '0.00'}</Text>
          <View style={styles.balanceStats}>
            <View style={styles.balanceStat}>
              <Text style={styles.balanceStatLabel}>Total Earned</Text>
              <Text style={styles.balanceStatValue}>
                ₦{wallet?.total_earned.toLocaleString() || '0'}
              </Text>
            </View>
            <View style={styles.balanceStat}>
              <Text style={styles.balanceStatLabel}>Total Withdrawn</Text>
              <Text style={styles.balanceStatValue}>
                ₦{wallet?.total_withdrawn.toLocaleString() || '0'}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.balanceInfo}>
            <Info size={16} color={Colors.white} />
            <Text style={styles.balanceInfoText}>Tap to view more details</Text>
          </TouchableOpacity>
        </Card>

        <View style={styles.actions}>
          <Button
            title="Redeem Rewards"
            onPress={() => setShowRedeemModal(true)}
            fullWidth
            size="large"
          />
          <Button
            title="Add Funds"
            variant="outline"
            onPress={() => Alert.alert('Feature', 'Add funds feature coming soon')}
            fullWidth
            style={styles.addFundsButton}
            size="large"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {transactions.length === 0 ? (
            <Card>
              <View style={styles.emptyState}>
                <WalletIcon size={48} color={Colors.textTertiary} />
                <Text style={styles.emptyStateText}>No transactions yet</Text>
              </View>
            </Card>
          ) : (
            transactions.map((tx) => (
              <TouchableOpacity
                key={tx.id}
                onPress={() => showTransactionDetail(tx)}
                activeOpacity={0.7}
              >
                <Card style={styles.transactionCard}>
                  <View style={styles.transactionRow}>
                    <View style={styles.transactionIcon}>
                      {getTransactionIcon(tx.type)}
                    </View>
                    <View style={styles.transactionDetails}>
                      <Text style={styles.transactionDescription}>
                        {tx.description || tx.type}
                      </Text>
                      <Text style={styles.transactionDate}>
                        {new Date(tx.created_at).toLocaleDateString('en-NG', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </Text>
                    </View>
                    <View style={styles.transactionAmount}>
                      <Text
                        style={[
                          styles.transactionValue,
                          { color: tx.type === 'credit' ? Colors.success : Colors.error },
                        ]}
                      >
                        {tx.type === 'credit' ? '+' : '-'}₦{tx.amount.toLocaleString()}
                      </Text>
                      <Badge
                        label={tx.status}
                        variant={tx.status === 'completed' ? 'success' : 'warning'}
                        size="small"
                      />
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={showRedeemModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Redeem Rewards</Text>
              <TouchableOpacity onPress={() => setShowRedeemModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>Select Option</Text>
              {redeemOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionCard,
                    selectedOption === option.id && styles.optionCardSelected,
                  ]}
                  onPress={() => setSelectedOption(option.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.optionIcon}>{option.icon}</Text>
                  <Text style={styles.optionLabel}>{option.label}</Text>
                </TouchableOpacity>
              ))}

              {selectedOption && (
                <>
                  <Input
                    label="Amount"
                    placeholder="Enter amount"
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                  />
                  <Input
                    label={selectedOption === 'bank_transfer' ? 'Account Number' : 'Phone Number'}
                    placeholder={
                      selectedOption === 'bank_transfer' ? '0123456789' : '+234 800 000 0000'
                    }
                    value={destination}
                    onChangeText={setDestination}
                    keyboardType={selectedOption === 'bank_transfer' ? 'numeric' : 'phone-pad'}
                  />
                  <Input
                    label="Provider"
                    placeholder="Select provider"
                    value={provider}
                    onChangeText={setProvider}
                  />
                  <Button
                    title="Confirm Redemption"
                    onPress={handleRedeem}
                    fullWidth
                  />
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Transaction Details Modal */}
      <Modal
        visible={!!showTransactionDetails}
        animationType="slide"
        transparent
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '60%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Transaction Details</Text>
              <TouchableOpacity onPress={() => setShowTransactionDetails(null)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            
            {showTransactionDetails && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.transactionDetailSection}>
                  <Text style={styles.detailTitle}>Transaction ID</Text>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailText}>{showTransactionDetails.id}</Text>
                    <TouchableOpacity 
                      onPress={() => copyToClipboard(showTransactionDetails.id)}
                      style={styles.copyButton}
                    >
                      <Copy size={16} color={Colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
                
                <View style={styles.transactionDetailSection}>
                  <Text style={styles.detailTitle}>Type</Text>
                  <Text style={styles.detailText}>{showTransactionDetails.type}</Text>
                </View>
                
                <View style={styles.transactionDetailSection}>
                  <Text style={styles.detailTitle}>Amount</Text>
                  <Text style={styles.detailText}>₦{showTransactionDetails.amount.toLocaleString()}</Text>
                </View>
                
                <View style={styles.transactionDetailSection}>
                  <Text style={styles.detailTitle}>Status</Text>
                  <Badge
                    label={showTransactionDetails.status}
                    variant={showTransactionDetails.status === 'completed' ? 'success' : 'warning'}
                    size="small"
                  />
                </View>
                
                <View style={styles.transactionDetailSection}>
                  <Text style={styles.detailTitle}>Date</Text>
                  <Text style={styles.detailText}>
                    {new Date(showTransactionDetails.created_at).toLocaleString('en-NG')}
                  </Text>
                </View>
                
                {showTransactionDetails.description && (
                  <View style={styles.transactionDetailSection}>
                    <Text style={styles.detailTitle}>Description</Text>
                    <Text style={styles.detailText}>{showTransactionDetails.description}</Text>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.xl,
    paddingTop: Spacing.xxxl + Spacing.lg,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  scrollContent: {
    padding: Spacing.xl,
  },
  balanceCard: {
    backgroundColor: Colors.primary,
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  balanceLabel: {
    fontSize: FontSize.base,
    color: Colors.white,
    opacity: 0.8,
    marginBottom: Spacing.sm,
  },
  balance: {
    fontSize: 48,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.lg,
  },
  balanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  balanceStat: {},
  balanceStatLabel: {
    fontSize: FontSize.sm,
    color: Colors.white,
    opacity: 0.8,
    marginBottom: Spacing.xs,
  },
  balanceStatValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.white,
  },
  balanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceInfoText: {
    fontSize: FontSize.xs,
    color: Colors.white,
    opacity: 0.8,
    marginLeft: Spacing.xs,
  },
  actions: {
    marginBottom: Spacing.xl,
  },
  addFundsButton: {
    marginTop: Spacing.sm,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyStateText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  transactionCard: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  transactionDate: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  transactionValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  modalLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    marginBottom: Spacing.md,
  },
  optionCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#E8F5F1',
  },
  optionIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  optionLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  transactionDetailSection: {
    marginBottom: Spacing.lg,
  },
  detailTitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    flex: 1,
  },
  copyButton: {
    padding: Spacing.sm,
  },
});
