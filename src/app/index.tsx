import { Redirect } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '../presentation/store/useAuthStore';
import { useOnboardingStore } from '../presentation/store/useOnboardingStore';
import { colors, spacing } from '../presentation/theme/tokens';

export default function IndexGateScreen() {
  const { user, isInitializing } = useAuthStore();
  const { hasCompletedOnboarding, isLoaded } = useOnboardingStore();

  if (!isInitializing && isLoaded) {
    if (user) {
      return <Redirect href="/(app)/tasks" />;
    }
    return (
      <Redirect
        href={hasCompletedOnboarding ? '/(auth)/login' : '/(auth)/onboarding'}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>Starting Gig...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
