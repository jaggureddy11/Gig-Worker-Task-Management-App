import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { requestNotificationPermission } from '../../data/notifications/notificationService';
import { useOnboardingStore } from '../store/useOnboardingStore';
import { useSplashStore } from '../store/useSplashStore';
import { cardElevation, colors, radii, spacing } from '../theme/tokens';
import { BrandLogo } from './BrandLogo';
import { OnboardingIllustration } from './OnboardingIllustration';

const USE_NATIVE = Platform.OS !== 'web';

/**
 * Two-step Google Tasks-inspired onboarding flow:
 * 1) Welcome to Gig. (shared-logo morph target from Splash)
 * 2) Notification reminder primer requesting system notification permission.
 */
export function OnboardingScreen() {
  const router = useRouter();
  const completeOnboarding = useOnboardingStore((s) => s.completeOnboarding);
  const phase = useSplashStore((s) => s.phase);
  const setPhase = useSplashStore((s) => s.setPhase);
  const registerMeasureTarget = useSplashStore((s) => s.registerMeasureTarget);

  const [step, setStep] = useState<0 | 1>(0);
  const [isRequesting, setIsRequesting] = useState(false);

  const logoSlotRef = useRef<React.ComponentRef<typeof View>>(null);

  const [introOpacity] = useState(() =>
    new Animated.Value(phase === 'done' ? 1 : 0)
  );
  const [introTranslateY] = useState(() =>
    new Animated.Value(phase === 'done' ? 0 : 14)
  );
  const [slideOpacity] = useState(() => new Animated.Value(1));
  const [slideTranslateX] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (step !== 0) {
      registerMeasureTarget(null);
      return;
    }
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
  }, [step, registerMeasureTarget]);

  useEffect(() => {
    if (phase === 'intro') {
      return;
    }
    Animated.parallel([
      Animated.timing(introOpacity, {
        toValue: 1,
        duration: 420,
        delay: phase === 'morphing' ? 120 : 0,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      }),
      Animated.timing(introTranslateY, {
        toValue: 0,
        duration: 460,
        delay: phase === 'morphing' ? 120 : 0,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: USE_NATIVE,
      }),
    ]).start();
  }, [phase, introOpacity, introTranslateY]);

  const transitionToStep = (nextStep: 0 | 1) => {
    if (nextStep === step) {
      return;
    }
    // Ensure splash overlay never lingers on step 2 if user taps Next early.
    if (nextStep === 1 && phase !== 'done') {
      setPhase('done');
    }

    const direction = nextStep > step ? 1 : -1;
    Animated.timing(slideOpacity, {
      toValue: 0,
      duration: 150,
      easing: Easing.out(Easing.quad),
      useNativeDriver: USE_NATIVE,
    }).start(() => {
      slideTranslateX.setValue(direction * 24);
      setStep(nextStep);
      Animated.parallel([
        Animated.timing(slideOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE,
        }),
        Animated.timing(slideTranslateX, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE,
        }),
      ]).start();
    });
  };

  const handleGotIt = async () => {
    setIsRequesting(true);
    try {
      await requestNotificationPermission();
      await completeOnboarding();
      router.replace('/(auth)/login');
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.stageScroll}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <Animated.View
            style={[
              styles.slideContent,
              {
                opacity: slideOpacity,
                transform: [{ translateX: slideTranslateX }],
              },
            ]}
          >
            {step === 0 ? (
              <>
                <Animated.View
                  style={{
                    opacity: introOpacity,
                    transform: [{ translateY: introTranslateY }],
                  }}
                >
                  <OnboardingIllustration variant="welcome" />
                </Animated.View>

                <View style={styles.textBlock}>
                  <Animated.Text
                    style={[
                      styles.welcomeKicker,
                      {
                        opacity: introOpacity,
                        transform: [{ translateY: introTranslateY }],
                      },
                    ]}
                  >
                    Welcome to
                  </Animated.Text>

                  <View
                    ref={logoSlotRef}
                    collapsable={false}
                    style={[
                      styles.logoSlot,
                      { opacity: phase === 'done' ? 1 : 0 },
                    ]}
                  >
                    <BrandLogo size="md" />
                  </View>

                  <Animated.Text
                    style={[
                      styles.bodyCopy,
                      {
                        opacity: introOpacity,
                        transform: [{ translateY: introTranslateY }],
                      },
                    ]}
                  >
                    Keep track of important tasks and shifts you need to get done in one place
                  </Animated.Text>
                </View>
              </>
            ) : (
              <>
                <OnboardingIllustration variant="notifications" />

                <View style={styles.textBlock}>
                  <Text style={styles.heading}>Don&apos;t miss a thing</Text>
                  <Text style={styles.bodyCopy}>
                    Add a date or time to your tasks to get notified
                  </Text>
                  <Text style={styles.permissionNote}>
                    Reminders require notification permission. You can change this anytime in
                    your device settings.
                  </Text>
                </View>

                <Pressable
                  onPress={handleGotIt}
                  disabled={isRequesting}
                  style={({ pressed }) => [
                    styles.gotItButton,
                    cardElevation(1),
                    pressed && styles.buttonPressed,
                    isRequesting && styles.buttonDisabled,
                  ]}
                  accessibilityRole="button"
                >
                  {isRequesting ? (
                    <ActivityIndicator color={colors.onPrimary} size="small" />
                  ) : (
                    <Text style={styles.gotItText}>Got it</Text>
                  )}
                </Pressable>
              </>
            )}
          </Animated.View>
        </ScrollView>

        <Animated.View style={[styles.bottomBar, { opacity: introOpacity }]}>
          <View style={styles.sideSlot} />

          <View style={styles.dotsRow}>
            <Pressable
              onPress={() => transitionToStep(0)}
              hitSlop={10}
              accessibilityLabel="Welcome step"
            >
              <View style={[styles.dot, step === 0 && styles.dotActive]} />
            </Pressable>
            <Pressable
              onPress={() => transitionToStep(1)}
              hitSlop={10}
              accessibilityLabel="Notifications step"
            >
              <View style={[styles.dot, step === 1 && styles.dotActive]} />
            </Pressable>
          </View>

          <View style={styles.sideSlot}>
            {step === 0 ? (
              <Pressable
                onPress={() => transitionToStep(1)}
                hitSlop={12}
                style={styles.nextBtn}
                accessibilityRole="button"
                accessibilityLabel="Next"
              >
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={colors.textPrimary}
                />
              </Pressable>
            ) : null}
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  stageScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  slideContent: {
    alignItems: 'center',
    gap: spacing.xl,
  },
  textBlock: {
    alignItems: 'center',
    gap: 10,
    maxWidth: 310,
  },
  welcomeKicker: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.2,
  },
  logoSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  heading: {
    fontSize: 27,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  bodyCopy: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  permissionNote: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 2,
  },
  gotItButton: {
    minWidth: 140,
    height: 48,
    paddingHorizontal: spacing.xxl,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gotItText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
  },
  sideSlot: {
    width: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.outlineStrong,
  },
  dotActive: {
    width: 20,
    backgroundColor: colors.accent,
  },
  nextBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
