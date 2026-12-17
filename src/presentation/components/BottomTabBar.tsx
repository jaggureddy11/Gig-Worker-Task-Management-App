import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, spacing } from '../theme/tokens';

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
 * Minimalist 4-item bottom bar with an elevated Add action pill.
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
        <Pressable
          onPress={onSelectHome}
          style={styles.tabItem}
          accessibilityRole="button"
          accessibilityState={{ selected: activeTab === 'home' }}
        >
          <Ionicons
            name={activeTab === 'home' ? 'home' : 'home-outline'}
            size={21}
            color={activeTab === 'home' ? colors.primary : colors.textMuted}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'home' && styles.tabLabelActive,
            ]}
          >
            Home
          </Text>
        </Pressable>

        <Pressable
          onPress={onOpenAdd}
          style={styles.addItem}
          accessibilityRole="button"
          accessibilityLabel="Add task"
        >
          <View style={styles.addPill}>
            <Ionicons name="add" size={22} color={colors.onPrimary} />
          </View>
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
              size={20}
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
            size={21}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    paddingTop: spacing.xs,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  addItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  addPill: {
    width: 48,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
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
});
