import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Trash2, Leaf, TrendingUp, Menu, Wallet as WalletIcon } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/Colors';
import { Pickup, Wallet } from '@/types/database';

export default function HomeScreen() {
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [recentPickups, setRecentPickups] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [walletRes, pickupsRes] = await Promise.all([
        supabase.from('wallets').select('*').eq('user_id', profile!.id).maybeSingle(),
        supabase
          .from('pickups')
          .select('*')
          .eq('user_id', profile!.id)
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      if (walletRes.data) setWallet(walletRes.data);
      if (pickupsRes.data) setRecentPickups(pickupsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'enroute':
        return 'info';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'neutral';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.name}>{profile?.full_name || 'User'}</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/profile')} style={styles.menuButton}>
          <Menu size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
      >
        <Card style={styles.walletCard} elevated>
          <View style={styles.walletHeader}>
            <Text style={styles.walletLabel}>Available Balance</Text>
            <WalletIcon size={20} color={Colors.accent} />
          </View>
          <Text style={styles.walletBalance}>
            ₦{wallet?.balance.toLocaleString() || '0.00'}
          </Text>
          <View style={styles.walletStats}>
            <View style={styles.walletStat}>
              <Text style={styles.walletStatLabel}>Earned</Text>
              <Text style={styles.walletStatValue}>
                ₦{wallet?.total_earned.toLocaleString() || '0'}
              </Text>
            </View>
            <View style={styles.walletStat}>
              <Text style={styles.walletStatLabel}>Withdrawn</Text>
              <Text style={styles.walletStatValue}>
                ₦{wallet?.total_withdrawn.toLocaleString() || '0'}
              </Text>
            </View>
          </View>
        </Card>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: Colors.primary }]}
            onPress={() => router.push('/(tabs)/schedule')}
            activeOpacity={0.8}
          >
            <View style={styles.actionIcon}>
              <Plus size={24} color={Colors.white} />
            </View>
            <Text style={styles.actionText}>Schedule Pickup</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: Colors.success }]}
            onPress={() => router.push('/(tabs)/impact')}
            activeOpacity={0.8}
          >
            <View style={styles.actionIcon}>
              <Leaf size={24} color={Colors.white} />
            </View>
            <Text style={styles.actionText}>Impact</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Pickups</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {recentPickups.length === 0 ? (
            <Card>
              <View style={styles.emptyState}>
                <Trash2 size={48} color={Colors.textTertiary} />
                <Text style={styles.emptyStateTitle}>No pickups yet</Text>
                <Text style={styles.emptyStateText}>
                  Schedule your first pickup to start earning rewards
                </Text>
                <Button
                  title="Schedule Pickup"
                  onPress={() => router.push('/(tabs)/schedule')}
                  size="small"
                  style={styles.emptyStateButton}
                />
              </View>
            </Card>
          ) : (
            recentPickups.map((pickup) => (
              <Card key={pickup.id} style={styles.pickupCard}>
                <View style={styles.pickupHeader}>
                  <Badge
                    label={pickup.status.toUpperCase()}
                    variant={getStatusColor(pickup.status)}
                    size="small"
                  />
                  <Text style={styles.pickupReward}>₦{pickup.estimated_reward}</Text>
                </View>
                <Text style={styles.pickupDate}>
                  {new Date(pickup.scheduled_at).toLocaleDateString('en-NG', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </Text>
                <Text style={styles.pickupAddress} numberOfLines={1}>
                  {pickup.location.address}
                </Text>
              </Card>
            ))
          )}
        </View>

        <TouchableOpacity 
          style={styles.impactCard}
          onPress={() => router.push('/(tabs)/impact')}
        >
          <View style={styles.impactHeader}>
            <TrendingUp size={24} color={Colors.success} />
            <Text style={styles.impactTitle}>Your Impact</Text>
          </View>
          <Text style={styles.impactStat}>
            0 kg CO₂ saved
          </Text>
          <Text style={styles.impactText}>Keep recycling to make a bigger impact!</Text>
        </TouchableOpacity>
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(tabs)/schedule')}
        activeOpacity={0.8}
      >
        <Plus size={28} color={Colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.xl,
    paddingTop: Spacing.xxxl + Spacing.lg,
    backgroundColor: Colors.white,
  },
  greeting: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  name: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  menuButton: {
    padding: Spacing.sm,
  },
  scrollContent: {
    padding: Spacing.xl,
  },
  walletCard: {
    backgroundColor: Colors.surface,
    marginBottom: Spacing.lg,
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  walletLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  walletBalance: {
    fontSize: 36,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.lg,
  },
  walletStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  walletStat: {},
  walletStatLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  walletStatValue: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.white,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  actionCard: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.xs,
    alignItems: 'center',
  },
  actionIcon: {
    marginBottom: Spacing.sm,
  },
  actionText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.white,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  seeAllText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  emptyState: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyStateTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  emptyStateText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  emptyStateButton: {
    marginTop: Spacing.sm,
  },
  pickupCard: {
    marginBottom: Spacing.md,
  },
  pickupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  pickupReward: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.accent,
  },
  pickupDate: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  pickupAddress: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  impactCard: {
    backgroundColor: '#DCFCE7',
    marginBottom: Spacing.xl,
    padding: Spacing.lg,
  },
  impactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  impactTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  impactStat: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.success,
    marginBottom: Spacing.xs,
  },
  impactText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});