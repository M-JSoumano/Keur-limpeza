import React, { useState } from 'react';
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
import { ArrowLeft, Check } from 'lucide-react-native';
import Input from '@/components/Input';
import Button from '@/components/Button';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Colors';

const SERVICES = ['washing', 'ironing'];
const DELIVERY_METHODS = [
  { id: 'dropoff', label: 'Drop off at facility', description: 'I will drop off clothes' },
  { id: 'pickup', label: 'Request pickup', description: 'Professional picks up clothes' },
  { id: 'both', label: 'Both options', description: 'Flexible delivery' },
];

export default function PostJobScreen() {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [deliveryMethod, setDeliveryMethod] = useState<string>('dropoff');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    );
  };

  const handleSubmit = async () => {
    setError('');

    if (!title || !description || !hourlyRate || !address || !city || !state || !zipCode) {
      setError('Please fill in all required fields');
      return;
    }

    if (selectedServices.length === 0) {
      setError('Please select at least one service');
      return;
    }

    if (parseFloat(hourlyRate) <= 0) {
      setError('Please enter a valid hourly rate');
      return;
    }

    setLoading(true);

    try {
      const { error: insertError } = await supabase
        .from('job_posts')
        .insert({
          client_id: user?.id,
          title,
          description,
          hourly_rate: parseFloat(hourlyRate),
          estimated_hours: estimatedHours ? parseFloat(estimatedHours) : 1,
          address,
          city,
          state,
          zip_code: zipCode,
          preferred_date: preferredDate || null,
          preferred_time: preferredTime || null,
          laundry_services: selectedServices,
          delivery_method: deliveryMethod,
        });

      if (insertError) throw insertError;

      Alert.alert(
        'Success',
        'Your laundry request has been posted!',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color={Colors.text.inverse} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Request Laundry</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Request Details</Text>
        <Input
          label="Title *"
          placeholder="e.g., Weekly Laundry Service"
          value={title}
          onChangeText={setTitle}
        />

        <Input
          label="Description *"
          placeholder="Describe your laundry needs..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          style={styles.textArea}
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Hourly Rate ($) *"
              placeholder="15"
              value={hourlyRate}
              onChangeText={setHourlyRate}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Est. Hours"
              placeholder="2"
              value={estimatedHours}
              onChangeText={setEstimatedHours}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Services Needed *</Text>
        <View style={styles.servicesContainer}>
          {SERVICES.map((service) => (
            <TouchableOpacity
              key={service}
              style={[
                styles.serviceChip,
                selectedServices.includes(service) && styles.serviceChipSelected,
              ]}
              onPress={() => toggleService(service)}
            >
              {selectedServices.includes(service) && (
                <Check size={16} color={Colors.primary} strokeWidth={3} />
              )}
              <Text
                style={[
                  styles.serviceText,
                  selectedServices.includes(service) && styles.serviceTextSelected,
                ]}
              >
                {service.charAt(0).toUpperCase() + service.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Delivery Method *</Text>
        <View style={styles.deliveryContainer}>
          {DELIVERY_METHODS.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.deliveryOption,
                deliveryMethod === method.id && styles.deliveryOptionActive,
              ]}
              onPress={() => setDeliveryMethod(method.id)}
            >
              <View style={styles.radioOuter}>
                {deliveryMethod === method.id && (
                  <View style={styles.radioInner} />
                )}
              </View>
              <View style={styles.deliveryContent}>
                <Text
                  style={[
                    styles.deliveryLabel,
                    deliveryMethod === method.id && styles.deliveryLabelActive,
                  ]}
                >
                  {method.label}
                </Text>
                <Text style={styles.deliveryDescription}>{method.description}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Location *</Text>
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

        <Text style={styles.sectionTitle}>Preferred Schedule (Optional)</Text>
        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Date"
              placeholder="YYYY-MM-DD"
              value={preferredDate}
              onChangeText={setPreferredDate}
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Time"
              placeholder="10:00 AM"
              value={preferredTime}
              onChangeText={setPreferredTime}
            />
          </View>
        </View>

        <Button
          title="Post Request"
          onPress={handleSubmit}
          loading={loading}
          style={styles.submitButton}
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
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  halfWidth: {
    flex: 1,
  },
  servicesContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  serviceChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background.secondary,
    borderWidth: 2,
    borderColor: Colors.border.light,
    gap: Spacing.sm,
  },
  serviceChipSelected: {
    backgroundColor: Colors.primary + '15',
    borderColor: Colors.primary,
  },
  serviceText: {
    ...Typography.body,
    color: Colors.text.secondary,
    fontWeight: '600',
    flex: 1,
  },
  serviceTextSelected: {
    color: Colors.primary,
  },
  deliveryContainer: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  deliveryOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background.secondary,
    borderWidth: 2,
    borderColor: Colors.border.light,
  },
  deliveryOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '15',
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.text.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
    marginTop: 2,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  deliveryContent: {
    flex: 1,
  },
  deliveryLabel: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: Spacing.xs - 2,
  },
  deliveryLabelActive: {
    color: Colors.primary,
  },
  deliveryDescription: {
    ...Typography.caption,
    color: Colors.text.secondary,
  },
  submitButton: {
    marginTop: Spacing.xl,
  },
});
