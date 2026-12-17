import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cardElevation, colors, radii, spacing } from '../theme/tokens';

export type DashboardTab = 'home' | 'profile';

interface BottomTabBarProps {
  activeTab: DashboardTab;
  hasActiveFilters: boolean;
  onSelectHome: () => void;
  onOpenAdd: () => void;
  onOpenFilters: () => void;
  onSelectProfile: () => void;
}

/**
 * Clean bottom app bar with 3 navigation tabs and a prominent Signal Tangerine
 * "+ New" action pill modeled after Google Tasks.
 */
export function BottomTabBar({
  activeTab,
  hasActiveFilters,
  onSelectHome,
  onOpenAdd,
  onOpenFilters,
  onSelectProfile,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.innerRow}>
        <View style={styles.navGroup}>
          <Pressable
            onPress={onSelectHome}
            style={styles.tabItem}
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === 'home' }}
          >
            <Ionicons
              name={activeTab === 'home' ? 'home' : 'home-outline'}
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
            onPress={onOpenFilters}
            style={styles.tabItem}
            accessibilityRole="button"
            accessibilityLabel="Open filters"
          >
            <View>
              <Ionicons
                name={hasActiveFilters ? 'funnel' : 'funnel-outline'}
                size={19}
                color={hasActiveFilters ? colors.accent : colors.textMuted}
              />
              {hasActiveFilters ? <View style={styles.filterBadgeDot} /> : null}
            </View>
            <Text
              style={[
                styles.tabLabel,
                hasActiveFilters && styles.tabLabelAccent,
              ]}
            >
              Filters
            </Text>
          </Pressable>

          <Pressable
            onPress={onSelectProfile}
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
          style={({ pressed }) => [
            styles.newTaskPill,
            cardElevation(1),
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
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  tabLabelAccent: {
    color: colors.accent,
    fontWeight: '700',
  },
  filterBadgeDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 7,
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  newTaskPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 16,
    height: 42,
    borderRadius: 14,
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
