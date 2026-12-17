import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TaskStatusFilter, TaskSummary } from '../../domain/entities/Task';
import { colors, radii, spacing } from '../theme/tokens';

interface ShiftSummaryCardProps {
  summary: TaskSummary;
  activeStatus: TaskStatusFilter;
  onSelectStatus: (status: TaskStatusFilter) => void;
  onOpenAlerts: () => void;
}

/**
 * Compact, single-row shift metrics strip replacing bulky stat boxes so tasks
 * remain the visual centerpiece of the Home screen.
 */
export function ShiftSummaryCard({
  summary,
  activeStatus,
  onSelectStatus,
  onOpenAlerts,
}: ShiftSummaryCardProps) {
  const completionPct =
    summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;
  const urgentCount = summary.overduePending + summary.highPriorityPending;

  return (
    <View style={styles.strip}>
      <Pressable
        onPress={() =>
          onSelectStatus(activeStatus === 'pending' ? 'all' : 'pending')
        }
        style={[
          styles.metricBtn,
          activeStatus === 'pending' && styles.metricBtnActive,
        ]}
        accessibilityRole="button"
      >
        <Text style={styles.metricValue}>{summary.pending}</Text>
        <Text style={styles.metricLabel}>Open</Text>
      </Pressable>

      <View style={styles.vDivider} />

      <Pressable
        onPress={() =>
          onSelectStatus(activeStatus === 'completed' ? 'all' : 'completed')
        }
        style={[
          styles.metricBtn,
          activeStatus === 'completed' && styles.metricBtnActive,
        ]}
        accessibilityRole="button"
      >
        <Text style={[styles.metricValue, styles.doneValue]}>
          {summary.completed}
        </Text>
        <Text style={styles.metricLabel}>Done</Text>
      </Pressable>

      <View style={styles.vDivider} />

      <Pressable
        onPress={urgentCount > 0 ? onOpenAlerts : undefined}
        style={styles.progressSlot}
        accessibilityRole={urgentCount > 0 ? 'button' : 'text'}
      >
        {summary.overduePending > 0 ? (
          <View style={styles.urgentPill}>
            <Ionicons name="alert-circle" size={13} color={colors.danger} />
            <Text style={styles.urgentText}>
              {summary.overduePending} overdue
            </Text>
          </View>
        ) : summary.highPriorityPending > 0 ? (
          <View style={styles.highPill}>
            <View style={styles.highDot} />
            <Text style={styles.highText}>
              {summary.highPriorityPending} urgent
            </Text>
          </View>
        ) : (
          <View style={styles.pctRow}>
            <View style={styles.miniTrack}>
              <View style={[styles.miniFill, { width: `${completionPct}%` }]} />
            </View>
            <Text style={styles.pctLabel}>{completionPct}%</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE8E3',
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
  },
  metricBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 4,
    borderRadius: 10,
  },
  metricBtnActive: {
    backgroundColor: '#FAF8F5',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  doneValue: {
    color: colors.success,
  },
  metricLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  vDivider: {
    width: 1,
    height: 22,
    backgroundColor: colors.outline,
  },
  progressSlot: {
    flex: 1.25,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  urgentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.dangerContainer,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  urgentText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.danger,
  },
  highPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  highDot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  highText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.accent,
  },
  pctRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  miniTrack: {
    flex: 1,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.success,
  },
  pctLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.textSecondary,
  },
});
