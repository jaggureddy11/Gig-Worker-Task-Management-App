import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  TaskPriorityFilter,
  TaskStatusFilter,
} from '../../domain/entities/Task';
import {
  cardElevation,
  colors,
  priorityTheme,
  radii,
  spacing,
  webInputReset,
} from '../theme/tokens';

interface FilterBarProps {
  statusFilter: TaskStatusFilter;
  priorityFilter: TaskPriorityFilter;
  searchQuery: string;
  searchOpen: boolean;
  onStatusChange: (status: TaskStatusFilter) => void;
  onPriorityChange: (priority: TaskPriorityFilter) => void;
  onSearchChange: (query: string) => void;
}

const STATUS_OPTIONS: { value: TaskStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Incomplete' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITY_OPTIONS: { value: TaskPriorityFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

/**
 * Calm segmented status bar paired with borderless priority tabs and
 * an on-demand search bar.
 */
export function FilterBar({
  statusFilter,
  priorityFilter,
  searchQuery,
  searchOpen,
  onStatusChange,
  onPriorityChange,
  onSearchChange,
}: FilterBarProps) {
  return (
    <View style={styles.wrapper}>
      {searchOpen || searchQuery.length > 0 ? (
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={17} color={colors.textMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholder="Search tasks..."
            placeholderTextColor={colors.textMuted}
            underlineColorAndroid="transparent"
            style={[styles.searchInput, webInputReset]}
            returnKeyType="search"
            autoFocus={searchOpen && searchQuery.length === 0}
            accessibilityLabel="Search tasks"
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => onSearchChange('')}
              hitSlop={10}
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={17} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={styles.segmentedTrack}>
        {STATUS_OPTIONS.map((option) => {
          const active = statusFilter === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onStatusChange(option.value)}
              style={[
                styles.segmentItem,
                active && [styles.segmentItemActive, cardElevation(1)],
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.segmentText,
                  active && styles.segmentTextActive,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.priorityRow}
      >
        {PRIORITY_OPTIONS.map((option) => {
          const active = priorityFilter === option.value;
          const dotColor =
            option.value === 'all' ? null : priorityTheme[option.value].color;
          return (
              <Pressable
                key={option.value}
                onPress={() => onPriorityChange(option.value)}
                android_ripple={{ color: 'rgba(24, 24, 27, 0.06)' }}
                style={[styles.priorityTab, active && styles.priorityTabActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
              {dotColor ? (
                <View style={[styles.dot, { backgroundColor: dotColor }]} />
              ) : null}
              <Text
                style={[
                  styles.priorityText,
                  active && styles.priorityTextActive,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  segmentedTrack: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSubtle,
    borderRadius: 12,
    padding: 3,
    gap: 3,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentItemActive: {
    backgroundColor: colors.surface,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priorityTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    minHeight: 32,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: '#EAE8E3',
    backgroundColor: colors.surface,
  },
  priorityTabActive: {
    backgroundColor: colors.primaryContainer,
    borderColor: '#FDBA74',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
  },
  priorityText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textMuted,
  },
  priorityTextActive: {
    color: colors.accent,
    fontWeight: '700',
  },
});
