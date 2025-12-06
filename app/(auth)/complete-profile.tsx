import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { User, Mail, MapPin } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/Colors';
import { UserRole } from '@/types/database';

const roles = [
  { id: 'household', label: 'Household User', description: 'Schedule recycling pickups' },
  { id: 'collector', label: 'Collector', description: 'Accept and complete pickups' },
  { id: 'recycler', label: 'Recycler', description: 'Manage recycling operations' },
];

export default function CompleteProfileScreen() {
  const router = useRouter();
  const { user, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('household');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    state: '',
  });

  const handleSubmit = async () => {
    if (!formData.fullName || !formData.address || !formData.city) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('profiles').insert({
        id: user!.id,
        role: selectedRole,
        full_name: formData.fullName,
        email: formData.email || user?.email,
        phone: user?.phone || '',
        address: {
          street: formData.address,
          city: formData.city,
          state: formData.state,
          country: 'Nigeria',
        },
        kyc_status: 'pending',
        is_active: true,
      });

      if (error) throw error;

      await refreshProfile();
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Complete Your Profile</Text>
            <Text style={styles.subtitle}>Tell us a bit about yourself</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.sectionTitle}>I am a</Text>
            <View style={styles.rolesContainer}>
              {roles.map((role) => (
                <TouchableOpacity
                  key={role.id}
                  style={[
                    styles.roleCard,
                    selectedRole === role.id && styles.roleCardSelected,
                  ]}
                  onPress={() => setSelectedRole(role.id as UserRole)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.roleLabel,
                      selectedRole === role.id && styles.roleLabelSelected,
                    ]}
                  >
                    {role.label}
                  </Text>
                  <Text
                    style={[
                      styles.roleDescription,
                      selectedRole === role.id && styles.roleDescriptionSelected,
                    ]}
                  >
                    {role.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Input
              label="Full Name *"
              placeholder="John Doe"
              value={formData.fullName}
              onChangeText={(text) => setFormData({ ...formData, fullName: text })}
              leftIcon={<User size={20} color={Colors.textSecondary} />}
              autoCapitalize="words"
            />

            <Input
              label="Email (Optional)"
              placeholder="john@example.com"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              leftIcon={<Mail size={20} color={Colors.textSecondary} />}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Input
              label="Street Address *"
              placeholder="123 Main Street"
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
              leftIcon={<MapPin size={20} color={Colors.textSecondary} />}
            />

            <View style={styles.row}>
              <Input
                label="City *"
                placeholder="Lagos"
                value={formData.city}
                onChangeText={(text) => setFormData({ ...formData, city: text })}
                containerStyle={styles.halfWidth}
              />
              <Input
                label="State"
                placeholder="Lagos State"
                value={formData.state}
                onChangeText={(text) => setFormData({ ...formData, state: text })}
                containerStyle={styles.halfWidth}
              />
            </View>

            <Button
              title="Complete Setup"
              onPress={handleSubmit}
              loading={loading}
              fullWidth
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: Spacing.xl,
    paddingTop: Spacing.xxxl,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  form: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  rolesContainer: {
    marginBottom: Spacing.xl,
  },
  roleCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    marginBottom: Spacing.md,
  },
  roleCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#E8F5F1',
  },
  roleLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  roleLabelSelected: {
    color: Colors.primary,
  },
  roleDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  roleDescriptionSelected: {
    color: Colors.primaryDark,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    flex: 1,
    marginRight: Spacing.md,
  },
});
