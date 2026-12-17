import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TaskPriority } from '../../domain/entities/Task';
import { colors, priorityTheme, radii } from '../theme/tokens';

interface PriorityBadgeProps {
  priority: TaskPriority;
  compact?: boolean;
}

/**
 * Quiet dot + text priority indicator avoiding colorful pill clutter.
 */
export function PriorityBadge({ priority, compact = false }: PriorityBadgeProps) {
  const theme = priorityTheme[priority];

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.dot,
          compact && styles.dotCompact,
          { backgroundColor: theme.color },
        ]}
      />
      <Text
        style={[
          styles.label,
          compact && styles.labelCompact,
          { color: priority === 'low' ? colors.textMuted : theme.color },
        ]}
      >
        {theme.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
  },
  dotCompact: {
    width: 6,
    height: 6,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  labelCompact: {
    fontSize: 12,
  },
});
