import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Waves, Iron } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/Colors';

interface ServiceSelectorProps {
  selectedServices: string[];
  onToggle: (service: string) => void;
}

const { width } = Dimensions.get('window');

export default function ServiceSelector({
  selectedServices,
  onToggle,
}: ServiceSelectorProps) {
  const services = [
    {
      id: 'washing',
      label: 'Washing',
      icon: Waves,
      color: '#4A90E2',
    },
    {
      id: 'ironing',
      label: 'Ironing',
      icon: Iron,
      color: '#F39C12',
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Services Offered</Text>
      <Text style={styles.description}>Select the services you provide</Text>

      <View style={styles.servicesGrid}>
        {services.map((service) => {
          const Icon = service.icon;
          const isSelected = selectedServices.includes(service.id);

          return (
            <TouchableOpacity
              key={service.id}
              style={[
                styles.serviceCard,
                isSelected && styles.serviceCardActive,
              ]}
              onPress={() => onToggle(service.id)}
            >
              <View
                style={[
                  styles.iconContainer,
                  isSelected && styles.iconContainerActive,
                ]}
              >
                <Icon
                  size={48}
                  color={isSelected ? Colors.text.inverse : service.color}
                  strokeWidth={1.5}
                />
              </View>
              <Text
                style={[
                  styles.serviceLabel,
                  isSelected && styles.serviceLabelActive,
                ]}
              >
                {service.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.lg,
  },
  label: {
    ...Typography.h4,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  description: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
  },
  servicesGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  serviceCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.background.secondary,
    borderWidth: 2,
    borderColor: Colors.border.light,
  },
  serviceCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '15',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  iconContainerActive: {
    backgroundColor: Colors.primary,
  },
  serviceLabel: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.text.primary,
    textAlign: 'center',
  },
  serviceLabelActive: {
    color: Colors.primary,
  },
});
