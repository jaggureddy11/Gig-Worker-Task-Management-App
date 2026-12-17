import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../theme/tokens';

interface EmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
}

export function EmptyState({
  hasFilters,
  onClearFilters,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons
          name={hasFilters ? 'funnel-outline' : 'checkmark-done-outline'}
          size={26}
          color={colors.textSecondary}
        />
      </View>

      <Text style={styles.title}>
        {hasFilters ? 'No matching tasks' : 'No tasks yet'}
      </Text>
      <Text style={styles.subtitle}>
        {hasFilters
          ? 'Try clearing your status, priority, or search filters.'
          : 'Tap + New Task below to schedule your next delivery or errand.'}
      </Text>

      {hasFilters ? (
        <Pressable
          onPress={onClearFilters}
          style={styles.cta}
          accessibilityRole="button"
        >
          <Ionicons name="refresh-outline" size={16} color={colors.onPrimary} />
          <Text style={styles.ctaText}>Reset Filters</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outline,
    gap: spacing.sm,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 260,
  },
  cta: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 11,
    borderRadius: radii.pill,
  },
  ctaText: {
    color: colors.onPrimary,
    fontSize: 13.5,
    fontWeight: '700',
  },
});
