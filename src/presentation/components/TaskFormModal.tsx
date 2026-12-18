import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CreateTaskInput,
  Task,
  TaskPriority,
} from '../../domain/entities/Task';
import {
  cardElevation,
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

function toDateInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function applyDateInputValue(current: Date, value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const next = new Date(current);
  next.setFullYear(year, month, day);
  return Number.isNaN(next.getTime()) ? null : next;
}

function applyTimeInputValue(current: Date, value: string): Date | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const next = new Date(current);
  next.setHours(hours, minutes, 0, 0);
  return Number.isNaN(next.getTime()) ? null : next;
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
      {visible ? (
        <TaskFormSheet
          key={editingTask?.id ?? 'new'}
          editingTask={editingTask}
          isSaving={isSaving}
          serverError={serverError}
          isWide={isWide}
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
  isWide: boolean;
  onClose: () => void;
  onSubmit: (input: TaskFormSubmitPayload) => Promise<boolean>;
}

function TaskFormSheet({
  editingTask,
  isSaving,
  serverError,
  isWide,
  onClose,
  onSubmit,
}: TaskFormSheetProps) {
  const insets = useSafeAreaInsets();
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
  const submitLockRef = useRef(false);

  const eveningPreset = getTodayEvening();
  const isEveningToday = eveningPreset.getDate() === new Date().getDate();

  const applyPreset = (date: Date) => {
    Keyboard.dismiss();
    setPickerMode(null);
    setDueDate(date);
  };

  const togglePicker = (mode: 'date' | 'time') => {
    Keyboard.dismiss();
    setPickerMode((prev) => (prev === mode ? null : mode));
  };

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
    if (submitLockRef.current || isSaving) {
      return;
    }
    const trimmed = title.trim();
    if (trimmed.length < 2) {
      setFormError('Enter a title of at least 2 characters.');
      return;
    }
    submitLockRef.current = true;
    setFormError(null);
    try {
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
    } finally {
      submitLockRef.current = false;
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.backdrop, isWide && styles.backdropDesktop]}
    >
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

        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>
            {editingTask ? 'Edit task' : 'New task'}
          </Text>
          <Pressable
            onPress={onClose}
            hitSlop={10}
            style={styles.closeBtn}
            accessibilityLabel="Close task modal"
          >
            <Ionicons name="close" size={20} color={colors.textMuted} />
          </Pressable>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.formBody}
        >
          {formError || serverError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={styles.errorBannerText}>{formError || serverError}</Text>
            </View>
          ) : null}

          <View style={styles.textBlock}>
            <TextInput
              value={title}
              onChangeText={(next) => {
                if (formError) setFormError(null);
                setTitle(next);
              }}
              placeholder="What needs to be done?"
              placeholderTextColor={colors.textMuted}
              underlineColorAndroid="transparent"
              style={[styles.titleInput, webInputReset]}
              maxLength={100}
              autoFocus={!editingTask}
              returnKeyType="next"
            />
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Add notes"
              placeholderTextColor={colors.textMuted}
              underlineColorAndroid="transparent"
              style={[styles.notesInput, webInputReset]}
              multiline
              maxLength={500}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.sectionRow}>
            <Text style={styles.sectionLabel}>Priority</Text>
            <View style={styles.prioritySegmented}>
              {PRIORITIES.map((item) => {
                const selected = priority === item;
                const theme = priorityTheme[item];
                return (
                  <Pressable
                    key={item}
                    onPress={() => setPriority(item)}
                    android_ripple={{ color: 'rgba(24, 24, 27, 0.06)' }}
                    style={[
                      styles.priorityPill,
                      selected && { backgroundColor: theme.background },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <View
                      style={[styles.priorityDot, { backgroundColor: theme.color }]}
                    />
                    <Text
                      style={[
                        styles.priorityText,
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

          <View style={styles.sectionBlock}>
            <View style={styles.dueHeaderRow}>
              <Text style={styles.sectionLabel}>Due</Text>
              <Text style={styles.dueSummaryText}>
                {formatDueDate(dueDate.getTime())}
              </Text>
            </View>

            <View style={styles.presetsRow}>
              <Pressable
                onPress={() => applyPreset(getDefaultDueDate())}
                style={styles.presetChip}
              >
                <Text style={styles.presetText}>In 2 hrs</Text>
              </Pressable>
              <Pressable
                onPress={() => applyPreset(eveningPreset)}
                style={styles.presetChip}
              >
                <Text style={styles.presetText}>
                  {isEveningToday ? 'Tonight 6 PM' : 'Tomorrow 6 PM'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => applyPreset(getTomorrowMorning())}
                style={styles.presetChip}
              >
                <Text style={styles.presetText}>Tomorrow 9 AM</Text>
              </Pressable>
            </View>

            {Platform.OS !== 'web' ? (
              <View style={styles.pickerRow}>
                <Pressable
                  onPress={() => togglePicker('date')}
                  style={[
                    styles.pickerChip,
                    pickerMode === 'date' && styles.pickerChipActive,
                  ]}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={15}
                    color={colors.textPrimary}
                  />
                  <Text style={styles.pickerChipText}>Pick date</Text>
                </Pressable>
                <Pressable
                  onPress={() => togglePicker('time')}
                  style={[
                    styles.pickerChip,
                    pickerMode === 'time' && styles.pickerChipActive,
                  ]}
                >
                  <Ionicons
                    name="time-outline"
                    size={15}
                    color={colors.textPrimary}
                  />
                  <Text style={styles.pickerChipText}>Pick time</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.webPickerRow}>
                <View style={styles.webFieldWrap}>
                  {React.createElement('input', {
                    type: 'date',
                    'aria-label': 'Due date',
                    value: toDateInputValue(dueDate),
                    onChange: (event: { target: { value: string } }) => {
                      const next = applyDateInputValue(dueDate, event.target.value);
                      if (next) {
                        setDueDate(next);
                      }
                    },
                    style: {
                      width: '100%',
                      height: 40,
                      padding: '0 10px',
                      borderRadius: 12,
                      border: `1px solid ${colors.outline}`,
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      fontSize: 13.5,
                      fontWeight: 600,
                      fontFamily: 'inherit',
                      boxSizing: 'border-box',
                      outline: 'none',
                    },
                  })}
                </View>
                <View style={styles.webFieldWrap}>
                  {React.createElement('input', {
                    type: 'time',
                    'aria-label': 'Due time',
                    value: toTimeInputValue(dueDate),
                    onChange: (event: { target: { value: string } }) => {
                      const next = applyTimeInputValue(dueDate, event.target.value);
                      if (next) {
                        setDueDate(next);
                      }
                    },
                    style: {
                      width: '100%',
                      height: 40,
                      padding: '0 10px',
                      borderRadius: 12,
                      border: `1px solid ${colors.outline}`,
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      fontSize: 13.5,
                      fontWeight: 600,
                      fontFamily: 'inherit',
                      boxSizing: 'border-box',
                      outline: 'none',
                    },
                  })}
                </View>
              </View>
            )}

            {pickerMode !== null && Platform.OS !== 'web' ? (
              <View style={styles.nativePickerWrap}>
                {Platform.OS === 'ios' ? (
                  <View style={styles.iosPickerBar}>
                    <Text style={styles.iosPickerLabel}>
                      {pickerMode === 'date' ? 'Select date' : 'Select time'}
                    </Text>
                    <Pressable
                      onPress={() => setPickerMode(null)}
                      hitSlop={8}
                    >
                      <Text style={styles.iosPickerDone}>Done</Text>
                    </Pressable>
                  </View>
                ) : null}
                <DateTimePicker
                  key={pickerMode}
                  value={dueDate}
                  mode={pickerMode}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  themeVariant={Platform.OS === 'ios' ? 'light' : undefined}
                  textColor={Platform.OS === 'ios' ? colors.textPrimary : undefined}
                  onChange={handlePickerChange}
                />
              </View>
            ) : null}
          </View>

          {editingTask ? (
            <>
              <View style={styles.divider} />
              <View style={styles.completedRow}>
                <Text style={styles.sectionLabel}>Completed</Text>
                <Switch
                  value={completed}
                  onValueChange={setCompleted}
                  trackColor={{ false: colors.outlineStrong, true: colors.accent }}
                  thumbColor={colors.surface}
                />
              </View>
            </>
          ) : null}
        </ScrollView>

        <Pressable
          onPress={handleSave}
          android_ripple={{ color: 'rgba(255, 255, 255, 0.16)' }}
          style={({ pressed }) => [
            styles.saveBtn,
            pressed && styles.saveBtnPressed,
            isSaving && styles.btnDisabled,
          ]}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={colors.onPrimary} />
          ) : (
            <Text style={styles.saveBtnText}>
              {editingTask ? 'Save changes' : 'Add task'}
            </Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
    backgroundColor: 'rgba(17, 17, 19, 0.36)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  sheetDesktop: {
    borderRadius: 24,
    maxWidth: 520,
    maxHeight: '84%',
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.outlineStrong,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textMuted,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formBody: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerContainer,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radii.md,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
  },
  textBlock: {
    gap: 6,
  },
  titleInput: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textPrimary,
    paddingVertical: 4,
    letterSpacing: -0.3,
  },
  notesInput: {
    fontSize: 14.5,
    color: colors.textSecondary,
    minHeight: 44,
    paddingVertical: 4,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#F2F0EB',
  },
  sectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  prioritySegmented: {
    flexDirection: 'row',
    gap: 6,
  },
  priorityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.background,
  },
  priorityDot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
  },
  priorityText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  dueHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dueSummaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.background,
  },
  presetText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pickerChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  pickerChipActive: {
    backgroundColor: colors.surfaceSubtle,
  },
  pickerChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  webPickerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  webFieldWrap: {
    flex: 1,
  },
  nativePickerWrap: {
    backgroundColor: colors.background,
    borderRadius: 14,
    paddingTop: Platform.OS === 'ios' ? 8 : 0,
    overflow: 'hidden',
  },
  iosPickerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: 4,
  },
  iosPickerLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textMuted,
  },
  iosPickerDone: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.accent,
  },
  completedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  saveBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnPressed: {
    opacity: 0.9,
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
