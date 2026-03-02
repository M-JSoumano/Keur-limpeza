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
import { MapPin, DollarSign, Clock } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { JobApplication } from '@/types/database.types';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Colors';

export default function CleanerApplicationsScreen() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchApplications();
    }
  }, [user]);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('job_applications')
        .select('*, job_posts(*, profiles(*))')
        .eq('cleaner_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications(data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchApplications();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return Colors.warning;
      case 'accepted':
        return Colors.success;
      case 'rejected':
        return Colors.error;
      default:
        return Colors.text.tertiary;
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Applications</Text>
        <Text style={styles.headerSubtitle}>
          Track your job applications
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <Text style={styles.loadingText}>Loading applications...</Text>
        ) : applications.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No applications yet</Text>
            <Text style={styles.emptySubtext}>
              Browse available jobs and apply to get started
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => router.push('/(cleaner)/(tabs)')}
            >
              <Text style={styles.browseButtonText}>Browse Jobs</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.applicationsList}>
            {applications.map((application) => (
              <TouchableOpacity
                key={application.id}
                style={styles.applicationCard}
                onPress={() => router.push(`/(cleaner)/job/${application.job_id}`)}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.jobTitle}>
                    {application.job_posts?.title}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(application.status) + '20' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(application.status) },
                      ]}
                    >
                      {getStatusText(application.status)}
                    </Text>
                  </View>
                </View>

                {application.message && (
                  <Text style={styles.message} numberOfLines={2}>
                    Your message: {application.message}
                  </Text>
                )}

                <View style={styles.jobDetails}>
                  <View style={styles.detailItem}>
                    <DollarSign size={16} color={Colors.text.secondary} />
                    <Text style={styles.detailText}>
                      ${application.job_posts?.hourly_rate}/hr
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Clock size={16} color={Colors.text.secondary} />
                    <Text style={styles.detailText}>
                      {application.job_posts?.estimated_hours}h
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <MapPin size={16} color={Colors.text.secondary} />
                    <Text style={styles.detailText}>
                      {application.job_posts?.city}
                    </Text>
                  </View>
                </View>

                <Text style={styles.appliedDate}>
                  Applied {new Date(application.created_at).toLocaleDateString()}
                </Text>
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
    marginBottom: Spacing.xl,
  },
  browseButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    ...Shadows.small,
  },
  browseButtonText: {
    ...Typography.body,
    color: Colors.text.inverse,
    fontWeight: '600',
  },
  applicationsList: {
    padding: Spacing.lg,
  },
  applicationCard: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
    ...Shadows.small,
  },
  cardHeader: {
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
  message: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  jobDetails: {
    flexDirection: 'row',
    gap: Spacing.lg,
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
  appliedDate: {
    ...Typography.small,
    color: Colors.text.tertiary,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
});
