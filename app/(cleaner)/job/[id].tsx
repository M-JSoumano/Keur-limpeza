import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  MapPin,
  DollarSign,
  Clock,
  Calendar,
  User,
  Send,
} from 'lucide-react-native';
import Input from '@/components/Input';
import Button from '@/components/Button';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { JobPost, JobApplication } from '@/types/database.types';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Colors';

export default function CleanerJobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [job, setJob] = useState<JobPost | null>(null);
  const [application, setApplication] = useState<JobApplication | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (id && user) {
      fetchJobDetails();
    }
  }, [id, user]);

  const fetchJobDetails = async () => {
    try {
      const { data: jobData, error: jobError } = await supabase
        .from('job_posts')
        .select('*, profiles(*)')
        .eq('id', id)
        .maybeSingle();

      if (jobError) throw jobError;
      setJob(jobData);

      const { data: applicationData } = await supabase
        .from('job_applications')
        .select('*')
        .eq('job_id', id)
        .eq('cleaner_id', user?.id)
        .maybeSingle();

      setApplication(applicationData);
    } catch (error) {
      console.error('Error fetching job details:', error);
      Alert.alert('Error', 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!message.trim()) {
      Alert.alert('Required', 'Please write a message to the client');
      return;
    }

    setApplying(true);

    try {
      const { error } = await supabase
        .from('job_applications')
        .insert({
          job_id: id,
          cleaner_id: user?.id,
          message,
        });

      if (error) throw error;

      Alert.alert(
        'Success',
        'Your application has been submitted!',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft size={24} color={Colors.text.inverse} />
          </TouchableOpacity>
        </View>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft size={24} color={Colors.text.inverse} />
          </TouchableOpacity>
        </View>
        <Text style={styles.errorText}>Job not found</Text>
      </View>
    );
  }

  const hasApplied = !!application;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={Colors.text.inverse} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.jobCard}>
          <Text style={styles.jobTitle}>{job.title}</Text>

          <View style={styles.rateContainer}>
            <DollarSign size={24} color={Colors.success} strokeWidth={2.5} />
            <Text style={styles.rateText}>${job.hourly_rate}/hr</Text>
          </View>

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{job.description}</Text>

          {job.services_needed && job.services_needed.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Services Needed</Text>
              <View style={styles.servicesContainer}>
                {job.services_needed.map((service, index) => (
                  <View key={index} style={styles.serviceTag}>
                    <Text style={styles.serviceText}>{service}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <Text style={styles.sectionTitle}>Job Details</Text>
          <View style={styles.detailsList}>
            <View style={styles.detailRow}>
              <Clock size={20} color={Colors.text.secondary} />
              <Text style={styles.detailText}>
                Estimated {job.estimated_hours} hours
              </Text>
            </View>
            <View style={styles.detailRow}>
              <MapPin size={20} color={Colors.text.secondary} />
              <Text style={styles.detailText}>
                {job.address}, {job.city}, {job.state} {job.zip_code}
              </Text>
            </View>
            {job.preferred_date && (
              <View style={styles.detailRow}>
                <Calendar size={20} color={Colors.text.secondary} />
                <Text style={styles.detailText}>
                  Preferred: {new Date(job.preferred_date).toLocaleDateString()}
                  {job.preferred_time && ` at ${job.preferred_time}`}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.sectionTitle}>Client</Text>
          <View style={styles.clientCard}>
            <View style={styles.clientAvatar}>
              <Text style={styles.clientAvatarText}>
                {job.profiles?.full_name?.[0] || 'C'}
              </Text>
            </View>
            <View style={styles.clientInfo}>
              <Text style={styles.clientName}>
                {job.profiles?.full_name || 'Unknown'}
              </Text>
              <Text style={styles.clientLabel}>Posted on {new Date(job.created_at).toLocaleDateString()}</Text>
            </View>
          </View>
        </View>

        {hasApplied ? (
          <View style={styles.appliedCard}>
            <Text style={styles.appliedTitle}>Application Submitted</Text>
            <Text style={styles.appliedText}>
              You have already applied to this job. Status: {application.status}
            </Text>
            {application.message && (
              <>
                <Text style={styles.appliedMessageLabel}>Your message:</Text>
                <Text style={styles.appliedMessage}>{application.message}</Text>
              </>
            )}
          </View>
        ) : (
          <View style={styles.applyCard}>
            <Text style={styles.applyTitle}>Apply for this job</Text>
            <Input
              label="Message to Client"
              placeholder="Introduce yourself and explain why you're a great fit..."
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={4}
              style={styles.messageInput}
            />
            <Button
              title="Submit Application"
              onPress={handleApply}
              loading={applying}
              style={styles.applyButton}
            />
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
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl + 20,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.primary,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    ...Typography.h3,
    color: Colors.text.inverse,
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
  errorText: {
    ...Typography.body,
    color: Colors.error,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  jobCard: {
    padding: Spacing.lg,
  },
  jobTitle: {
    ...Typography.h2,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
  },
  rateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success + '15',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.xs,
  },
  rateText: {
    ...Typography.h3,
    color: Colors.success,
    fontWeight: '700',
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.text.primary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  description: {
    ...Typography.body,
    color: Colors.text.secondary,
    lineHeight: 24,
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
  detailsList: {
    gap: Spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  detailText: {
    ...Typography.body,
    color: Colors.text.secondary,
    flex: 1,
  },
  clientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  clientAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  clientAvatarText: {
    ...Typography.h4,
    color: Colors.text.inverse,
    fontWeight: '700',
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  clientLabel: {
    ...Typography.caption,
    color: Colors.text.secondary,
  },
  appliedCard: {
    margin: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.success + '15',
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.success + '30',
  },
  appliedTitle: {
    ...Typography.h4,
    color: Colors.success,
    marginBottom: Spacing.sm,
  },
  appliedText: {
    ...Typography.body,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  appliedMessageLabel: {
    ...Typography.caption,
    color: Colors.text.secondary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  appliedMessage: {
    ...Typography.body,
    color: Colors.text.secondary,
    fontStyle: 'italic',
  },
  applyCard: {
    margin: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.xl,
  },
  applyTitle: {
    ...Typography.h4,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  messageInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  applyButton: {
    marginTop: Spacing.md,
  },
});
