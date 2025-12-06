import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Camera, MapPin, Clock, Package, Info } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/Colors';

const materialTypes = [
  { id: 'plastic', label: 'Plastic', reward: 50, description: 'Bottles, containers, bags' },
  { id: 'paper', label: 'Paper', reward: 30, description: 'Newspapers, cardboard, magazines' },
  { id: 'glass', label: 'Glass', reward: 40, description: 'Bottles, jars, containers' },
  { id: 'metal', label: 'Metal', reward: 60, description: 'Cans, aluminum, steel' },
  { id: 'electronics', label: 'Electronics', reward: 100, description: 'Phones, batteries, small devices' },
  { id: 'organic', label: 'Organic', reward: 20, description: 'Food waste, garden waste' },
];

export default function ScheduleScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [estimatedWeight, setEstimatedWeight] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const toggleMaterial = (materialId: string) => {
    if (selectedMaterials.includes(materialId)) {
      setSelectedMaterials(selectedMaterials.filter((id) => id !== materialId));
    } else {
      setSelectedMaterials([...selectedMaterials, materialId]);
    }
  };

  const calculateEstimatedReward = () => {
    const weight = parseFloat(estimatedWeight) || 0;
    const baseReward = selectedMaterials.reduce((total, materialId) => {
      const material = materialTypes.find((m) => m.id === materialId);
      return total + (material?.reward || 0);
    }, 0);
    return Math.round(baseReward * (weight / 10));
  };

  const pickImage = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Not Available', 'Camera is not available on web');
      return;
    }

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera permission is required to take photos');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotos([...photos, result.assets[0].uri]);
    }
  };

  const validateInputs = () => {
    if (selectedMaterials.length === 0) {
      Alert.alert('Materials Required', 'Please select at least one material type');
      return false;
    }

    if (!estimatedWeight || parseFloat(estimatedWeight) <= 0) {
      Alert.alert('Weight Required', 'Please enter a valid weight greater than 0');
      return false;
    }

    if (scheduledDate && scheduledTime) {
      const scheduleDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
      const now = new Date();
      if (scheduleDateTime < now) {
        Alert.alert('Invalid Time', 'Scheduled time cannot be in the past');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateInputs()) return;

    setLoading(true);
    try {
      const materialItems = selectedMaterials.map((materialId) => ({
        type: materialId,
        estimated_weight: parseFloat(estimatedWeight) / selectedMaterials.length,
      }));

      let scheduledAt = new Date();
      if (scheduledDate && scheduledTime) {
        scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`);
      }

      const { data, error } = await supabase.from('pickups').insert({
        user_id: profile!.id,
        material_types: materialItems,
        location: {
          address: profile!.address.street || '',
          coordinates: profile!.address.coordinates || { lat: 0, lng: 0 },
          instructions: notes,
        },
        scheduled_at: scheduledAt.toISOString(),
        estimated_reward: calculateEstimatedReward(),
        photos: photos,
        status: 'pending',
      }).select().single();

      if (error) throw error;

      Alert.alert(
        'Success',
        'Pickup scheduled successfully! Nearby collectors will be notified.',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(tabs)'),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to schedule pickup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Schedule Pickup</Text>
        </View>

        <Card>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Material Types</Text>
            <Text style={styles.sectionSubtitle}>Select what you want to recycle</Text>
            <View style={styles.materialsGrid}>
              {materialTypes.map((material) => (
                <TouchableOpacity
                  key={material.id}
                  style={[
                    styles.materialChip,
                    selectedMaterials.includes(material.id) && styles.materialChipSelected,
                  ]}
                  onPress={() => toggleMaterial(material.id)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.materialLabel,
                      selectedMaterials.includes(material.id) && styles.materialLabelSelected,
                    ]}
                  >
                    {material.label}
                  </Text>
                  <Text style={[
                      styles.materialDescription,
                      selectedMaterials.includes(material.id) && styles.materialDescriptionSelected,
                    ]}>
                    {material.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Card>

        <Card>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Estimated Weight (kg)</Text>
            <Text style={styles.sectionSubtitle}>Enter the approximate weight of materials</Text>
            <Input
              placeholder="Enter weight in kg"
              value={estimatedWeight}
              onChangeText={setEstimatedWeight}
              keyboardType="numeric"
              leftIcon={<Package size={20} color={Colors.textSecondary} />}
            />
          </View>
        </Card>

        <Card>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Schedule (Optional)</Text>
            <Text style={styles.sectionSubtitle}>Leave empty for ASAP pickup</Text>
            <View style={styles.row}>
              <Input
                placeholder="Date (YYYY-MM-DD)"
                value={scheduledDate}
                onChangeText={setScheduledDate}
                leftIcon={<Clock size={20} color={Colors.textSecondary} />}
                containerStyle={styles.halfWidth}
                keyboardType="numeric"
              />
              <Input
                placeholder="Time (HH:MM)"
                value={scheduledTime}
                onChangeText={setScheduledTime}
                leftIcon={<Clock size={20} color={Colors.textSecondary} />}
                containerStyle={styles.halfWidth}
                keyboardType="numeric"
              />
            </View>
          </View>
        </Card>

        <Card>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location & Instructions</Text>
            <View style={styles.locationCard}>
              <MapPin size={20} color={Colors.primary} />
              <View style={styles.locationText}>
                <Text style={styles.locationAddress}>
                  {profile?.address.street}, {profile?.address.city}
                </Text>
                <Text style={styles.locationCity}>
                  {profile?.address.state}, {profile?.address.country}
                </Text>
              </View>
            </View>
            <Input
              placeholder="Additional instructions (optional)"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              style={{ height: 80 }}
            />
          </View>
        </Card>

        <Card>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Photos (Optional)</Text>
            <Text style={styles.sectionSubtitle}>Help collectors identify your materials</Text>
            <TouchableOpacity
              style={styles.photoButton}
              onPress={pickImage}
              activeOpacity={0.7}
            >
              <Camera size={24} color={Colors.primary} />
              <Text style={styles.photoButtonText}>Take Photo</Text>
            </TouchableOpacity>
            {photos.length > 0 && (
              <Text style={styles.photoCount}>{photos.length} photo(s) added</Text>
            )}
          </View>
        </Card>

        {selectedMaterials.length > 0 && estimatedWeight && (
          <Card style={styles.rewardCard}>
            <View style={styles.rewardInfoRow}>
              <Text style={styles.rewardLabel}>Estimated Reward</Text>
              <Info size={20} color={Colors.textSecondary} />
            </View>
            <Text style={styles.rewardAmount}>₦{calculateEstimatedReward()}</Text>
            <Text style={styles.rewardNote}>
              Final amount may vary based on actual weight and quality
            </Text>
          </Card>
        )}

        <Button
          title="Schedule Pickup"
          onPress={handleSubmit}
          loading={loading}
          fullWidth
          size="large"
        />

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </KeyboardAvoidingView>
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
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  sectionSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  materialsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
  },
  materialChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    margin: Spacing.xs,
    alignItems: 'center',
    minWidth: 100,
  },
  materialChipSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#E8F5F1',
  },
  materialLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  materialLabelSelected: {
    color: Colors.primary,
  },
  materialDescription: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },
  materialDescriptionSelected: {
    color: Colors.primaryDark,
  },
  locationCard: {
    flexDirection: 'row',
    padding: Spacing.md,
    backgroundColor: '#E8F5F1',
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  locationText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  locationAddress: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  locationCity: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  photoButtonText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.primary,
    marginLeft: Spacing.sm,
  },
  photoCount: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  rewardCard: {
    backgroundColor: Colors.accent,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  rewardInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  rewardLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },
  rewardAmount: {
    fontSize: 36,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  rewardNote: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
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
