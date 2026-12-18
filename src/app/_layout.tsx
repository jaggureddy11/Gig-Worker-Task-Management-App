import { Ionicons } from '@expo/vector-icons';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import {
  Syne_700Bold,
  Syne_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/syne';
import { type ErrorBoundaryProps, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { SplashOverlay } from '../presentation/components/SplashOverlay';
import { useAuthStore } from '../presentation/store/useAuthStore';
import { useOnboardingStore } from '../presentation/store/useOnboardingStore';
import { colors, radii, spacing } from '../presentation/theme/tokens';

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={errorStyles.container}>
      <Text style={errorStyles.title}>Something went wrong</Text>
      <Text style={errorStyles.message}>{error.message}</Text>
      <Pressable onPress={retry} style={errorStyles.button}>
        <Text style={errorStyles.buttonText}>Try Again</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const { user, isInitializing, initAuthListener } = useAuthStore();
  const { isLoaded: onboardingLoaded, loadOnboardingStatus } = useOnboardingStore();
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
    SpaceGrotesk_700Bold,
    Syne_700Bold,
    Syne_800ExtraBold,
  });
  const [fontTimeoutReached, setFontTimeoutReached] = useState(false);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      return;
    }
    const timer = setTimeout(() => {
      setFontTimeoutReached(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    void loadOnboardingStatus();
    const unsubscribe = initAuthListener();
    return unsubscribe;
  }, [initAuthListener, loadOnboardingStatus]);

  const appReady =
    (fontsLoaded || Boolean(fontError) || fontTimeoutReached) &&
    !isInitializing &&
    onboardingLoaded;

  return (
    <SafeAreaProvider
      initialMetrics={Platform.OS === 'web' ? undefined : initialWindowMetrics}
      style={errorStyles.root}
    >
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(user)}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
      </Stack>
      <SplashOverlay ready={appReady} expectsAuthScreen={!user} />
    </SafeAreaProvider>
  );
}

const errorStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  message: {
    fontSize: 14,
    color: colors.danger,
    textAlign: 'center',
  },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 12,
    borderRadius: radii.md,
  },
  buttonText: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
});
