import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles, ShieldCheck, Users } from 'lucide-react-native';
import Button from '@/components/Button';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/Colors';
import { useAuth } from '@/contexts/AuthContext';

const { height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const { loading, session, profile } = useAuth();

  React.useEffect(() => {
    if (!loading && session && profile) {
      if (profile.user_type === 'client') {
        router.replace('/(client)/(tabs)');
      } else if (profile.user_type === 'cleaner') {
        router.replace('/(cleaner)/(tabs)');
      }
    }
  }, [loading, session, profile]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <LinearGradient
        colors={[Colors.primary, Colors.primaryDark]}
        style={styles.header}
      >
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>Keur Limpeza</Text>
          <Text style={styles.tagline}>
            Professional Laundry Services at Your Convenience
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.featureSection}>
          <Text style={styles.sectionTitle}>Why Choose Keur Limpeza?</Text>

          <View style={styles.featureCard}>
            <View style={styles.iconCircle}>
              <ShieldCheck size={28} color={Colors.primary} strokeWidth={2.5} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Trusted Service</Text>
              <Text style={styles.featureDescription}>
                Professional laundry experts with proven experience in washing and ironing.
              </Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View style={styles.iconCircle}>
              <Users size={28} color={Colors.primary} strokeWidth={2.5} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Flexible Delivery</Text>
              <Text style={styles.featureDescription}>
                Drop off at our facility or request home pickup within 3km radius.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Text style={styles.joinText}>I'm looking for:</Text>

          <Button
            title="Laundry Services"
            onPress={() => router.push('/auth/signup?type=client')}
            variant="primary"
            size="large"
            style={styles.button}
          />

          <Button
            title="Laundry Professional"
            onPress={() => router.push('/auth/signup?type=cleaner')}
            variant="secondary"
            size="large"
            style={styles.button}
          />

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account?</Text>
            <Button
              title="Sign In"
              onPress={() => router.push('/auth/login')}
              variant="text"
              size="medium"
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollContent: {
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background.primary,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.text.secondary,
  },
  header: {
    paddingTop: height * 0.1,
    paddingBottom: height * 0.06,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    ...Typography.h1,
    fontSize: 40,
    color: Colors.text.inverse,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tagline: {
    ...Typography.body,
    color: Colors.text.inverse,
    textAlign: 'center',
    marginTop: Spacing.sm,
    opacity: 0.95,
    maxWidth: 280,
    lineHeight: 22,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  featureSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: Colors.background.secondary,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    ...Typography.h4,
    fontSize: 18,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  featureDescription: {
    ...Typography.caption,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  buttonContainer: {
    marginTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  joinText: {
    ...Typography.h4,
    textAlign: 'center',
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
  },
  button: {
    marginBottom: Spacing.md,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  loginText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
});
