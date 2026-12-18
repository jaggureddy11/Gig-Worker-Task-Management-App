import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cardElevation, colors, radii, spacing } from '../theme/tokens';

export type DashboardTab = 'home' | 'profile';

interface BottomTabBarProps {
  activeTab: DashboardTab;
  highlightAdd?: boolean;
  onSelectHome: () => void;
  onOpenAdd: () => void;
  onSelectProfile: () => void;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * Symmetrical bottom navigation bar with Material 3 active indicator pills
 * for Tasks and Profile flanking a centered Signal Tangerine add button.
 */
export function BottomTabBar({
  activeTab,
  highlightAdd = false,
  onSelectHome,
  onOpenAdd,
  onSelectProfile,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [pulseScale] = useState(() => new Animated.Value(1));
  const [pulseOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!highlightAdd) {
      pulseScale.setValue(1);
      pulseOpacity.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulseScale, {
            toValue: 1.42,
            duration: 1200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(pulseScale, {
            toValue: 1,
            duration: 0,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
        Animated.sequence([
          Animated.timing(pulseOpacity, {
            toValue: 0.55,
            duration: 160,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0,
            duration: 1040,
            easing: Easing.out(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      ])
    );
    loop.start();

    return () => {
      loop.stop();
    };
  }, [highlightAdd, pulseScale, pulseOpacity]);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync();
    }
  };

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
      <View style={styles.innerRow}>
        <Pressable
          onPress={() => {
            triggerHaptic();
            onSelectHome();
          }}
          android_ripple={{ color: 'rgba(24, 24, 27, 0.08)', borderless: true }}
          style={styles.tabItem}
          accessibilityRole="button"
          accessibilityState={{ selected: activeTab === 'home' }}
        >
          <View
            style={[
              styles.iconPill,
              activeTab === 'home' && styles.iconPillActive,
            ]}
          >
            <Ionicons
              name={activeTab === 'home' ? 'checkbox' : 'checkbox-outline'}
              size={20}
              color={activeTab === 'home' ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'home' && styles.tabLabelActive,
            ]}
          >
            Tasks
          </Text>
        </Pressable>

        <View style={styles.centerSlot}>
          {highlightAdd ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.pulseHalo,
                {
                  opacity: pulseOpacity,
                  transform: [{ scale: pulseScale }],
                },
              ]}
            />
          ) : null}
          <Pressable
            onPress={() => {
              triggerHaptic();
              onOpenAdd();
            }}
            android_ripple={{ color: 'rgba(255, 255, 255, 0.22)' }}
            style={({ pressed }) => [
              styles.addFab,
              cardElevation(2),
              pressed && styles.addFabPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Add new task"
          >
            <Ionicons name="add" size={26} color={colors.onPrimary} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            triggerHaptic();
            onSelectProfile();
          }}
          android_ripple={{ color: 'rgba(24, 24, 27, 0.08)', borderless: true }}
          style={styles.tabItem}
          accessibilityRole="button"
          accessibilityState={{ selected: activeTab === 'profile' }}
        >
          <View
            style={[
              styles.iconPill,
              activeTab === 'profile' && styles.iconPillActive,
            ]}
          >
            <Ionicons
              name={activeTab === 'profile' ? 'person' : 'person-outline'}
              size={20}
              color={activeTab === 'profile' ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'profile' && styles.tabLabelActive,
            ]}
          >
            Profile
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: '#EAE8E3',
    paddingTop: 6,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
  },
  tabItem: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  iconPill: {
    width: 54,
    height: 30,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: colors.surfaceSubtle,
  },
  tabLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  centerSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  pulseHalo: {
    position: 'absolute',
    width: 54,
    height: 44,
    borderRadius: 16,
    backgroundColor: colors.accent,
  },
  addFab: {
    width: 54,
    height: 44,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addFabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
});
