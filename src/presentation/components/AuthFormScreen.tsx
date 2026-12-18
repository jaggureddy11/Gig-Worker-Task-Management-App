import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { prepareDemoTasks } from '../di/container';
import { useAuthStore } from '../store/useAuthStore';
import { useOnboardingStore } from '../store/useOnboardingStore';
import { useSplashStore } from '../store/useSplashStore';
import {
  cardElevation,
  colors,
  radii,
  spacing,
  webInputReset,
} from '../theme/tokens';
import { BrandLogo } from './BrandLogo';

interface AuthFormScreenProps {
  mode: 'login' | 'register';
}

export function AuthFormScreen({ mode }: AuthFormScreenProps) {
  const isRegister = mode === 'register';
  const {
    signIn,
    signUp,
    signInWithGoogle,
    sendPasswordReset,
    enterDemoMode,
    isSubmitting,
    error,
    infoMessage,
    clearMessages,
  } = useAuthStore();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'name' | 'email' | 'password' | null>(null);
  const [demoModalVisible, setDemoModalVisible] = useState(false);
  const [demoName, setDemoName] = useState('');
  const [demoError, setDemoError] = useState<string | null>(null);
  const resetAddTourForUser = useOnboardingStore((s) => s.resetAddTourForUser);
  const insets = useSafeAreaInsets();
  const demoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (demoTimerRef.current) {
        clearTimeout(demoTimerRef.current);
      }
    };
  }, []);

  const logoSlotRef = useRef<React.ComponentRef<typeof View>>(null);
  const phase = useSplashStore((s) => s.phase);
  const registerMeasureTarget = useSplashStore((s) => s.registerMeasureTarget);

  const [contentOpacity] = useState(() =>
    new Animated.Value(phase === 'done' ? 1 : 0)
  );
  const [contentTranslateY] = useState(() =>
    new Animated.Value(phase === 'done' ? 0 : 22)
  );

  useEffect(() => {
    registerMeasureTarget(
      () =>
        new Promise((resolve) => {
          let attempts = 0;
          const tryMeasure = () => {
            requestAnimationFrame(() => {
              if (!logoSlotRef.current) {
                resolve(null);
                return;
              }
              logoSlotRef.current.measureInWindow(
                (x: number, y: number, width: number, height: number) => {
                  if (height > 0 || attempts >= 6) {
                    resolve(
                      height > 0 ? { x, y, width, height, targetScale: 1 } : null
                    );
                  } else {
                    attempts += 1;
                    tryMeasure();
                  }
                }
              );
            });
          };
          tryMeasure();
        })
    );
    return () => registerMeasureTarget(null);
  }, [registerMeasureTarget]);

  useEffect(() => {
    if (phase === 'intro') {
      return;
    }
    const useNative = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 420,
        delay: phase === 'morphing' ? 120 : 0,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
      Animated.timing(contentTranslateY, {
        toValue: 0,
        duration: 460,
        delay: phase === 'morphing' ? 120 : 0,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [phase, contentOpacity, contentTranslateY]);

  const handleSubmit = async () => {
    clearMessages();
    if (isRegister) {
      await signUp(email, password, displayName);
    } else {
      await signIn(email, password);
    }
  };

  const handleForgotPassword = async () => {
    await sendPasswordReset(email);
  };

  const handleOpenDemoPrompt = () => {
    clearMessages();
    setDemoError(null);
    setDemoName('');
    setDemoModalVisible(true);
  };

  const handleConfirmDemo = async () => {
    const trimmed = demoName.trim();
    if (trimmed.length === 0) {
      setDemoError('Please enter your name to continue.');
      return;
    }
    Keyboard.dismiss();
    await prepareDemoTasks('demo_gig_worker');
    await resetAddTourForUser('demo_gig_worker');
    setDemoModalVisible(false);
    // Let the modal and keyboard dismiss cleanly before route guard swaps stacks.
    demoTimerRef.current = setTimeout(() => {
      enterDemoMode(trimmed);
    }, 110);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {isRegister ? (
            <Link href="/(auth)/login" replace asChild>
              <Pressable
                onPress={clearMessages}
                style={styles.backBtn}
                hitSlop={10}
                accessibilityLabel="Back to Sign In"
              >
                <Ionicons name="chevron-back" size={22} color={colors.textPrimary} />
              </Pressable>
            </Link>
          ) : null}

          <View style={styles.logoHeaderRow}>
            <View
              ref={logoSlotRef}
              collapsable={false}
              style={{ opacity: phase === 'done' ? 1 : 0 }}
            >
              <BrandLogo size="md" />
            </View>
          </View>

          <Animated.View
            style={[
              styles.formStack,
              {
                opacity: contentOpacity,
                transform: [{ translateY: contentTranslateY }],
              },
            ]}
          >
            <View style={styles.headingGroup}>
              <Text style={styles.title}>
                {isRegister ? 'Create Account' : 'Welcome back'}
              </Text>
              <Text style={styles.subtitle}>
                {isRegister
                  ? 'Start managing your tasks'
                  : 'Sign in to continue'}
              </Text>
            </View>

            {error ? (
              <View style={styles.errorBox} accessibilityRole="alert">
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
                <Pressable onPress={clearMessages} hitSlop={8}>
                  <Ionicons name="close" size={16} color={colors.danger} />
                </Pressable>
              </View>
            ) : null}

            {infoMessage ? (
              <View style={styles.infoBox} accessibilityRole="status">
                <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                <Text style={styles.infoText}>{infoMessage}</Text>
              </View>
            ) : null}

            {isRegister ? (
              <View
                style={[
                  styles.inputShell,
                  focusedField === 'name' && styles.inputShellFocused,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={18}
                  color={focusedField === 'name' ? colors.primary : colors.textMuted}
                />
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Full Name"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="words"
                  underlineColorAndroid="transparent"
                  style={[styles.input, webInputReset]}
                />
              </View>
            ) : null}

            <View
              style={[
                styles.inputShell,
                focusedField === 'email' && styles.inputShellFocused,
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={18}
                color={focusedField === 'email' ? colors.primary : colors.textMuted}
              />
              <TextInput
                value={email}
                onChangeText={(text) => {
                  if (error || infoMessage) clearMessages();
                  setEmail(text);
                }}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="Email address"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                underlineColorAndroid="transparent"
                style={[styles.input, webInputReset]}
              />
            </View>

            <View
              style={[
                styles.inputShell,
                focusedField === 'password' && styles.inputShellFocused,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={focusedField === 'password' ? colors.primary : colors.textMuted}
              />
              <TextInput
                value={password}
                onChangeText={(text) => {
                  if (error || infoMessage) clearMessages();
                  setPassword(text);
                }}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                placeholder="Password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                underlineColorAndroid="transparent"
                style={[styles.input, webInputReset]}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={10}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>

            <Pressable
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.primaryButton,
                cardElevation(1),
                pressed && styles.buttonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}
              accessibilityRole="button"
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {isRegister ? 'Create Account' : 'Sign In'}
                </Text>
              )}
            </Pressable>

            {!isRegister ? (
              <Pressable
                onPress={handleForgotPassword}
                disabled={isSubmitting}
                style={styles.forgotLinkWrap}
              >
                <Text style={styles.forgotLink}>Forgot password?</Text>
              </Pressable>
            ) : null}

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <Pressable
              onPress={signInWithGoogle}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.googleButton,
                pressed && styles.buttonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}
              accessibilityRole="button"
            >
              <Ionicons name="logo-google" size={18} color={colors.accent} />
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </Pressable>

            <View style={styles.switchRow}>
              <Text style={styles.switchText}>
                {isRegister ? 'Already have an account?' : "Don't have an account?"}
              </Text>
              <Link
                href={isRegister ? '/(auth)/login' : '/(auth)/register'}
                replace
                asChild
              >
                <Pressable onPress={clearMessages}>
                  <Text style={styles.switchLink}>
                    {isRegister ? 'Sign In' : 'Sign Up'}
                  </Text>
                </Pressable>
              </Link>
            </View>

            <Pressable onPress={handleOpenDemoPrompt} style={styles.demoLinkWrap}>
              <Text style={styles.demoLinkText}>Try offline demo</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={demoModalVisible}
        animationType="fade"
        transparent
        statusBarTranslucent
        onRequestClose={() => setDemoModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.demoBackdrop}
        >
          <Pressable
            style={styles.demoScrim}
            onPress={() => setDemoModalVisible(false)}
          />
          <View
            style={[
              styles.demoCard,
              cardElevation(2),
              { marginBottom: Math.max(insets.bottom, 12) },
            ]}
          >
            <View style={styles.demoHeader}>
              <Text style={styles.demoTitle}>What&apos;s your name?</Text>
              <Pressable
                onPress={() => setDemoModalVisible(false)}
                hitSlop={10}
                accessibilityLabel="Close offline demo prompt"
              >
                <Ionicons name="close" size={20} color={colors.textMuted} />
              </Pressable>
            </View>
            <Text style={styles.demoSubtitle}>
              Enter your name to explore the app offline with sample tasks.
            </Text>

            {demoError ? (
              <Text style={styles.demoErrorText}>{demoError}</Text>
            ) : null}

            <View style={styles.inputShell}>
              <Ionicons name="person-outline" size={18} color={colors.textMuted} />
              <TextInput
                value={demoName}
                onChangeText={(text) => {
                  if (demoError) setDemoError(null);
                  setDemoName(text);
                }}
                placeholder="Your name"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="words"
                autoFocus
                maxLength={40}
                returnKeyType="done"
                onSubmitEditing={handleConfirmDemo}
                underlineColorAndroid="transparent"
                style={[styles.input, webInputReset]}
              />
            </View>

            <Pressable
              onPress={handleConfirmDemo}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.buttonPressed,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.primaryButtonText}>Continue</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxxl,
    gap: spacing.xl,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
    marginBottom: -8,
  },
  logoHeaderRow: {
    alignItems: 'center',
  },
  formStack: {
    gap: spacing.md,
  },
  headingGroup: {
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerContainer,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
    lineHeight: 18,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.successContainer,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.success,
  },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  inputShellFocused: {
    borderColor: colors.primary,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  primaryButton: {
    marginTop: spacing.xs,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: colors.onPrimary,
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  forgotLinkWrap: {
    alignSelf: 'flex-end',
    paddingVertical: 2,
  },
  forgotLink: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.outline,
  },
  dividerText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textMuted,
  },
  googleButton: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  buttonPressed: {
    opacity: 0.88,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  switchText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  switchLink: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent,
  },
  demoLinkWrap: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  demoLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  demoBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  demoScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(17, 17, 19, 0.4)',
  },
  demoCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: spacing.xl,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
    gap: spacing.md,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  demoTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  demoSubtitle: {
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 19,
    marginTop: -4,
  },
  demoErrorText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.danger,
  },
});
