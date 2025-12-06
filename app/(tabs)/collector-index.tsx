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
import { Calendar, MapPin, Phone, Package, CheckCircle, XCircle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';
import { Colors, Spacing, FontSize, FontWeight } from '@/constants/Colors';
import { Pickup } from '@/types/database';

export default function CollectorJobsScreen() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Get jobs assigned to this collector or nearby pending jobs
      const { data, error } = await supabase
        .from('pickups')
        .select(`
          *,
          user:profiles(full_name, phone, address)
        `)
        .or(`collector_id.eq.${profile?.id},status.eq.pending`)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      Alert.alert('Error', 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const acceptJob = async (pickupId: string) => {
    try {
      const { error } = await supabase
        .from('pickups')
        .update({ 
          collector_id: profile?.id,
          status: 'accepted',
          accepted_at: new Date().toISOString()
        })
        .eq('id', pickupId);

      if (error) throw error;

      Alert.alert('Success', 'Job accepted successfully');
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to accept job');
    }
  };

  const markAsEnroute = async (pickupId: string) => {
    try {
      const { error } = await supabase
        .from('pickups')
        .update({ status: 'enroute' })
        .eq('id', pickupId);

      if (error) throw error;

      Alert.alert('Success', 'Marked as en route');
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update status');
    }
  };

  const markAsCompleted = async (pickupId: string) => {
    try {
      const { error } = await supabase
        .from('pickups')
        .update({ 
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', pickupId);

      if (error) throw error;

      Alert.alert('Success', 'Job completed successfully');
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to complete job');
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
      case 'accepted':
        return 'info';
      case 'cancelled':
        return 'error';
      default:
        return 'neutral';
    }
  };

  const canAccept = (job: any) => job.status === 'pending' && !job.collector_id;
  const canMarkEnroute = (job: any) => job.status === 'accepted' && job.collector_id === profile?.id;
  const canComplete = (job: any) => job.status === 'enroute' && job.collector_id === profile?.id;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Available Jobs</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Jobs</Text>
          
          {jobs.length === 0 ? (
            <Card>
              <View style={styles.emptyState}>
                <Calendar size={48} color={Colors.textTertiary} />
                <Text style={styles.emptyStateText}>No jobs available</Text>
              </View>
            </Card>
          ) : (
            jobs.map((job) => (
              <Card key={job.id} style={styles.jobCard}>
                <View style={styles.jobHeader}>
                  <Badge
                    label={job.status.toUpperCase()}
                    variant={getStatusColor(job.status)}
                    size="small"
                  />
                  <Text style={styles.jobReward}>₦{job.estimated_reward?.toLocaleString() || '0'}</Text>
                </View>
                
                <View style={styles.jobInfo}>
                  <View style={styles.infoRow}>
                    <Calendar size={16} color={Colors.textSecondary} />
                    <Text style={styles.infoText}>
                      {new Date(job.scheduled_at).toLocaleDateString('en-NG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                  
                  <View style={styles.infoRow}>
                    <MapPin size={16} color={Colors.textSecondary} />
                    <Text style={styles.infoText} numberOfLines={1}>
                      {job.location?.address || 'Address not specified'}
                    </Text>
                  </View>
                  
                  <View style={styles.materialTypes}>
                    {job.material_types?.map((material: any, index: number) => (
                      <Badge
                        key={index}
                        label={`${material.type} (${material.estimated_weight || 0}kg)`}
                        variant="info"
                        size="small"
                        style={styles.materialBadge}
                      />
                    ))}
                  </View>
                </View>
                
                <View style={styles.jobUser}>
                  <Text style={styles.userName}>{job.user?.full_name}</Text>
                  <Text style={styles.userPhone}>{job.user?.phone}</Text>
                </View>
                
                {canAccept(job) && (
                  <View style={styles.actionRow}>
                    <Button
                      title="Accept"
                      onPress={() => acceptJob(job.id)}
                      variant="primary"
                      size="small"
                      style={styles.acceptButton}
                    />
                    <Button
                      title="Decline"
                      onPress={() => Alert.alert('Declined', 'Job declined')}
                      variant="outline"
                      size="small"
                    />
                  </View>
                )}
                
                {canMarkEnroute(job) && (
                  <Button
                    title="Mark En Route"
                    onPress={() => markAsEnroute(job.id)}
                    variant="primary"
                    size="small"
                  />
                )}
                
                {canComplete(job) && (
                  <Button
                    title="Mark Completed"
                    onPress={() => markAsCompleted(job.id)}
                    variant="success"
                    size="small"
                  />
                )}
              </Card>
            ))
          )}
        </View>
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
  jobCard: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  jobReward: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.accent,
  },
  jobInfo: {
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
  jobUser: {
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
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  acceptButton: {
    flex: 0.45,
  },
});