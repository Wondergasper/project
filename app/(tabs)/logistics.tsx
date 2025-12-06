import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Truck, Package, Calendar, MapPin, User, Plus, Navigation } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Badge } from '@/components/Badge';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/Colors';

export default function RecyclerLogisticsScreen() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('fleet'); // fleet, routes, schedules
  const [deliveryRequests, setDeliveryRequests] = useState([
    {
      id: 'del-001',
      collector: 'John Smith',
      pickupAddress: '123 Main St, Lagos',
      items: ['Plastic', 'Paper'],
      weight: '15kg',
      value: '₦2,500',
      status: 'pending',
      time: '2025-01-15 10:00 AM',
    },
    {
      id: 'del-002',
      collector: 'Mary Johnson',
      pickupAddress: '456 Oak Ave, Abuja',
      items: ['Glass', 'Metal'],
      weight: '20kg',
      value: '₦3,200',
      status: 'enroute',
      time: '2025-01-15 11:30 AM',
    },
  ]);

  const handleRequestAction = (id: string, action: string) => {
    if (action === 'assign') {
      Alert.alert('Assign Driver', 'Select a driver for this pickup', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Assign Driver 1', onPress: () => console.log('Assigned') },
        { text: 'Assign Driver 2', onPress: () => console.log('Assigned') },
      ]);
    } else if (action === 'navigate') {
      Alert.alert('Navigation', 'Opening navigation to pickup location');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'enroute':
        return 'info';
      case 'completed':
        return 'success';
      default:
        return 'neutral';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Logistics</Text>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'fleet' && styles.activeTab]}
          onPress={() => setActiveTab('fleet')}
        >
          <Truck size={20} color={activeTab === 'fleet' ? Colors.white : Colors.textPrimary} />
          <Text style={[styles.tabText, activeTab === 'fleet' && styles.activeTabText]}>Fleet</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'routes' && styles.activeTab]}
          onPress={() => setActiveTab('routes')}
        >
          <Navigation size={20} color={activeTab === 'routes' ? Colors.white : Colors.textPrimary} />
          <Text style={[styles.tabText, activeTab === 'routes' && styles.activeTabText]}>Routes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'schedules' && styles.activeTab]}
          onPress={() => setActiveTab('schedules')}
        >
          <Calendar size={20} color={activeTab === 'schedules' ? Colors.white : Colors.textPrimary} />
          <Text style={[styles.tabText, activeTab === 'schedules' && styles.activeTabText]}>Schedules</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionCard} activeOpacity={0.7}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.primary }]}>
              <Plus size={24} color={Colors.white} />
            </View>
            <Text style={styles.actionText}>New Pickup</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} activeOpacity={0.7}>
            <View style={[styles.actionIcon, { backgroundColor: Colors.success }]}>
              <Navigation size={24} color={Colors.white} />
            </View>
            <Text style={styles.actionText}>Optimize Route</Text>
          </TouchableOpacity>
        </View>

        {/* Delivery Requests */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Delivery Requests</Text>
            <Badge label={`${deliveryRequests.length} pending`} variant="info" size="small" />
          </View>

          {deliveryRequests.map((request) => (
            <Card key={request.id} style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <Text style={styles.requestId}>#{request.id}</Text>
                <Badge 
                  label={request.status.toUpperCase()} 
                  variant={getStatusColor(request.status)} 
                  size="small" 
                />
              </View>

              <View style={styles.requestInfo}>
                <View style={styles.infoRow}>
                  <User size={16} color={Colors.textSecondary} />
                  <Text style={styles.infoText}>{request.collector}</Text>
                </View>

                <View style={styles.infoRow}>
                  <MapPin size={16} color={Colors.textSecondary} />
                  <Text style={styles.infoText}>{request.pickupAddress}</Text>
                </View>

                <View style={styles.materialRow}>
                  {request.items.map((item, index) => (
                    <Badge key={index} label={item} variant="info" size="small" style={styles.materialBadge} />
                  ))}
                </View>

                <View style={styles.detailsRow}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Weight</Text>
                    <Text style={styles.detailValue}>{request.weight}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Value</Text>
                    <Text style={styles.detailValue}>{request.value}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Time</Text>
                    <Text style={styles.detailValue}>{request.time}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.actionButtons}>
                <Button
                  title="Navigate"
                  variant="outline"
                  size="small"
                  onPress={() => handleRequestAction(request.id, 'navigate')}
                />
                {request.status === 'pending' && (
                  <Button
                    title="Assign"
                    variant="primary"
                    size="small"
                    onPress={() => handleRequestAction(request.id, 'assign')}
                  />
                )}
              </View>
            </Card>
          ))}
        </View>

        {/* Fleet Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fleet Status</Text>
          <Card style={styles.fleetCard}>
            <View style={styles.fleetSummary}>
              <View style={styles.fleetStat}>
                <Text style={styles.statNumber}>8</Text>
                <Text style={styles.statLabel}>Total Vehicles</Text>
              </View>
              <View style={styles.fleetStat}>
                <Text style={styles.statNumber}>5</Text>
                <Text style={styles.statLabel}>Active</Text>
              </View>
              <View style={styles.fleetStat}>
                <Text style={styles.statNumber}>2</Text>
                <Text style={styles.statLabel}>In Maintenance</Text>
              </View>
              <View style={styles.fleetStat}>
                <Text style={styles.statNumber}>1</Text>
                <Text style={styles.statLabel}>Available</Text>
              </View>
            </View>
          </Card>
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
  },
  activeTab: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  activeTabText: {
    color: Colors.white,
  },
  scrollContent: {
    padding: Spacing.xl,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  actionCard: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  actionText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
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
  requestCard: {
    marginBottom: Spacing.md,
    padding: Spacing.lg,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  requestId: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  requestInfo: {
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
  materialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: Spacing.sm,
  },
  materialBadge: {
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  detailValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
    marginTop: Spacing.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  fleetCard: {
    padding: Spacing.lg,
  },
  fleetSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  fleetStat: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
});