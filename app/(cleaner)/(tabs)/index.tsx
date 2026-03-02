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
import { MapPin, DollarSign, Calendar, Clock, User } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { JobPost } from '@/types/database.types';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Colors';

export default function CleanerBrowseJobsScreen() {
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('job_posts')
        .select('*, profiles(*)')
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchJobs();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Available Jobs</Text>
        <Text style={styles.headerSubtitle}>
          Find your next cleaning opportunity
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <Text style={styles.loadingText}>Loading jobs...</Text>
        ) : jobs.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No jobs available</Text>
            <Text style={styles.emptySubtext}>
              Check back later for new opportunities
            </Text>
          </View>
        ) : (
          <View style={styles.jobsList}>
            {jobs.map((job) => (
              <TouchableOpacity
                key={job.id}
                style={styles.jobCard}
                onPress={() => router.push(`/(cleaner)/job/${job.id}`)}
              >
                <View style={styles.jobHeader}>
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <View style={styles.rateBadge}>
                    <DollarSign size={16} color={Colors.success} strokeWidth={2.5} />
                    <Text style={styles.rateText}>${job.hourly_rate}/hr</Text>
                  </View>
                </View>

                <Text style={styles.description} numberOfLines={2}>
                  {job.description}
                </Text>

                {job.services_needed && job.services_needed.length > 0 && (
                  <View style={styles.servicesContainer}>
                    {job.services_needed.slice(0, 3).map((service, index) => (
                      <View key={index} style={styles.serviceTag}>
                        <Text style={styles.serviceTagText}>{service}</Text>
                      </View>
                    ))}
                    {job.services_needed.length > 3 && (
                      <Text style={styles.moreServices}>
                        +{job.services_needed.length - 3} more
                      </Text>
                    )}
                  </View>
                )}

                <View style={styles.jobDetails}>
                  <View style={styles.detailItem}>
                    <Clock size={16} color={Colors.text.secondary} />
                    <Text style={styles.detailText}>
                      {job.estimated_hours}h estimated
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <MapPin size={16} color={Colors.text.secondary} />
                    <Text style={styles.detailText}>
                      {job.city}, {job.state}
                    </Text>
                  </View>
                </View>

                {job.preferred_date && (
                  <View style={styles.detailItem}>
                    <Calendar size={16} color={Colors.text.secondary} />
                    <Text style={styles.detailText}>
                      Preferred: {new Date(job.preferred_date).toLocaleDateString()}
                      {job.preferred_time && ` at ${job.preferred_time}`}
                    </Text>
                  </View>
                )}

                <View style={styles.clientInfo}>
                  <User size={14} color={Colors.text.tertiary} />
                  <Text style={styles.clientName}>
                    Posted by {job.profiles?.full_name || 'Unknown'}
                  </Text>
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
  jobsList: {
    padding: Spacing.lg,
  },
  jobCard: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
    ...Shadows.small,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  jobTitle: {
    ...Typography.h4,
    color: Colors.text.primary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  rateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success + '15',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs - 2,
    borderRadius: BorderRadius.md,
    gap: 2,
  },
  rateText: {
    ...Typography.caption,
    color: Colors.success,
    fontWeight: '700',
  },
  description: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
    lineHeight: 22,
  },
  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  serviceTag: {
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs - 2,
    borderRadius: BorderRadius.sm,
  },
  serviceTagText: {
    ...Typography.small,
    color: Colors.primary,
    fontWeight: '600',
  },
  moreServices: {
    ...Typography.small,
    color: Colors.text.tertiary,
    alignSelf: 'center',
  },
  jobDetails: {
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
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
  clientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs - 2,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  clientName: {
    ...Typography.small,
    color: Colors.text.tertiary,
  },
});
