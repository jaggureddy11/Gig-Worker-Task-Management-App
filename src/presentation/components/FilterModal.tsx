import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  TaskPriorityFilter,
  TaskStatusFilter,
} from '../../domain/entities/Task';
import { colors, priorityTheme, radii, spacing } from '../theme/tokens';

interface FilterModalProps {
  visible: boolean;
  initialPriority: TaskPriorityFilter;
  initialStatus: TaskStatusFilter;
  onClose: () => void;
  onApply: (priority: TaskPriorityFilter, status: TaskStatusFilter) => void;
  onClear: () => void;
}

const PRIORITY_OPTIONS: { value: TaskPriorityFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const STATUS_OPTIONS: {
  value: TaskStatusFilter;
  label: string;
  icon: 'layers-outline' | 'checkmark-circle-outline' | 'ellipse-outline';
}[] = [
  { value: 'all', label: 'All', icon: 'layers-outline' },
  { value: 'completed', label: 'Completed', icon: 'checkmark-circle-outline' },
  { value: 'pending', label: 'Pending', icon: 'ellipse-outline' },
];

export function FilterModal({
  visible,
  initialPriority,
  initialStatus,
  onClose,
  onApply,
  onClear,
}: FilterModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      {visible ? (
        <FilterSheet
          key={`${initialPriority}-${initialStatus}`}
          initialPriority={initialPriority}
          initialStatus={initialStatus}
          onClose={onClose}
          onApply={onApply}
          onClear={onClear}
        />
      ) : null}
    </Modal>
  );
}

function FilterSheet({
  initialPriority,
  initialStatus,
  onClose,
  onApply,
  onClear,
}: Omit<FilterModalProps, 'visible'>) {
  const [priority, setPriority] = useState<TaskPriorityFilter>(initialPriority);
  const [status, setStatus] = useState<TaskStatusFilter>(initialStatus);

  return (
    <View style={styles.backdrop}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.handle} />

        <View style={styles.header}>
          <Text style={styles.title}>Filters</Text>
          <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close filters">
            <Ionicons name="close" size={22} color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Priority</Text>
          <View style={styles.optionsGrid}>
            {PRIORITY_OPTIONS.map((item) => {
              const selected = priority === item.value;
              const dotColor =
                item.value === 'all' ? null : priorityTheme[item.value].color;
              return (
                <Pressable
                  key={item.value}
                  onPress={() => setPriority(item.value)}
                  style={[styles.optionCard, selected && styles.optionCardSelected]}
                >
                  {dotColor ? (
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: selected ? '#FFFFFF' : dotColor },
                      ]}
                    />
                  ) : null}
                  <Text
                    style={[
                      styles.optionText,
                      selected && styles.optionTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Status</Text>
          <View style={styles.optionsGrid}>
            {STATUS_OPTIONS.map((item) => {
              const selected = status === item.value;
              return (
                <Pressable
                  key={item.value}
                  onPress={() => setStatus(item.value)}
                  style={[styles.optionCard, selected && styles.optionCardSelected]}
                >
                  <Ionicons
                    name={item.icon}
                    size={16}
                    color={selected ? colors.onPrimary : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.optionText,
                      selected && styles.optionTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable
            onPress={() => {
              onClear();
              onClose();
            }}
            style={styles.clearBtn}
          >
            <Text style={styles.clearBtnText}>Clear</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              onApply(priority, status);
              onClose();
            }}
            style={styles.applyBtn}
          >
            <Text style={styles.applyBtnText}>Apply</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(17, 17, 19, 0.4)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? spacing.xxxl : spacing.xl,
    gap: spacing.xl,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.outlineStrong,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  optionsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  optionCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: colors.background,
  },
  optionCardSelected: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  optionTextSelected: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.sm,
  },
  clearBtn: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  applyBtn: {
    flex: 1.5,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.onPrimary,
  },
});
