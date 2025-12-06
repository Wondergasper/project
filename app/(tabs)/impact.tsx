import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Leaf, TrendingUp, Calendar, Award, Users, Recycle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/Colors';
import { Pickup } from '@/types/database';

export default function ImpactScreen() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalPickups: 0,
    totalWeight: 0,
    co2Saved: 0,
    totalEarned: 0,
    communityImpact: 0,
  });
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
        .select('*')
        .eq('user_id', profile!.id)
        .gte('status', 'completed');

      if (error) throw error;

      if (data) {
        const totalPickups = data.length;
        const totalWeight = data.reduce((sum, pickup) => {
          return sum + (pickup.material_types?.reduce((acc, material) => 
            acc + (material.estimated_weight || material.actual_weight || 0), 0) || 0);
        }, 0);
        const co2Saved = totalWeight * 0.7; // Approximate CO2 saved per kg of recycling
        const totalEarned = data.reduce((sum, pickup) => sum + (pickup.actual_reward || pickup.estimated_reward || 0), 0);

        setStats({
          totalPickups,
          totalWeight: parseFloat(totalWeight.toFixed(2)),
          co2Saved: parseFloat(co2Saved.toFixed(2)),
          totalEarned,
          communityImpact: Math.floor(totalPickups * 0.3), // Approximate number of others inspired
        });
      }
    } catch (error) {
      console.error('Error fetching impact data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Sample monthly progress data
  const monthlyProgress = [
    { month: 'Jan', pickups: 2, weight: 8 },
    { month: 'Feb', pickups: 4, weight: 15 },
    { month: 'Mar', pickups: 3, weight: 10 },
    { month: 'Apr', pickups: 6, weight: 22 },
    { month: 'May', pickups: 8, weight: 30 },
    { month: 'Jun', pickups: 10, weight: 38 },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Impact</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
      >
        {/* Impact Stats */}
        <Card style={styles.statsCard} elevated>
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#D1FAE5' }]}>
                <Recycle size={24} color="#065F46" />
              </View>
              <Text style={styles.statValue}>{stats.totalPickups}</Text>
              <Text style={styles.statLabel}>Pickups</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#DBEAFE' }]}>
                <Award size={24} color="#1E40AF" />
              </View>
              <Text style={styles.statValue}>{stats.totalWeight} kg</Text>
              <Text style={styles.statLabel}>Materials</Text>
            </View>
          </View>
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#FEF3C7' }]}>
                <Leaf size={24} color="#92400E" />
              </View>
              <Text style={styles.statValue}>{stats.co2Saved} kg</Text>
              <Text style={styles.statLabel}>CO₂ Saved</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#FEF2F2' }]}>
                <Users size={24} color="#B91C1C" />
              </View>
              <Text style={styles.statValue}>₦{stats.totalEarned.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Earned</Text>
            </View>
          </View>
        </Card>

        {/* Progress Chart */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Monthly Progress</Text>
          <View style={styles.chartContainer}>
            {monthlyProgress.map((item, index) => (
              <View key={index} style={styles.chartBarContainer}>
                <View style={styles.barValueContainer}>
                  <Text style={styles.barValue}>{item.weight}kg</Text>
                </View>
                <View 
                  style={[
                    styles.chartBar,
                    { 
                      height: `${(item.weight / Math.max(...monthlyProgress.map(d => d.weight))) * 60}%`,
                      backgroundColor: index === monthlyProgress.length - 1 ? Colors.primary : '#D1D5DB'
                    }
                  ]}
                />
                <Text style={styles.barLabel}>{item.month}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Impact Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Environmental Impact</Text>
          <Card style={styles.impactCard}>
            <View style={styles.impactRow}>
              <View style={styles.impactItem}>
                <Text style={styles.impactLabel}>Trees Saved</Text>
                <Text style={styles.impactValue}>{(stats.totalWeight * 0.004).toFixed(1)}</Text>
                <Text style={styles.impactSubtext}>approx. trees</Text>
              </View>
              <View style={styles.impactItem}>
                <Text style={styles.impactLabel}>Energy Saved</Text>
                <Text style={styles.impactValue}>{(stats.totalWeight * 0.7).toFixed(1)}</Text>
                <Text style={styles.impactSubtext}>kWh</Text>
              </View>
              <View style={styles.impactItem}>
                <Text style={styles.impactLabel}>Water Saved</Text>
                <Text style={styles.impactValue}>{(stats.totalWeight * 0.5).toFixed(1)}</Text>
                <Text style={styles.impactSubtext}>L saved</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Community Impact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Community Impact</Text>
          <Card style={styles.communityCard}>
            <View style={styles.communityContent}>
              <View style={styles.communityIcon}>
                <Users size={32} color={Colors.primary} />
              </View>
              <Text style={styles.communityTitle}>You've inspired others!</Text>
              <Text style={styles.communityText}>
                Your recycling efforts have motivated {stats.communityImpact} people in your community to start recycling.
              </Text>
              <TouchableOpacity style={styles.shareButton}>
                <Text style={styles.shareButtonText}>Share Your Impact</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </View>

        {/* Certificates/Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.achievementsContainer}>
            <Card style={[styles.achievementCard, { borderColor: '#93C5FD' }]}>
              <Award size={24} color="#3B82F6" />
              <Text style={styles.achievementTitle}>First Pickup</Text>
              <Text style={styles.achievementDate}>Completed</Text>
            </Card>
            <Card style={[styles.achievementCard, { borderColor: '#FCD34D' }]}>
              <Award size={24} color="#F59E0B" />
              <Text style={styles.achievementTitle}>10 Pickups</Text>
              <Text style={styles.achievementDate}>In progress</Text>
            </Card>
            <Card style={[styles.achievementCard, { borderColor: '#6EE7B7' }]}>
              <Award size={24} color="#10B981" />
              <Text style={styles.achievementTitle}>Eco Warrior</Text>
              <Text style={styles.achievementDate}>In progress</Text>
            </Card>
          </View>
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
  statsCard: {
    marginBottom: Spacing.xl,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
    padding: Spacing.lg,
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  chartCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  chartTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
  },
  chartBarContainer: {
    alignItems: 'center',
    flex: 1,
  },
  barValueContainer: {
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  barValue: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  chartBar: {
    width: 20,
    borderRadius: 2,
    marginBottom: Spacing.sm,
  },
  barLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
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
  impactCard: {
    padding: Spacing.lg,
  },
  impactRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  impactItem: {
    alignItems: 'center',
  },
  impactLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  impactValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  impactSubtext: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  communityCard: {
    padding: Spacing.lg,
  },
  communityContent: {
    alignItems: 'center',
  },
  communityIcon: {
    marginBottom: Spacing.md,
  },
  communityTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  communityText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  shareButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  shareButtonText: {
    color: Colors.white,
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
  },
  achievementsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  achievementCard: {
    width: '30%',
    alignItems: 'center',
    padding: Spacing.md,
    borderWidth: 2,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  achievementTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  achievementDate: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});