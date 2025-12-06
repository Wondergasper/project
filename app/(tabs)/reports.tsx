import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { BarChart3, TrendingUp, Package, Calendar, Wallet } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Colors, Spacing, FontSize, FontWeight } from '@/constants/Colors';
import { Pickup } from '@/types/database';

const { width } = Dimensions.get('window');

export default function RecyclerReportsScreen() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalProcessed: 0,
    totalValue: 0,
    thisMonthProcessed: 0,
    thisMonthValue: 0,
  });
  const [pickups, setPickups] = useState<Pickup[]>([]);

  useEffect(() => {
    if (profile) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    try {
      // Get all completed pickups for this recycler
      const { data, error } = await supabase
        .from('pickups')
        .select('*')
        .gte('completed_at', new Date(new Date().setMonth(new Date().getMonth() - 12)).toISOString()) // Last 12 months
        .order('completed_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const processed = data.length;
        const totalValue = data.reduce((sum, pickup) => sum + (pickup.actual_reward || pickup.estimated_reward || 0), 0);
        
        // Get this month's data
        const thisMonth = new Date();
        const thisMonthData = data.filter(pickup => {
          const pickupDate = new Date(pickup.completed_at || pickup.created_at);
          return pickupDate.getMonth() === thisMonth.getMonth() && 
                 pickupDate.getFullYear() === thisMonth.getFullYear();
        });
        
        const thisMonthProcessed = thisMonthData.length;
        const thisMonthValue = thisMonthData.reduce((sum, pickup) => sum + (pickup.actual_reward || pickup.estimated_reward || 0), 0);

        setStats({
          totalProcessed: processed,
          totalValue,
          thisMonthProcessed,
          thisMonthValue,
        });
        
        setPickups(data.slice(0, 10)); // Show last 10 pickups
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  // Mock chart data for the last 6 months
  const monthlyData = [
    { month: 'Jan', value: 1200 },
    { month: 'Feb', value: 1800 },
    { month: 'Mar', value: 1500 },
    { month: 'Apr', value: 2200 },
    { month: 'May', value: 1900 },
    { month: 'Jun', value: 2500 },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reports</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Stats Summary */}
        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Package size={24} color={Colors.primary} />
            <Text style={styles.statValue}>{stats.totalProcessed}</Text>
            <Text style={styles.statLabel}>Total Processed</Text>
          </Card>
          
          <Card style={styles.statCard}>
            <Wallet size={24} color={Colors.success} />
            <Text style={styles.statValue}>₦{stats.totalValue.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Total Value</Text>
          </Card>
          
          <Card style={styles.statCard}>
            <TrendingUp size={24} color={Colors.accent} />
            <Text style={styles.statValue}>{stats.thisMonthProcessed}</Text>
            <Text style={styles.statLabel}>This Month</Text>
          </Card>
          
          <Card style={styles.statCard}>
            <BarChart3 size={24} color={Colors.info} />
            <Text style={styles.statValue}>₦{stats.thisMonthValue.toLocaleString()}</Text>
            <Text style={styles.statLabel}>This Month Value</Text>
          </Card>
        </View>

        {/* Chart Visualization */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Monthly Processing</Text>
          <View style={styles.chartContainer}>
            {monthlyData.map((item, index) => (
              <View key={index} style={styles.chartBarContainer}>
                <Text style={styles.barValue}>₦{item.value}</Text>
                <View 
                  style={[
                    styles.chartBar,
                    { height: `${(item.value / Math.max(...monthlyData.map(d => d.value))) * 60}%` }
                  ]}
                />
                <Text style={styles.barLabel}>{item.month}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Batches</Text>
          {pickups.map((pickup) => (
            <Card key={pickup.id} style={styles.activityCard}>
              <View style={styles.activityContent}>
                <View style={styles.activityLeft}>
                  <Text style={styles.activityTitle}>
                    Batch from {pickup.location?.address?.split(',')[0] || 'Unknown'}
                  </Text>
                  <Text style={styles.activityDate}>
                    {new Date(pickup.completed_at || pickup.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.activityRight}>
                  <Text style={styles.activityValue}>
                    ₦{(pickup.actual_reward || pickup.estimated_reward || 0).toLocaleString()}
                  </Text>
                </View>
              </View>
            </Card>
          ))}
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  statCard: {
    width: (width - Spacing.xl * 2 - Spacing.md) / 2,
    alignItems: 'center',
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  statValue: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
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
  chartBar: {
    width: 20,
    backgroundColor: Colors.primary,
    borderRadius: 2,
    marginBottom: Spacing.sm,
  },
  barValue: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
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
  activityCard: {
    marginBottom: Spacing.md,
  },
  activityContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activityLeft: {
    flex: 1,
  },
  activityTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  activityDate: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  activityRight: {
    alignItems: 'flex-end',
  },
  activityValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.success,
  },
});