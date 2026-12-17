import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Task } from '../../domain/entities/Task';
import { isTaskOverdue, TaskSection } from '../../domain/usecases/taskRules';
import { colors, priorityTheme, radii, spacing } from '../theme/tokens';
import { confirmAction } from '../utils/confirmDialog';
import { formatDueDate, formatTimeForSection } from '../utils/dateFormat';
import { PriorityBadge } from './PriorityBadge';

interface TaskCardProps {
  task: Task;
  sectionKey?: TaskSection['key'];
  isFirst?: boolean;
  isLast?: boolean;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

/**
 * Clean grouped task row inspired by Things 3 and Google Tasks.
 */
export function TaskCard({
  task,
  sectionKey,
  isFirst = true,
  isLast = true,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const overdue = isTaskOverdue(task);
  const ringColor = overdue ? colors.danger : priorityTheme[task.priority].color;

  const dueLabel = sectionKey
    ? formatTimeForSection(task.dueDate, sectionKey)
    : formatDueDate(task.dueDate);

  const handleToggle = () => {
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync();
    }
    onToggleComplete(task);
  };

  const confirmDelete = () => {
    confirmAction({
      title: 'Delete task?',
      message: `Remove "${task.title}" from your task list?`,
      confirmLabel: 'Delete',
      onConfirm: () => onDelete(task.id),
    });
  };

  return (
    <View
      style={[
        styles.rowWrapper,
        isFirst && styles.rowFirst,
        isLast && styles.rowLast,
        !isLast && styles.rowWithBorderBottom,
      ]}
    >
      <Pressable
        onPress={() => onEdit(task)}
        style={({ pressed }) => [
          styles.row,
          task.completed && styles.rowCompleted,
          pressed && styles.rowPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Edit task ${task.title}`}
      >
        <Pressable
          onPress={handleToggle}
          hitSlop={8}
          style={styles.checkboxHitArea}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: task.completed }}
          accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
        >
          <View
            style={[
              styles.circleCheck,
              !task.completed && { borderColor: ringColor },
              task.completed && styles.circleCheckDone,
            ]}
          >
            {task.completed ? (
              <Ionicons name="checkmark" size={14} color={colors.onPrimary} />
            ) : null}
          </View>
        </Pressable>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text
              style={[styles.title, task.completed && styles.titleCompleted]}
              numberOfLines={2}
            >
              {task.title}
            </Text>
            <PriorityBadge priority={task.priority} compact />
          </View>

          {task.description.length > 0 ? (
            <Text
              style={[styles.description, task.completed && styles.descriptionCompleted]}
              numberOfLines={1}
            >
              {task.description}
            </Text>
          ) : null}

          <View style={styles.metaRow}>
            <View style={styles.duePill}>
              <Ionicons
                name={overdue ? 'alert-circle-outline' : 'time-outline'}
                size={12.5}
                color={overdue ? colors.danger : colors.textMuted}
              />
              <Text style={[styles.dueText, overdue && styles.dueTextOverdue]}>
                {dueLabel}
              </Text>
            </View>

            <View style={styles.actionsRow}>
              {task.syncStatus === 'pending' ? (
                <View style={styles.syncBadge}>
                  <Ionicons name="cloud-upload-outline" size={11} color={colors.warning} />
                  <Text style={styles.syncText}>Local</Text>
                </View>
              ) : null}

              <Pressable
                onPress={confirmDelete}
                hitSlop={10}
                style={styles.deleteBtn}
                accessibilityLabel="Delete task"
              >
                <Ionicons name="trash-outline" size={15} color={colors.textMuted} />
              </Pressable>
            </View>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  rowWrapper: {
    backgroundColor: colors.surface,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#EAE8E3',
    overflow: 'hidden',
  },
  rowFirst: {
    borderTopWidth: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  rowLast: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  rowWithBorderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: '#F2F0EB',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 4,
    alignItems: 'flex-start',
  },
  rowCompleted: {
    opacity: 0.72,
  },
  rowPressed: {
    backgroundColor: '#FAF9F6',
  },
  checkboxHitArea: {
    width: 42,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleCheck: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  circleCheckDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  content: {
    flex: 1,
    gap: 4,
    paddingTop: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 20,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  descriptionCompleted: {
    color: colors.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    gap: spacing.sm,
  },
  duePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  dueText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
  dueTextOverdue: {
    color: colors.danger,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.warningContainer,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  syncText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.warning,
  },
  deleteBtn: {
    padding: 4,
    opacity: 0.65,
  },
});
