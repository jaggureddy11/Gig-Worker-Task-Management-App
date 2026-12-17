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
  TaskPriority,
  TaskPriorityFilter,
  TaskStatusFilter,
} from '../../domain/entities/Task';
import {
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

const STATUS_CHIPS: { value: TaskStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Open' },
  { value: 'completed', label: 'Done' },
];

const PRIORITY_CHIPS: { value: TaskPriority; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

/**
 * Single-row unified status + priority filter strip with an expandable search bar.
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
            placeholder="Search tasks by title or notes..."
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

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {STATUS_CHIPS.map((chip) => {
          const active = statusFilter === chip.value;
          return (
            <Pressable
              key={chip.value}
              onPress={() => onStatusChange(chip.value)}
              style={[styles.chip, active && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {chip.label}
              </Text>
            </Pressable>
          );
        })}

        <View style={styles.divider} />

        {PRIORITY_CHIPS.map((chip) => {
          const active = priorityFilter === chip.value;
          const dotColor = priorityTheme[chip.value].color;
          return (
            <Pressable
              key={chip.value}
              onPress={() =>
                onPriorityChange(active ? 'all' : chip.value)
              }
              style={[styles.chip, active && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <View
                style={[
                  styles.dot,
                  { backgroundColor: active ? colors.onPrimary : dotColor },
                ]}
              />
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {chip.label}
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
    gap: spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  chipActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 18,
    backgroundColor: colors.outlineStrong,
    marginHorizontal: 4,
  },
});
