import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';
import { Task } from '../../domain/entities/Task';
import { NotificationScheduler } from '../../domain/services/NotificationScheduler';

const REMINDER_CHANNEL_ID = 'gig-reminders';

if (Platform.OS !== 'web') {
  try {
    setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    // Ignore handler setup failure on unsupported runtimes.
  }
}

export async function ensureNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  try {
    await setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: 'Task Reminders',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 120, 200],
      lightColor: '#EA580C',
    });
  } catch {
    // Channel setup is best-effort in Expo Go / older Android versions.
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    try {
      if (typeof globalThis.Notification === 'undefined') {
        return false;
      }
      if (globalThis.Notification.permission === 'granted') {
        return true;
      }
      if (globalThis.Notification.permission === 'denied') {
        return false;
      }
      const result = await globalThis.Notification.requestPermission();
      return result === 'granted';
    } catch {
      return false;
    }
  }

  try {
    await ensureNotificationChannel();
    const { status: existingStatus } = await getPermissionsAsync();
    if (existingStatus === 'granted') {
      return true;
    }
    const { status } = await requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function hasNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return (
      typeof globalThis.Notification !== 'undefined' &&
      globalThis.Notification.permission === 'granted'
    );
  }
  try {
    const { status } = await getPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function cancelTaskReminder(taskId: string): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    await cancelScheduledNotificationAsync(taskId);
  } catch {
    // No-op if not scheduled.
  }
}

export async function scheduleTaskReminder(task: Task): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  await cancelTaskReminder(task.id);

  if (task.completed || task.dueDate <= Date.now()) {
    return;
  }

  const granted = await hasNotificationPermission();
  if (!granted) {
    return;
  }

  try {
    await ensureNotificationChannel();
    await scheduleNotificationAsync({
      identifier: task.id,
      content: {
        title: task.title,
        body:
          task.description.trim().length > 0
            ? task.description
            : `Due now · ${task.priority.toUpperCase()} priority`,
        data: { taskId: task.id },
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: new Date(task.dueDate),
        channelId: Platform.OS === 'android' ? REMINDER_CHANNEL_ID : undefined,
      },
    });
  } catch {
    // Ignore scheduling failure on unsupported environments.
  }
}

export async function syncTaskReminders(tasks: Task[]): Promise<void> {
  if (Platform.OS === 'web' || tasks.length === 0) {
    return;
  }
  const granted = await hasNotificationPermission();
  if (!granted) {
    return;
  }
  await Promise.all(tasks.map((task) => scheduleTaskReminder(task)));
}

export const notificationScheduler: NotificationScheduler = {
  hasPermission: hasNotificationPermission,
  requestPermission: requestNotificationPermission,
  scheduleTaskReminder,
  cancelTaskReminder,
  syncTaskReminders,
};
