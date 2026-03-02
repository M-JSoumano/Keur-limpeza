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
import { Plus, MapPin, DollarSign, Calendar, Clock } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { JobPost } from '@/types/database.types';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Colors';

export default function ClientJobsScreen() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchJobs();
    }
  }, [user]);

  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('job_posts')
        .select('*')
        .eq('client_id', user?.id)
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return Colors.success;
      case 'in_progress':
        return Colors.accent;
      case 'completed':
        return Colors.primary;
      case 'cancelled':
        return Colors.error;
      default:
        return Colors.text.tertiary;
    }
  };

  const getStatusText = (status: string) => {
    return status.replace('_', ' ').toUpperCase();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Jobs</Text>
          <Text style={styles.headerSubtitle}>Manage your job postings</Text>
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
          <Text style={styles.loadingText}>Loading jobs...</Text>
        ) : jobs.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No jobs posted yet</Text>
            <Text style={styles.emptySubtext}>
              Create your first job post to find cleaning professionals
            </Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => router.push('/(client)/post-job')}
            >
              <Plus size={20} color={Colors.text.inverse} strokeWidth={2.5} />
              <Text style={styles.createButtonText}>Post a Job</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.jobsList}>
            {jobs.map((job) => (
              <TouchableOpacity
                key={job.id}
                style={styles.jobCard}
                onPress={() => router.push(`/(client)/job/${job.id}`)}
              >
                <View style={styles.jobHeader}>
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(job.status) + '20' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(job.status) },
                      ]}
                    >
                      {getStatusText(job.status)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.description} numberOfLines={2}>
                  {job.description}
                </Text>

                <View style={styles.jobDetails}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <DollarSign size={16} color={Colors.text.secondary} />
                      <Text style={styles.detailText}>
                        ${job.hourly_rate}/hr
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Clock size={16} color={Colors.text.secondary} />
                      <Text style={styles.detailText}>
                        {job.estimated_hours}h
                      </Text>
                    </View>
                  </View>
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <MapPin size={16} color={Colors.text.secondary} />
                      <Text style={styles.detailText} numberOfLines={1}>
                        {job.city}, {job.state}
                      </Text>
                    </View>
                  </View>
                  {job.preferred_date && (
                    <View style={styles.detailItem}>
                      <Calendar size={16} color={Colors.text.secondary} />
                      <Text style={styles.detailText}>
                        {new Date(job.preferred_date).toLocaleDateString()}
                      </Text>
                    </View>
                  )}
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
    marginBottom: Spacing.xl,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
    ...Shadows.small,
  },
  createButtonText: {
    ...Typography.body,
    color: Colors.text.inverse,
    fontWeight: '600',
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
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs - 2,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    ...Typography.small,
    fontWeight: '600',
  },
  description: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
    lineHeight: 22,
  },
  jobDetails: {
    gap: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs - 2,
    flex: 1,
  },
  detailText: {
    ...Typography.caption,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
});
