import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import {
  User,
  Phone,
  Mail,
  LogOut,
  Edit,
  MapPin,
  DollarSign,
  Star,
  Award,
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { CleanerProfile } from '@/types/database.types';
import Button from '@/components/Button';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Colors';

export default function CleanerProfileScreen() {
  const { user, profile, signOut } = useAuth();
  const [cleanerProfile, setCleanerProfile] = useState<CleanerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchCleanerProfile();
    }
  }, [user]);

  const fetchCleanerProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('cleaner_profiles')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      setCleanerProfile(data);
    } catch (error) {
      console.error('Error fetching cleaner profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {profile?.full_name?.[0] || 'C'}
            </Text>
          </View>
          <Text style={styles.name}>{profile?.full_name || 'Cleaner'}</Text>
          <View style={styles.typeBadge}>
            <Text style={styles.typeText}>Cleaning Professional</Text>
          </View>

          {cleanerProfile && (
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Star size={20} color={Colors.secondary} fill={Colors.secondary} />
                <Text style={styles.statValue}>
                  {cleanerProfile.rating > 0 ? cleanerProfile.rating.toFixed(1) : 'New'}
                </Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
              <View style={styles.statItem}>
                <Award size={20} color={Colors.primary} />
                <Text style={styles.statValue}>{cleanerProfile.total_jobs}</Text>
                <Text style={styles.statLabel}>Jobs</Text>
              </View>
              {cleanerProfile.is_verified && (
                <View style={styles.statItem}>
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedText}>Verified</Text>
                  </View>
                </View>
              )}
            </View>
          )}
        </View>

        {cleanerProfile && (
          <>
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>Professional Info</Text>

              <View style={styles.infoCard}>
                {cleanerProfile.bio && (
                  <View style={styles.bioContainer}>
                    <Text style={styles.bio}>{cleanerProfile.bio}</Text>
                  </View>
                )}

                <View style={styles.infoRow}>
                  <View style={styles.iconContainer}>
                    <DollarSign size={20} color={Colors.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Hourly Rate</Text>
                    <Text style={styles.infoValue}>
                      ${cleanerProfile.hourly_rate}/hr
                    </Text>
                  </View>
                </View>

                {cleanerProfile.experience_years > 0 && (
                  <View style={styles.infoRow}>
                    <View style={styles.iconContainer}>
                      <Award size={20} color={Colors.primary} />
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Experience</Text>
                      <Text style={styles.infoValue}>
                        {cleanerProfile.experience_years} years
                      </Text>
                    </View>
                  </View>
                )}

                {cleanerProfile.city && (
                  <View style={styles.infoRow}>
                    <View style={styles.iconContainer}>
                      <MapPin size={20} color={Colors.primary} />
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Location</Text>
                      <Text style={styles.infoValue}>
                        {cleanerProfile.city}, {cleanerProfile.state}
                      </Text>
                    </View>
                  </View>
                )}
              </View>

              {cleanerProfile.services_offered && cleanerProfile.services_offered.length > 0 && (
                <View style={styles.servicesSection}>
                  <Text style={styles.subsectionTitle}>Services Offered</Text>
                  <View style={styles.servicesContainer}>
                    {cleanerProfile.services_offered.map((service, index) => (
                      <View key={index} style={styles.serviceTag}>
                        <Text style={styles.serviceText}>{service}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </>
        )}

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Account Information</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.iconContainer}>
                <Mail size={20} color={Colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{user?.email || 'N/A'}</Text>
              </View>
            </View>

            {profile?.phone && (
              <View style={styles.infoRow}>
                <View style={styles.iconContainer}>
                  <Phone size={20} color={Colors.primary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={styles.infoValue}>{profile.phone}</Text>
                </View>
              </View>
            )}
          </View>
        </View>

        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(cleaner)/edit-profile')}
          >
            <Edit size={20} color={Colors.text.primary} />
            <Text style={styles.actionText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.signOutButton]}
            onPress={handleSignOut}
          >
            <LogOut size={20} color={Colors.error} />
            <Text style={[styles.actionText, styles.signOutText]}>
              Sign Out
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl + 20,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.primary,
  },
  headerTitle: {
    ...Typography.h2,
    color: Colors.text.inverse,
  },
  content: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadows.medium,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '700',
    color: Colors.text.inverse,
  },
  name: {
    ...Typography.h2,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  typeBadge: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  typeText: {
    ...Typography.caption,
    color: Colors.primary,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: Spacing.xl,
  },
  statItem: {
    alignItems: 'center',
    gap: Spacing.xs - 2,
  },
  statValue: {
    ...Typography.h3,
    color: Colors.text.primary,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.text.secondary,
  },
  verifiedBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  verifiedText: {
    ...Typography.caption,
    color: Colors.success,
    fontWeight: '600',
  },
  infoSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  subsectionTitle: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  infoCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  bioContainer: {
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  bio: {
    ...Typography.body,
    color: Colors.text.secondary,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginBottom: 2,
  },
  infoValue: {
    ...Typography.body,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  servicesSection: {
    marginTop: Spacing.lg,
  },
  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  serviceTag: {
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  serviceText: {
    ...Typography.caption,
    color: Colors.primary,
    fontWeight: '600',
  },
  actionsSection: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  actionText: {
    ...Typography.body,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  signOutButton: {
    backgroundColor: Colors.error + '10',
  },
  signOutText: {
    color: Colors.error,
  },
});
