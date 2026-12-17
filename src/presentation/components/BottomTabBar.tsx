import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cardElevation, colors, spacing } from '../theme/tokens';

export type DashboardTab = 'home' | 'profile';

interface BottomTabBarProps {
  activeTab: DashboardTab;
  onSelectHome: () => void;
  onOpenAdd: () => void;
  onSelectProfile: () => void;
}

/**
 * Clean bottom app bar with 2 top-level destinations (Tasks, Profile)
 * and a Material 3 extended "+ New Task" action button.
 */
export function BottomTabBar({
  activeTab,
  onSelectHome,
  onOpenAdd,
  onSelectProfile,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.innerRow}>
        <View style={styles.navGroup}>
          <Pressable
            onPress={onSelectHome}
            android_ripple={{ color: 'rgba(24, 24, 27, 0.08)', borderless: true }}
            style={styles.tabItem}
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === 'home' }}
          >
            <Ionicons
              name={activeTab === 'home' ? 'checkbox' : 'checkbox-outline'}
              size={20}
              color={activeTab === 'home' ? colors.primary : colors.textMuted}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === 'home' && styles.tabLabelActive,
              ]}
            >
              Tasks
            </Text>
          </Pressable>

          <Pressable
            onPress={onSelectProfile}
            android_ripple={{ color: 'rgba(24, 24, 27, 0.08)', borderless: true }}
            style={styles.tabItem}
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === 'profile' }}
          >
            <Ionicons
              name={activeTab === 'profile' ? 'person' : 'person-outline'}
              size={20}
              color={activeTab === 'profile' ? colors.primary : colors.textMuted}
            />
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

        <Pressable
          onPress={onOpenAdd}
          android_ripple={{ color: 'rgba(255, 255, 255, 0.16)' }}
          style={({ pressed }) => [
            styles.newTaskPill,
            cardElevation(2),
            pressed && styles.newTaskPillPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Add new task"
        >
          <Ionicons name="add" size={20} color={colors.onPrimary} />
          <Text style={styles.newTaskText}>New Task</Text>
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
    paddingTop: spacing.sm,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  navGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
  },
  tabItem: {
    minWidth: 64,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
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
  newTaskPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 18,
    height: 44,
    borderRadius: 16,
  },
  newTaskPillPressed: {
    opacity: 0.9,
  },
  newTaskText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.onPrimary,
  },
});
