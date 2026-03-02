import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Plus, MapPin, Star, DollarSign } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { CleanerProfile } from '@/types/database.types';
import Button from '@/components/Button';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Colors';

export default function ClientHomeScreen() {
  const [cleaners, setCleaners] = useState<CleanerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchCleaners();
  }, []);

  const fetchCleaners = async () => {
    try {
      const { data, error } = await supabase
        .from('cleaner_profiles')
        .select('*, profiles(*)')
        .order('rating', { ascending: false });

      if (error) throw error;
      setCleaners(data || []);
    } catch (error) {
      console.error('Error fetching cleaners:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchCleaners();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Find Cleaning Experts</Text>
          <Text style={styles.headerSubtitle}>
            Browse verified professionals in your area
          </Text>
        </View>
        <TouchableOpacity
          style={styles.postJobButton}
          onPress={() => router.push('/(client)/post-job')}
        >
          <Plus size={24} color={Colors.text.inverse} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <Text style={styles.loadingText}>Loading cleaners...</Text>
        ) : cleaners.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No cleaners available yet</Text>
            <Text style={styles.emptySubtext}>
              Check back soon for verified cleaning professionals
            </Text>
          </View>
        ) : (
          <View style={styles.cleanersList}>
            {cleaners.map((cleaner) => (
              <TouchableOpacity
                key={cleaner.id}
                style={styles.cleanerCard}
                onPress={() => router.push(`/(client)/cleaner/${cleaner.user_id}`)}
              >
                <View style={styles.cleanerHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {cleaner.profiles?.full_name?.[0] || 'C'}
                    </Text>
                  </View>
                  <View style={styles.cleanerInfo}>
                    <Text style={styles.cleanerName}>
                      {cleaner.profiles?.full_name || 'Unknown'}
                    </Text>
                    <View style={styles.ratingContainer}>
                      <Star
                        size={16}
                        color={Colors.secondary}
                        fill={Colors.secondary}
                        strokeWidth={2}
                      />
                      <Text style={styles.rating}>
                        {cleaner.rating > 0 ? cleaner.rating.toFixed(1) : 'New'}
                      </Text>
                      <Text style={styles.jobCount}>
                        ({cleaner.total_jobs} jobs)
                      </Text>
                    </View>
                  </View>
                  {cleaner.is_verified && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>Verified</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.bio} numberOfLines={2}>
                  {cleaner.bio || 'No bio available'}
                </Text>

                <View style={styles.cleanerDetails}>
                  <View style={styles.detailItem}>
                    <DollarSign size={16} color={Colors.text.secondary} />
                    <Text style={styles.detailText}>
                      ${cleaner.hourly_rate}/hr
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <MapPin size={16} color={Colors.text.secondary} />
                    <Text style={styles.detailText}>
                      {cleaner.city || 'Location not set'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl + 20,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.primary,
  },
  headerTitle: {
    ...Typography.h2,
    color: Colors.text.inverse,
  },
  headerSubtitle: {
    ...Typography.caption,
    color: Colors.text.inverse,
    marginTop: Spacing.xs,
    opacity: 0.9,
  },
  postJobButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.medium,
  },
  content: {
    flex: 1,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    ...Typography.h3,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptySubtext: {
    ...Typography.body,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  cleanersList: {
    padding: Spacing.lg,
  },
  cleanerCard: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
    ...Shadows.small,
  },
  cleanerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    ...Typography.h3,
    color: Colors.text.inverse,
    fontWeight: '700',
  },
  cleanerInfo: {
    flex: 1,
  },
  cleanerName: {
    ...Typography.h4,
    color: Colors.text.primary,
    marginBottom: Spacing.xs - 2,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    ...Typography.caption,
    color: Colors.text.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
  jobCount: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginLeft: 4,
  },
  verifiedBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs - 2,
    borderRadius: BorderRadius.sm,
  },
  verifiedText: {
    ...Typography.small,
    color: Colors.success,
    fontWeight: '600',
  },
  bio: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
    lineHeight: 22,
  },
  cleanerDetails: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs - 2,
  },
  detailText: {
    ...Typography.caption,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
});
