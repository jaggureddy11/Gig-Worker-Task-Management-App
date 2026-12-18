import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Task } from '../../domain/entities/Task';
import { isTaskOverdue } from '../../domain/usecases/taskRules';
import { cardElevation, colors, radii, spacing } from '../theme/tokens';
import { formatDueDate } from '../utils/dateFormat';

interface AlertsModalProps {
  visible: boolean;
  urgentTasks: Task[];
  onClose: () => void;
  onSelectTask: (task: Task) => void;
  onFilterHighPriority: () => void;
}

/**
 * Clean shift reminders sheet surfacing overdue and high-priority upcoming tasks.
 */
export function AlertsModal({
  visible,
  urgentTasks,
  onClose,
  onSelectTask,
  onFilterHighPriority,
}: AlertsModalProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const isWide = windowWidth >= 768;

  return (
    <Modal
      visible={visible}
      animationType={isWide ? 'fade' : 'slide'}
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, isWide && styles.backdropDesktop]}>
        <Pressable style={styles.scrim} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            isWide
              ? [styles.sheetDesktop, cardElevation(2)]
              : { paddingBottom: Math.max(insets.bottom, spacing.lg) + 6 },
          ]}
        >
          {!isWide ? <View style={styles.handle} /> : null}

          <View style={styles.header}>
            <Text style={styles.title}>Alerts</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close alerts">
              <Ionicons name="close" size={22} color={colors.textPrimary} />
            </Pressable>
          </View>

          {urgentTasks.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="checkmark-circle-outline" size={30} color={colors.success} />
              <Text style={styles.emptyTitle}>All clear</Text>
              <Text style={styles.emptySubtitle}>
                Nothing overdue or high priority right now.
              </Text>
            </View>
          ) : (
            <>
              <ScrollView
                style={styles.listScroll}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
              >
                {urgentTasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  return (
                    <Pressable
                      key={task.id}
                      onPress={() => {
                        onClose();
                        onSelectTask(task);
                      }}
                      style={styles.alertRow}
                    >
                      <View
                        style={[
                          styles.statusDot,
                          { backgroundColor: overdue ? colors.danger : colors.accent },
                        ]}
                      />
                      <View style={styles.alertInfo}>
                        <Text style={styles.alertTitle} numberOfLines={1}>
                          {task.title}
                        </Text>
                        <Text style={[styles.alertMeta, overdue && styles.alertMetaOverdue]}>
                          {overdue
                            ? `Overdue · ${formatDueDate(task.dueDate)}`
                            : `High priority · ${formatDueDate(task.dueDate)}`}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Pressable
                onPress={() => {
                  onClose();
                  onFilterHighPriority();
                }}
                style={styles.filterCta}
              >
                <Text style={styles.filterCtaText}>View High Priority Tasks</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdropDesktop: {
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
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
    maxHeight: '75%',
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.lg,
  },
  sheetDesktop: {
    borderRadius: 24,
    maxWidth: 480,
    maxHeight: '78%',
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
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
  emptyBox: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.xs,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 4,
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 19,
  },
  listScroll: {
    maxHeight: 280,
  },
  listContent: {
    gap: spacing.sm,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: '#EAE8E3',
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: radii.pill,
  },
  alertInfo: {
    flex: 1,
    gap: 2,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  alertMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  alertMetaOverdue: {
    color: colors.danger,
  },
  filterCta: {
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterCtaText: {
    color: colors.onPrimary,
    fontSize: 14.5,
    fontWeight: '700',
  },
});
