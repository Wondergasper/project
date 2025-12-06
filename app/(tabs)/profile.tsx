import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { User, Mail, Phone, MapPin, LogOut, Settings, Bell, HelpCircle, Shield, Share2, Star, Award, Briefcase } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Colors, Spacing, FontSize, FontWeight } from '@/constants/Colors';

export default function ProfileScreen() {
  const { profile, signOut } = useAuth();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  const menuItems = [
    { icon: Settings, label: 'Account Settings', onPress: () => {} },
    { icon: Shield, label: 'Privacy & Security', onPress: () => {} },
    { icon: Bell, label: 'Notifications', onPress: () => {} },
    { icon: HelpCircle, label: 'Help & Support', onPress: () => {} },
    { icon: Star, label: 'Rate App', onPress: () => {
      if (profile?.role === 'collector') {
        Linking.openURL('https://play.google.com/store/apps/details?id=your.app.id');
      } else {
        Linking.openURL('https://apps.apple.com/app/your-app/id1234567890');
      }
    }},
    { icon: Share2, label: 'Refer Friends', onPress: () => {
      // In a real app, you would implement sharing
      Alert.alert('Invite Friends', 'Share your referral code with friends!');
    }},
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <User size={48} color={Colors.white} />
            </View>
            <Badge
              label={profile?.role.toUpperCase() || 'USER'}
              variant="info"
              style={styles.roleBadge}
            />
          </View>
          <Text style={styles.name}>{profile?.full_name}</Text>
          <Text style={styles.phone}>{profile?.phone}</Text>
          {profile?.kyc_status && (
            <Badge
              label={`KYC: ${profile.kyc_status.toUpperCase()}`}
              variant={profile.kyc_status === 'verified' ? 'success' : 'warning'}
              style={styles.kycBadge}
            />
          )}
          {profile?.role === 'collector' && profile?.kyc_status === 'verified' && (
            <Badge
              label="VERIFIED COLLECTOR"
              variant="success"
              style={styles.verifiedBadge}
            />
          )}
        </Card>

        <Card>
          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Personal Information</Text>

            {profile?.email && (
              <View style={styles.infoRow}>
                <Mail size={20} color={Colors.textSecondary} />
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Email</Text>
                  <Text style={styles.infoValue}>{profile.email}</Text>
                </View>
              </View>
            )}

            <View style={styles.infoRow}>
              <Phone size={20} color={Colors.textSecondary} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{profile?.phone}</Text>
              </View>
            </View>

            {profile?.address && (
              <View style={styles.infoRow}>
                <MapPin size={20} color={Colors.textSecondary} />
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Address</Text>
                  <Text style={styles.infoValue}>
                    {profile.address.street}, {profile.address.city}
                  </Text>
                  {profile.address.state && (
                    <Text style={styles.infoSubvalue}>
                      {profile.address.state}, {profile.address.country}
                    </Text>
                  )}
                </View>
              </View>
            )}
          </View>
        </Card>

        {profile?.role === 'collector' && (
          <Card>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Collector Information</Text>
              <View style={styles.infoRow}>
                <Briefcase size={20} color={Colors.textSecondary} />
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Service Area</Text>
                  <Text style={styles.infoValue}>
                    {profile?.address.city}, {profile?.address.state}
                  </Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <Star size={20} color={Colors.textSecondary} />
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Rating</Text>
                  <Text style={styles.infoValue}>
                    {profile?.rating ? profile.rating.toFixed(1) : 'No ratings yet'} ({profile?.total_pickups || 0} pickups)
                  </Text>
                </View>
              </View>
            </View>
          </Card>
        )}

        <Card>
          <View style={styles.menuSection}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.menuItem}
                onPress={item.onPress}
                activeOpacity={0.7}
              >
                <View style={styles.menuItemLeft}>
                  <item.icon size={20} color={Colors.textPrimary} />
                  <Text style={styles.menuItemText}>{item.label}</Text>
                </View>
                <Text style={styles.menuItemArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Button
          title="Sign Out"
          onPress={handleSignOut}
          variant="destructive"
          fullWidth
        />

        <View style={styles.footer}>
          <Text style={styles.version}>Version 1.0.0</Text>
          <Text style={styles.copyright}>© 2025 RecycleLink Africa</Text>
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
  profileCard: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  verifiedBadge: {
    marginTop: Spacing.sm,
  },
  name: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  phone: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  kycBadge: {
    marginTop: Spacing.sm,
  },
  infoSection: {
    marginBottom: Spacing.sm,
  },
  section: {
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  infoText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  infoLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  infoValue: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  infoSubvalue: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  menuSection: {},
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    marginLeft: Spacing.md,
  },
  menuItemArrow: {
    fontSize: 24,
    color: Colors.textSecondary,
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  version: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  copyright: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
});
