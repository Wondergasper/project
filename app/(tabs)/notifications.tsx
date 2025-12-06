import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
} from 'react-native';
import { Bell, X, Check, Clock, Wallet as WalletIcon, Package } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/Colors';
import { Notification } from '@/types/database';

interface NotificationWithIcon extends Notification {
  icon: React.ReactNode;
}

export default function NotificationCenterScreen() {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState<NotificationWithIcon[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'transactions' | 'pickups' | 'offers'>('all');

  useEffect(() => {
    if (profile) {
      fetchNotifications();
    }
  }, [profile, filter]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile!.id)
        .order('created_at', { ascending: false });

      // Apply filter
      if (filter === 'unread') {
        query = query.eq('read', false);
      } else if (filter === 'transactions') {
        query = query.eq('type', 'wallet_credit');
      } else if (filter === 'pickups') {
        query = query.in('type', ['pickup_update']);
      } else if (filter === 'offers') {
        query = query.in('type', ['promo', 'safety']);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Add icons based on notification type
      const notificationsWithIcons = (data || []).map(notification => {
        let icon;
        switch (notification.type) {
          case 'pickup_update':
            icon = <Package size={20} color={Colors.primary} />;
            break;
          case 'wallet_credit':
            icon = <WalletIcon size={20} color={Colors.success} />;
            break;
          case 'promo':
            icon = <Bell size={20} color={Colors.accent} />;
            break;
          default:
            icon = <Bell size={20} color={Colors.textSecondary} />;
        }

        return {
          ...notification,
          icon,
        };
      });

      setNotifications(notificationsWithIcons);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id);

      if (error) throw error;

      // Update local state
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === id ? { ...notif, read: true } : notif
        )
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', profile!.id)
        .eq('read', false);

      if (error) throw error;

      setNotifications(prev => 
        prev.map(notif => ({ ...notif, read: true }))
      );
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const getNotificationIcon = (notification: NotificationWithIcon) => {
    if (!notification.read) {
      return (
        <View style={styles.unreadIndicator}>
          <View style={styles.unreadDot} />
        </View>
      );
    }
    return null;
  };

  const renderNotification = ({ item }: { item: NotificationWithIcon }) => (
    <Card style={styles.notificationCard}>
      <View style={styles.notificationHeader}>
        <View style={styles.notificationIconContainer}>
          {item.icon}
          {getNotificationIcon(item)}
        </View>
        <View style={styles.notificationContent}>
          <Text style={[styles.notificationTitle, !item.read && styles.notificationUnread]}>
            {item.title}
          </Text>
          <Text style={styles.notificationMessage}>{item.message}</Text>
          <Text style={styles.notificationTime}>
            {new Date(item.created_at).toLocaleDateString('en-NG', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
        <View style={styles.notificationActions}>
          {!item.read && (
            <TouchableOpacity onPress={() => markAsRead(item.id)}>
              <Check size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Card>
  );

  const filterOptions = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
    { id: 'transactions', label: 'Transactions' },
    { id: 'pickups', label: 'Pickups' },
    { id: 'offers', label: 'Offers' },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllAsRead}>
            <Text style={styles.markAllRead}>Mark all as read</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {filterOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.filterButton,
                filter === option.id && styles.filterButtonActive
              ]}
              onPress={() => setFilter(option.id as any)}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === option.id && styles.filterTextActive
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.notificationsList}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchNotifications} />}
        showsVerticalScrollIndicator={false}
      />

      {notifications.length === 0 && (
        <View style={styles.emptyState}>
          <Bell size={48} color={Colors.textTertiary} />
          <Text style={styles.emptyStateText}>
            {filter === 'unread' 
              ? 'No unread notifications' 
              : 'No notifications yet'}
          </Text>
          <Text style={styles.emptyStateSubtext}>
            You'll see important updates here
          </Text>
        </View>
      )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  markAllRead: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  filterContainer: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  filterContent: {
    paddingRight: Spacing.lg,
  },
  filterButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background,
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
  },
  filterText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  filterTextActive: {
    color: Colors.white,
  },
  notificationsList: {
    padding: Spacing.xl,
  },
  notificationCard: {
    marginBottom: Spacing.md,
  },
  notificationHeader: {
    flexDirection: 'row',
  },
  notificationIconContainer: {
    marginRight: Spacing.md,
    justifyContent: 'flex-start',
  },
  unreadIndicator: {
    position: 'absolute',
    top: -2,
    right: -2,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  notificationUnread: {
    color: Colors.textPrimary,
  },
  notificationMessage: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  notificationTime: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  notificationActions: {
    justifyContent: 'flex-start',
    paddingTop: 2,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxxl,
  },
  emptyStateText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  emptyStateSubtext: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});