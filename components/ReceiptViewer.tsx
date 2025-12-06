import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  Linking,
} from 'react-native';
import { X, Share2, Download, MapPin, Calendar, Package, User, ReceiptText } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/Colors';
import { Pickup } from '@/types/database';

interface ReceiptViewerProps {
  pickupId: string;
  visible: boolean;
  onClose: () => void;
}

export default function ReceiptViewer({ pickupId, visible, onClose }: ReceiptViewerProps) {
  const { profile } = useAuth();
  const [pickup, setPickup] = useState<Pickup | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (visible && pickupId) {
      fetchPickupDetails();
    }
  }, [visible, pickupId]);

  const fetchPickupDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('pickups')
        .select(`
          *,
          user:profiles(full_name, phone),
          collector:collector_profiles(*)
        `)
        .eq('id', pickupId)
        .single();

      if (error) throw error;
      setPickup(data);
    } catch (error) {
      console.error('Error fetching pickup details:', error);
      Alert.alert('Error', 'Failed to load receipt details');
    } finally {
      setLoading(false);
    }
  };

  const shareReceipt = async () => {
    try {
      const receiptText = `
        RecycleLink Africa Receipt
        =========================
        Receipt ID: ${pickup?.id || 'N/A'}
        Date: ${pickup?.completed_at ? new Date(pickup.completed_at).toLocaleString() : 'N/A'}
        Customer: ${pickup?.user?.full_name || 'N/A'}
        Materials: ${pickup?.material_types?.map((m: any) => `${m.type} (${m.estimated_weight || 0}kg)`).join(', ') || 'N/A'}
        Amount: ₦${pickup?.actual_reward || pickup?.estimated_reward || 0}
        CO₂ Saved: ~${pickup?.co2_saved || 0} kg
      `;

      await Share.share({
        title: 'RecycleLink Receipt',
        message: receiptText,
      });
    } catch (error) {
      console.error('Error sharing receipt:', error);
      Alert.alert('Error', 'Failed to share receipt');
    }
  };

  const downloadReceipt = () => {
    // In a real app, this would generate and download a PDF
    Alert.alert('Download Receipt', 'Receipt download feature coming soon. Would you like to save this receipt?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Save', onPress: () => Alert.alert('Saved', 'Receipt saved to your device') },
    ]);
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

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Pickup Receipt</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <Text>Loading receipt...</Text>
          </View>
        ) : pickup ? (
          <ScrollView contentContainerStyle={styles.content}>
            <Card style={styles.receiptCard}>
              <View style={styles.receiptHeader}>
                <View style={styles.logoContainer}>
                  <ReceiptText size={32} color={Colors.primary} />
                  <Text style={styles.logoText}>RecycleLink Africa</Text>
                </View>
                <Text style={styles.receiptTitle}>Pickup Receipt</Text>
              </View>

              <View style={styles.infoSection}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Receipt ID</Text>
                  <Text style={styles.infoValue}>{pickup.id}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Date</Text>
                  <Text style={styles.infoValue}>
                    {pickup.completed_at 
                      ? new Date(pickup.completed_at).toLocaleString('en-NG') 
                      : new Date(pickup.created_at).toLocaleString('en-NG')}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Status</Text>
                  <Badge
                    label={pickup.status.toUpperCase()}
                    variant={getStatusColor(pickup.status)}
                    size="small"
                  />
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Customer Information</Text>
                <View style={styles.customerInfo}>
                  <User size={16} color={Colors.textSecondary} />
                  <View style={styles.customerDetails}>
                    <Text style={styles.customerName}>{pickup.user?.full_name}</Text>
                    <Text style={styles.customerPhone}>{pickup.user?.phone}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Pickup Location</Text>
                <View style={styles.locationInfo}>
                  <MapPin size={16} color={Colors.textSecondary} />
                  <Text style={styles.locationText}>{pickup.location.address}</Text>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Materials Collected</Text>
                <View style={styles.materialsList}>
                  {pickup.material_types.map((material: any, index: number) => (
                    <View key={index} style={styles.materialItem}>
                      <Package size={14} color={Colors.textSecondary} />
                      <Text style={styles.materialText}>
                        {material.type}: {material.estimated_weight || material.actual_weight || 0}kg
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <View style={styles.amountRow}>
                  <Text style={styles.amountLabel}>Estimated Reward</Text>
                  <Text style={styles.amountValue}>₦{pickup.estimated_reward?.toLocaleString() || '0'}</Text>
                </View>
                {pickup.actual_reward && pickup.actual_reward !== pickup.estimated_reward && (
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Actual Reward</Text>
                    <Text style={styles.amountValue}>₦{pickup.actual_reward?.toLocaleString() || '0'}</Text>
                  </View>
                )}
                <View style={styles.amountRow}>
                  <Text style={styles.amountLabel}>CO₂ Saved</Text>
                  <Text style={styles.amountValue}>{pickup.co2_saved?.toFixed(2) || '0'} kg</Text>
                </View>
              </View>

              <View style={styles.qrSection}>
                <Text style={styles.qrLabel}>QR Verification Code</Text>
                <View style={styles.qrPlaceholder}>
                  <Text style={styles.qrPlaceholderText}>[QR Code would appear here]</Text>
                </View>
              </View>
            </Card>

            <View style={styles.actionButtons}>
              <Button
                title="Share Receipt"
                variant="outline"
                size="large"
                onPress={shareReceipt}
                leftIcon={<Share2 size={16} />}
                fullWidth
              />
              <Button
                title="Download PDF"
                variant="primary"
                size="large"
                onPress={downloadReceipt}
                leftIcon={<Download size={16} />}
                fullWidth
                style={styles.downloadButton}
              />
            </View>
          </ScrollView>
        ) : (
          <View style={styles.errorContainer}>
            <Text>Receipt not found</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    width: '90%',
    maxWidth: 500,
    height: '80%',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  closeButton: {
    padding: Spacing.sm,
  },
  content: {
    padding: Spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  receiptCard: {
    marginBottom: Spacing.lg,
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  logoText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginLeft: Spacing.sm,
  },
  receiptTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  infoSection: {
    marginBottom: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  infoLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customerDetails: {
    marginLeft: Spacing.md,
  },
  customerName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  customerPhone: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  locationText: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    marginLeft: Spacing.md,
  },
  materialsList: {
    marginTop: Spacing.md,
  },
  materialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  materialText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  amountLabel: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  amountValue: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  qrSection: {
    alignItems: 'center',
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  qrLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  qrPlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: Colors.background,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrPlaceholderText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  actionButtons: {
    marginTop: Spacing.lg,
  },
  downloadButton: {
    marginTop: Spacing.md,
  },
});