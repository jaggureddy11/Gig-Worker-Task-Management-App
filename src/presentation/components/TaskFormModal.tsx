import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  CreateTaskInput,
  Task,
  TaskPriority,
} from '../../domain/entities/Task';
import {
  colors,
  priorityTheme,
  radii,
  spacing,
  webInputReset,
} from '../theme/tokens';
import { formatDueDate } from '../utils/dateFormat';

export interface TaskFormSubmitPayload extends CreateTaskInput {
  completed?: boolean;
}

interface TaskFormModalProps {
  visible: boolean;
  editingTask: Task | null;
  isSaving: boolean;
  serverError?: string | null;
  onClose: () => void;
  onSubmit: (input: TaskFormSubmitPayload) => Promise<boolean>;
}

function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

function getDefaultDueDate(): Date {
  const date = new Date(Date.now() + 2 * 60 * 60 * 1000);
  date.setSeconds(0, 0);
  return date;
}

function getTodayEvening(): Date {
  const now = new Date();
  const evening = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0, 0);
  if (evening.getTime() <= Date.now()) {
    evening.setDate(evening.getDate() + 1);
  }
  return evening;
}

function getTomorrowMorning(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0, 0);
}

export function TaskFormModal({
  visible,
  editingTask,
  isSaving,
  serverError,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      {visible ? (
        <TaskFormSheet
          key={editingTask?.id ?? 'new'}
          editingTask={editingTask}
          isSaving={isSaving}
          serverError={serverError}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </Modal>
  );
}

interface TaskFormSheetProps {
  editingTask: Task | null;
  isSaving: boolean;
  serverError?: string | null;
  onClose: () => void;
  onSubmit: (input: TaskFormSubmitPayload) => Promise<boolean>;
}

function TaskFormSheet({
  editingTask,
  isSaving,
  serverError,
  onClose,
  onSubmit,
}: TaskFormSheetProps) {
  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [description, setDescription] = useState(editingTask?.description ?? '');
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? 'medium'
  );
  const [completed, setCompleted] = useState<boolean>(
    editingTask?.completed ?? false
  );
  const [dueDate, setDueDate] = useState<Date>(() =>
    editingTask ? new Date(editingTask.dueDate) : getDefaultDueDate()
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);

  const handlePickerChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setPickerMode(null);
    }
    if (event.type === 'dismissed' || !selected) {
      return;
    }

    const updated = new Date(dueDate);
    if (pickerMode === 'time') {
      updated.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    } else {
      updated.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    }
    setDueDate(updated);
  };

  const handleSave = async () => {
    const trimmed = title.trim();
    if (trimmed.length < 2) {
      setFormError('Please enter a task title (at least 2 characters).');
      return;
    }
    setFormError(null);
    const ok = await onSubmit({
      title: trimmed,
      description: description.trim(),
      dueDate: dueDate.getTime(),
      priority,
      ...(editingTask ? { completed } : {}),
    });
    if (ok) {
      onClose();
    }
  };

  return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={styles.scrim} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetTitle}>
                {editingTask ? 'Edit Task' : 'New Gig Task'}
              </Text>
              <Text style={styles.sheetSubtitle}>
                {editingTask
                  ? 'Update details, deadline, or priority'
                  : 'Schedule a delivery, errand, or shift check'}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={styles.closeBtn}
              accessibilityLabel="Close task modal"
            >
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.formBody}
          >
            {formError || serverError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.errorBannerText}>{formError || serverError}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Title *</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Pickup pharmacy parcel at Koramangala"
                placeholderTextColor={colors.textMuted}
                underlineColorAndroid="transparent"
                style={[styles.input, webInputReset]}
                maxLength={100}
                autoFocus={!editingTask}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Notes / Instructions</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Gate code, OTP contact, or equipment notes..."
                placeholderTextColor={colors.textMuted}
                underlineColorAndroid="transparent"
                style={[styles.input, styles.textArea, webInputReset]}
                multiline
                maxLength={500}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Priority</Text>
              <View style={styles.priorityRow}>
                {PRIORITIES.map((item) => {
                  const selected = priority === item;
                  const theme = priorityTheme[item];
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setPriority(item)}
                      style={[
                        styles.priorityOption,
                        selected && {
                          backgroundColor: theme.background,
                          borderColor: theme.color,
                        },
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <Ionicons
                        name={theme.icon}
                        size={16}
                        color={selected ? theme.color : colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.priorityOptionText,
                          selected && { color: theme.color, fontWeight: '700' },
                        ]}
                      >
                        {theme.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Due Date & Time</Text>
              <View style={styles.duePreviewBox}>
                <Ionicons name="time-outline" size={18} color={colors.primary} />
                <Text style={styles.duePreviewText}>
                  {formatDueDate(dueDate.getTime())}
                </Text>
              </View>

              <View style={styles.presetsRow}>
                <Pressable
                  onPress={() => setDueDate(getDefaultDueDate())}
                  style={styles.presetChip}
                >
                  <Text style={styles.presetText}>In 2 hrs</Text>
                </Pressable>
                <Pressable
                  onPress={() => setDueDate(getTodayEvening())}
                  style={styles.presetChip}
                >
                  <Text style={styles.presetText}>6:00 PM</Text>
                </Pressable>
                <Pressable
                  onPress={() => setDueDate(getTomorrowMorning())}
                  style={styles.presetChip}
                >
                  <Text style={styles.presetText}>Tomorrow 9 AM</Text>
                </Pressable>
              </View>

              {Platform.OS !== 'web' ? (
                <View style={styles.pickerTriggers}>
                  <Pressable
                    onPress={() =>
                      setPickerMode(pickerMode === 'date' ? null : 'date')
                    }
                    style={styles.pickerBtn}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color={colors.primary}
                    />
                    <Text style={styles.pickerBtnText}>Change Date</Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      setPickerMode(pickerMode === 'time' ? null : 'time')
                    }
                    style={styles.pickerBtn}
                  >
                    <Ionicons
                      name="alarm-outline"
                      size={16}
                      color={colors.primary}
                    />
                    <Text style={styles.pickerBtnText}>Change Time</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.webPickerWrapper}>
                  {React.createElement('input', {
                    type: 'datetime-local',
                    value: toDatetimeLocalValue(dueDate),
                    onChange: (event: { target: { value: string } }) => {
                      const next = new Date(event.target.value);
                      if (!Number.isNaN(next.getTime())) {
                        setDueDate(next);
                      }
                    },
                    style: {
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 12,
                      border: `1px solid ${colors.outlineStrong}`,
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      fontSize: 14,
                      fontFamily: 'inherit',
                      boxSizing: 'border-box',
                    },
                  })}
                </View>
              )}

              {pickerMode !== null && Platform.OS !== 'web' ? (
                <DateTimePicker
                  value={dueDate}
                  mode={pickerMode}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handlePickerChange}
                />
              ) : null}
            </View>

            {editingTask ? (
              <View style={styles.completedSwitchRow}>
                <Text style={styles.completedSwitchLabel}>Mark as completed</Text>
                <Switch
                  value={completed}
                  onValueChange={setCompleted}
                  trackColor={{ false: colors.outlineStrong, true: colors.accent }}
                  thumbColor={colors.surface}
                />
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.footerActions}>
            <Pressable
              onPress={onClose}
              style={styles.cancelBtn}
              disabled={isSaving}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={[styles.saveBtn, isSaving && styles.btnDisabled]}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color={colors.onPrimary} />
              ) : (
                <>
                  <Ionicons name="checkmark" size={18} color={colors.onPrimary} />
                  <Text style={styles.saveBtnText}>
                    {editingTask ? 'Save Changes' : 'Create Task'}
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: '90%',
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? spacing.xxxl : spacing.xl,
  },
  webPickerWrapper: {
    width: '100%',
  },
  completedSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  completedSwitchLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.outlineStrong,
    marginBottom: spacing.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  sheetSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formBody: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerContainer,
    padding: spacing.md,
    borderRadius: radii.md,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.outlineStrong,
    borderRadius: radii.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.textPrimary,
  },
  textArea: {
    minHeight: 86,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  priorityOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.outline,
    backgroundColor: colors.background,
  },
  priorityOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  duePreviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderRadius: radii.md,
  },
  duePreviewText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  presetChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  pickerTriggers: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  pickerBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  footerActions: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  saveBtn: {
    flex: 2,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
