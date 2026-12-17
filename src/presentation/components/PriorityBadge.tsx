import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TaskPriority } from '../../domain/entities/Task';
import { priorityTheme, radii, spacing } from '../theme/tokens';

interface PriorityBadgeProps {
  priority: TaskPriority;
  compact?: boolean;
}

export function PriorityBadge({ priority, compact = false }: PriorityBadgeProps) {
  const theme = priorityTheme[priority];

  return (
    <View
      style={[
        styles.badge,
        compact && styles.badgeCompact,
        { backgroundColor: theme.background, borderColor: theme.border },
      ]}
    >
      <Ionicons name={theme.icon} size={compact ? 11 : 12} color={theme.color} />
      <Text style={[styles.label, compact && styles.labelCompact, { color: theme.color }]}>
        {theme.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  badgeCompact: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 11,
  },
});
