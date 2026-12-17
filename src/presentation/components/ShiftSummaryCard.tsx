import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TaskStatusFilter, TaskSummary } from '../../domain/entities/Task';
import { cardElevation, colors, radii, spacing } from '../theme/tokens';

interface ShiftSummaryCardProps {
  summary: TaskSummary;
  activeStatus: TaskStatusFilter;
  onSelectStatus: (status: TaskStatusFilter) => void;
}

/**
 * Compact, interactive 2-card productivity summary. Tapping either card
 * toggles filtering to Pending or Completed tasks.
 */
export function ShiftSummaryCard({
  summary,
  activeStatus,
  onSelectStatus,
}: ShiftSummaryCardProps) {
  const completionPct =
    summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;

  const pendingSelected = activeStatus === 'pending';
  const completedSelected = activeStatus === 'completed';

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => onSelectStatus(pendingSelected ? 'all' : 'pending')}
        style={({ pressed }) => [
          styles.statCard,
          cardElevation(1),
          pendingSelected && styles.statCardSelected,
          pressed && styles.cardPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Filter pending tasks"
      >
        <View style={styles.cardHeader}>
          <Text style={styles.label}>Pending</Text>
          <View style={[styles.iconBadge, styles.pendingBadge]}>
            <Ionicons name="time-outline" size={15} color={colors.accent} />
          </View>
        </View>

        <View style={styles.metricRow}>
          <Text style={styles.count}>{summary.pending}</Text>
          <Text style={styles.subMeta} numberOfLines={1}>
            {summary.overduePending > 0
              ? `${summary.overduePending} overdue`
              : summary.highPriorityPending > 0
                ? `${summary.highPriorityPending} urgent`
                : `of ${summary.total}`}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => onSelectStatus(completedSelected ? 'all' : 'completed')}
        style={({ pressed }) => [
          styles.statCard,
          cardElevation(1),
          completedSelected && styles.statCardSelected,
          pressed && styles.cardPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Filter completed tasks"
      >
        <View style={styles.cardHeader}>
          <Text style={styles.label}>Completed</Text>
          <View style={[styles.iconBadge, styles.doneBadge]}>
            <Ionicons name="checkmark" size={15} color={colors.success} />
          </View>
        </View>

        <View style={styles.metricRow}>
          <Text style={styles.count}>{summary.completed}</Text>
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${completionPct}%` }]} />
            </View>
            <Text style={styles.pctText}>{completionPct}%</Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    gap: 8,
  },
  statCardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FFFDFB',
  },
  cardPressed: {
    opacity: 0.9,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  iconBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingBadge: {
    backgroundColor: colors.primaryContainer,
  },
  doneBadge: {
    backgroundColor: colors.successContainer,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  count: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },
  subMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  progressWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: 96,
  },
  progressTrack: {
    flex: 1,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.success,
  },
  pctText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.textSecondary,
  },
});
