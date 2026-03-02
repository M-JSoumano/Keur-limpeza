import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import Input from '@/components/Input';
import ServiceSelector from '@/components/ServiceSelector';
import Button from '@/components/Button';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { CleanerProfile } from '@/types/database.types';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Colors';

export default function EditCleanerProfileScreen() {
  const { user, refreshProfile } = useAuth();
  const [profile, setProfile] = useState<CleanerProfile | null>(null);
  const [bio, setBio] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [travelFee, setTravelFee] = useState('');
  const [pickupAvailable, setPickupAvailable] = useState(false);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('cleaner_profiles')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (data) {
        setProfile(data);
        setBio(data.bio);
        setHourlyRate(data.hourly_rate.toString());
        setExperienceYears(data.experience_years.toString());
        setSelectedServices(data.services_offered || []);
        setTravelFee(data.travel_fee?.toString() || '');
        setPickupAvailable(data.pickup_available);
        setAddress(data.address);
        setCity(data.city);
        setState(data.state);
        setZipCode(data.zip_code);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setError('');

    if (!bio.trim()) {
      setError('Please add a professional bio');
      return;
    }

    if (!hourlyRate || parseFloat(hourlyRate) <= 0) {
      setError('Please enter a valid hourly rate');
      return;
    }

    if (selectedServices.length === 0) {
      setError('Please select at least one service');
      return;
    }

    if (pickupAvailable && (!travelFee || parseFloat(travelFee) < 0)) {
      setError('Please enter a valid travel fee for home pickup');
      return;
    }

    setSaving(true);

    try {
      const { error: updateError } = await supabase
        .from('cleaner_profiles')
        .update({
          bio,
          hourly_rate: parseFloat(hourlyRate),
          experience_years: experienceYears ? parseInt(experienceYears) : 0,
          services_offered: selectedServices,
          travel_fee: pickupAvailable ? parseFloat(travelFee) : 0,
          pickup_available: pickupAvailable,
          address,
          city,
          state,
          zip_code: zipCode,
        })
        .eq('user_id', user?.id);

      if (updateError) throw updateError;

      await refreshProfile();
      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color={Colors.text.inverse} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Professional Information</Text>

        <Input
          label="Bio"
          placeholder="Describe your laundry services and experience..."
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={4}
          style={styles.textArea}
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Hourly Rate ($)"
              placeholder="25"
              value={hourlyRate}
              onChangeText={setHourlyRate}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Experience (years)"
              placeholder="5"
              value={experienceYears}
              onChangeText={setExperienceYears}
              keyboardType="number-pad"
            />
          </View>
        </View>

        <ServiceSelector
          selectedServices={selectedServices}
          onToggle={(service) => {
            setSelectedServices((prev) =>
              prev.includes(service)
                ? prev.filter((s) => s !== service)
                : [...prev, service]
            );
          }}
        />

        <View style={styles.pickupContainer}>
          <View style={styles.pickupHeader}>
            <Text style={styles.sectionTitle}>Home Pickup Option</Text>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                pickupAvailable && styles.toggleButtonActive,
              ]}
              onPress={() => setPickupAvailable(!pickupAvailable)}
            >
              <View
                style={[
                  styles.toggleDot,
                  pickupAvailable && styles.toggleDotActive,
                ]}
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.pickupDescription}>
            Offer home pickup service within 3km radius for an additional fee
          </Text>

          {pickupAvailable && (
            <Input
              label="Travel Fee ($)"
              placeholder="5"
              value={travelFee}
              onChangeText={setTravelFee}
              keyboardType="decimal-pad"
              style={styles.travelFeeInput}
            />
          )}
        </View>

        <Text style={styles.sectionTitle}>Service Area</Text>

        <Input
          label="Address"
          placeholder="123 Main St"
          value={address}
          onChangeText={setAddress}
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="City"
              placeholder="City"
              value={city}
              onChangeText={setCity}
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="State"
              placeholder="State"
              value={state}
              onChangeText={setState}
            />
          </View>
        </View>

        <Input
          label="Zip Code"
          placeholder="12345"
          value={zipCode}
          onChangeText={setZipCode}
          keyboardType="number-pad"
        />

        <Button
          title="Save Profile"
          onPress={handleSave}
          loading={saving}
          style={styles.saveButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl + 20,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.primary,
  },
  headerTitle: {
    ...Typography.h3,
    color: Colors.text.inverse,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  errorContainer: {
    backgroundColor: Colors.error + '15',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
  },
  errorText: {
    color: Colors.error,
    fontSize: 14,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.text.primary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  halfWidth: {
    flex: 1,
  },
  pickupContainer: {
    backgroundColor: Colors.background.secondary,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginVertical: Spacing.lg,
  },
  pickupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  pickupDescription: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  toggleButton: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.border.light,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleButtonActive: {
    backgroundColor: Colors.success,
  },
  toggleDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.text.inverse,
    alignSelf: 'flex-start',
  },
  toggleDotActive: {
    alignSelf: 'flex-end',
  },
  travelFeeInput: {
    marginTop: Spacing.md,
  },
  saveButton: {
    marginTop: Spacing.xl,
  },
});
