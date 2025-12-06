import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
  Linking,
} from 'react-native';
import { MapPin, Clock, User, Phone, Navigation, ReceiptText, CheckCircle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Colors, Spacing, FontSize, FontWeight } from '@/constants/Colors';
import { Pickup } from '@/types/database';
import ReceiptViewer from '@/components/ReceiptViewer';

export default function TrackScreen() {
  const { profile } = useAuth();
  const [activePickups, setActivePickups] = useState<Pickup[]>([]);
  const [completedPickups, setCompletedPickups] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [selectedPickupId, setSelectedPickupId] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      fetchPickups();
    }
  }, [profile]);

  const fetchPickups = async () => {
    setLoading(true);
    try {
      // Fetch active pickups (accepted, enroute)
      const { data: activeData, error: activeError } = await supabase
        .from('pickups')
        .select(`
          *,
          collector:collector_profiles(*)
        `)
        .eq('user_id', profile!.id)
        .in('status', ['accepted', 'enroute'])
        .order('scheduled_at', { ascending: false });

      if (activeError) throw activeError;

      // Fetch completed pickups for receipt view
      const { data: completedData, error: completedError } = await supabase
        .from('pickups')
        .select(`
          *,
          collector:collector_profiles(*)
        `)
        .eq('user_id', profile!.id)
        .in('status', ['completed'])
        .order('completed_at', { ascending: false })
        .limit(5); // Recent completed pickups

      if (completedError) throw completedError;

      setActivePickups(activeData || []);
      setCompletedPickups(completedData || []);
    } catch (error) {
      console.error('Error fetching pickups:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'info';
      case 'enroute':
        return 'warning';
      case 'completed':
        return 'success';
      default:
        return 'neutral';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'ACCEPTED';
      case 'enroute':
        return 'ON THE WAY';
      case 'completed':
        return 'COMPLETED';
      default:
        return status.toUpperCase();
    }
  };

  const callCollector = (pickup: Pickup) => {
    if (pickup.collector && pickup.collector.user_id) {
      // In a real app, you would have the actual phone number
      // For now, we'll just use a placeholder
      Linking.openURL(`tel:${pickup.collector.user_id}`);
    }
  };

  const navigateToCollector = (pickup: Pickup) => {
    if (pickup.collector && pickup.collector.current_location) {
      // Open maps to navigate to collector's current location
      const lat = pickup.collector.current_location.coordinates?.lat;
      const lng = pickup.collector.current_location.coordinates?.lng;
      if (lat && lng) {
        const mapUrl = Platform.OS === 'ios' 
          ? `maps://${lat},${lng}`
          : `geo:${lat},${lng}?q=${lat},${lng}`;
        Linking.openURL(mapUrl);
      }
    }
  };

  const navigateToPickup = (pickup: Pickup) => {
    // Open maps to navigate to pickup location
    const lat = pickup.location.coordinates?.lat;
    const lng = pickup.location.coordinates?.lng;
    if (lat && lng) {
      const mapUrl = Platform.OS === 'ios' 
        ? `maps://${lat},${lng}`
        : `geo:${lat},${lng}?q=${lat},${lng}`;
      Linking.openURL(mapUrl);
    }
  };

  const showReceiptForPickup = (pickupId: string) => {
    setSelectedPickupId(pickupId);
    setShowReceipt(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Track Pickups</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchPickups} />}
      >
        {/* Active Pickups */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Pickups</Text>
          {activePickups.length === 0 ? (
            <Card>
              <View style={styles.emptyState}>
                <MapPin size={48} color={Colors.textTertiary} />
                <Text style={styles.emptyStateTitle}>No Active Pickups</Text>
                <Text style={styles.emptyStateText}>
                  You don't have any pickups in progress at the moment
                </Text>
              </View>
            </Card>
          ) : (
            activePickups.map((pickup) => (
              <Card key={pickup.id} style={styles.pickupCard}>
                <View style={styles.pickupHeader}>
                  <Badge
                    label={getStatusText(pickup.status)}
                    variant={getStatusColor(pickup.status)}
                  />
                  <Text style={styles.pickupReward}>₦{pickup.estimated_reward}</Text>
                </View>

                <View style={styles.pickupInfo}>
                  <Clock size={16} color={Colors.textSecondary} />
                  <Text style={styles.pickupInfoText}>
                    Scheduled: {new Date(pickup.scheduled_at).toLocaleString('en-NG')}
                  </Text>
                </View>

                {pickup.accepted_at && (
                  <View style={styles.pickupInfo}>
                    <Clock size={16} color={Colors.success} />
                    <Text style={styles.pickupInfoText}>
                      Accepted: {new Date(pickup.accepted_at).toLocaleString('en-NG')}
                    </Text>
                  </View>
                )}

                <View style={styles.locationSection}>
                  <MapPin size={16} color={Colors.primary} />
                  <Text style={styles.locationText}>{pickup.location.address}</Text>
                </View>

                {pickup.collector && (
                  <View style={styles.collectorSection}>
                    <Text style={styles.collectorTitle}>Your Collector</Text>
                    <View style={styles.collectorInfo}>
                      <View style={styles.collectorAvatar}>
                        <User size={24} color={Colors.white} />
                      </View>
                      <View style={styles.collectorDetails}>
                        <View style={styles.collectorNameRow}>
                          <Text style={styles.collectorName}>Collector</Text>
                          {pickup.collector.verified_badge && (
                            <Badge label="VERIFIED" variant="success" size="small" />
                          )}
                        </View>
                        <View style={styles.collectorRating}>
                          <Text style={styles.collectorRatingText}>
                            ⭐ {pickup.collector.rating.toFixed(1)} • {pickup.collector.total_pickups} pickups
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.collectorActions}>
                      <Button
                        title="Call"
                        variant="outline"
                        size="small"
                        onPress={() => callCollector(pickup)}
                        leftIcon={<Phone size={14} />}
                      />
                      <Button
                        title="Navigate"
                        variant="outline"
                        size="small"
                        onPress={() => navigateToCollector(pickup)}
                        leftIcon={<Navigation size={14} />}
                        style={styles.navigateButton}
                      />
                    </View>
                  </View>
                )}

                <Button
                  title="Navigate to Pickup"
                  variant="primary"
                  size="small"
                  onPress={() => navigateToPickup(pickup)}
                  leftIcon={<Navigation size={14} />}
                  style={styles.navigatePickupButton}
                />

                {pickup.status === 'enroute' && (
                  <View style={styles.etaSection}>
                    <Text style={styles.etaText}>Collector is on the way</Text>
                    <Text style={styles.etaSubtext}>Estimated arrival: 15 mins</Text>
                  </View>
                )}

                <View style={styles.materialsList}>
                  <Text style={styles.materialsTitle}>Materials:</Text>
                  <View style={styles.materials}>
                    {pickup.material_types.map((material: any, index: number) => (
                      <View key={index} style={styles.materialChip}>
                        <Text style={styles.materialText}>
                          {material.type} ({material.estimated_weight}kg)
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              </Card>
            ))
          )}
        </View>

        {/* Completed Pickups (for receipts) */}
        {completedPickups.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Completed</Text>
            {completedPickups.map((pickup) => (
              <Card key={pickup.id} style={styles.completedPickupCard}>
                <View style={styles.completedHeader}>
                  <Badge
                    label={getStatusText(pickup.status)}
                    variant={getStatusColor(pickup.status)}
                  />
                  <Text style={styles.completedReward}>₦{pickup.actual_reward || pickup.estimated_reward}</Text>
                </View>
                <Text style={styles.completedDate}>
                  {pickup.completed_at 
                    ? new Date(pickup.completed_at).toLocaleDateString('en-NG') 
                    : new Date(pickup.created_at).toLocaleDateString('en-NG')}
                </Text>
                <Text style={styles.completedAddress} numberOfLines={1}>
                  {pickup.location.address}
                </Text>
                <View style={styles.completedActions}>
                  <Button
                    title="View Receipt"
                    variant="outline"
                    size="small"
                    onPress={() => showReceiptForPickup(pickup.id)}
                    leftIcon={<ReceiptText size={14} />}
                  />
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <ReceiptViewer
        pickupId={selectedPickupId || ''}
        visible={showReceipt}
        onClose={() => setShowReceipt(false)}
      />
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
    padding: Spacing.xxxl,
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
  },
  pickupCard: {
    marginBottom: Spacing.lg,
  },
  completedPickupCard: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  pickupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  completedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  pickupReward: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.accent,
  },
  completedReward: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.success,
  },
  completedDate: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  completedAddress: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  completedActions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  pickupInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  pickupInfoText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
  },
  locationSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    backgroundColor: '#E8F5F1',
    borderRadius: 8,
    marginVertical: Spacing.md,
  },
  locationText: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  collectorSection: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: 8,
  },
  collectorTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  collectorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  collectorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  collectorDetails: {
    flex: 1,
  },
  collectorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  collectorName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },
  collectorRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  collectorRatingText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  collectorActions: {
    flexDirection: 'row',
  },
  navigateButton: {
    marginLeft: Spacing.sm,
  },
  navigatePickupButton: {
    marginTop: Spacing.md,
  },
  etaSection: {
    padding: Spacing.md,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    marginVertical: Spacing.md,
    alignItems: 'center',
  },
  etaText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  etaSubtext: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  materialsList: {
    marginTop: Spacing.md,
  },
  materialsTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  materials: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  materialChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  materialText: {
    fontSize: FontSize.xs,
    color: Colors.textPrimary,
  },
});
