import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Package, TrendingUp, Calendar, MapPin } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';
import { Colors, Spacing, FontSize, FontWeight } from '@/constants/Colors';
import { Pickup } from '@/types/database';

export default function RecyclerIncomingScreen() {
  const { profile } = useAuth();
  const [incomingBatches, setIncomingBatches] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pickups')
        .select(`
          *,
          user:profiles(full_name, phone, address)
        `)
        .or('status.eq.completed,status.eq.enroute')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setIncomingBatches(data || []);
    } catch (error) {
      console.error('Error fetching incoming batches:', error);
      Alert.alert('Error', 'Failed to load incoming batches');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelivery = async (pickupId: string) => {
    try {
      const { error } = await supabase
        .from('pickups')
        .update({ 
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', pickupId);

      if (error) throw error;

      Alert.alert('Success', 'Delivery confirmed successfully');
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to confirm delivery');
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
        <Text style={styles.title}>Incoming Batches</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
      >
        <Card style={styles.summaryCard} elevated>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Package size={24} color={Colors.white} />
              <Text style={styles.summaryValue}>
                {incomingBatches.filter(b => b.status === 'enroute').length}
              </Text>
              <Text style={styles.summaryLabel}>En Route</Text>
            </View>
            <View style={styles.summaryItem}>
              <TrendingUp size={24} color={Colors.white} />
              <Text style={styles.summaryValue}>
                {incomingBatches.filter(b => b.status === 'completed').length}
              </Text>
              <Text style={styles.summaryLabel}>Completed</Text>
            </View>
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Deliveries</Text>
          
          {incomingBatches.length === 0 ? (
            <Card>
              <View style={styles.emptyState}>
                <Package size={48} color={Colors.textTertiary} />
                <Text style={styles.emptyStateText}>No incoming batches</Text>
              </View>
            </Card>
          ) : (
            incomingBatches.map((batch) => (
              <Card key={batch.id} style={styles.batchCard}>
                <View style={styles.batchHeader}>
                  <Badge
                    label={batch.status.toUpperCase()}
                    variant={getStatusColor(batch.status)}
                    size="small"
                  />
                  <Text style={styles.batchReward}>₦{batch.actual_reward?.toLocaleString() || batch.estimated_reward?.toLocaleString() || '0'}</Text>
                </View>
                
                <View style={styles.batchInfo}>
                  <View style={styles.infoRow}>
                    <Calendar size={16} color={Colors.textSecondary} />
                    <Text style={styles.infoText}>
                      {new Date(batch.scheduled_at).toLocaleDateString('en-NG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                  
                  <View style={styles.infoRow}>
                    <MapPin size={16} color={Colors.textSecondary} />
                    <Text style={styles.infoText} numberOfLines={1}>
                      {batch.location?.address || 'Address not specified'}
                    </Text>
                  </View>
                  
                  <View style={styles.materialTypes}>
                    {batch.material_types?.map((material: any, index: number) => (
                      <Badge
                        key={index}
                        label={`${material.type} (${material.estimated_weight || material.actual_weight || 0}kg)`}
                        variant="info"
                        size="small"
                        style={styles.materialBadge}
                      />
                    ))}
                  </View>
                </View>
                
                <View style={styles.batchUser}>
                  <Text style={styles.userName}>{batch.user?.full_name}</Text>
                  <Text style={styles.userPhone}>{batch.user?.phone}</Text>
                </View>
                
                {batch.status === 'enroute' && (
                  <Button
                    title="Confirm Delivery"
                    onPress={() => confirmDelivery(batch.id)}
                    variant="primary"
                    size="small"
                  />
                )}
              </Card>
            ))
          )}
        </View>

        <Button
          title="Request Pickup"
          onPress={() => Alert.alert('Feature', 'Pickup request feature coming soon')}
          variant="outline"
          fullWidth
        />
      </ScrollView>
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
  summaryCard: {
    backgroundColor: Colors.primary,
    marginBottom: Spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
    padding: Spacing.md,
  },
  summaryValue: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    marginTop: Spacing.sm,
  },
  summaryLabel: {
    fontSize: FontSize.sm,
    color: Colors.white,
    opacity: 0.8,
    marginTop: Spacing.xs,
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
  batchCard: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  batchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  batchReward: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.accent,
  },
  batchInfo: {
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  infoText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  materialTypes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.sm,
  },
  materialBadge: {
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  batchUser: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  userName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  userPhone: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
});