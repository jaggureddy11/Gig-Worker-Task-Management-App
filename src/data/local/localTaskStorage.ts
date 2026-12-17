import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../../domain/entities/Task';

export type PendingMutation =
  | { type: 'upsert'; task: Task; queuedAt: number }
  | { type: 'delete'; taskId: string; queuedAt: number };

const tasksKey = (userId: string) => `@gigpulse/tasks:${userId}`;
const outboxKey = (userId: string) => `@gigpulse/outbox:${userId}`;
const demoSeededKey = (userId: string) => `@gigpulse/demo_seeded:${userId}`;

/**
 * Local AsyncStorage persistence for offline-first tasks and pending sync queue.
 */
export class LocalTaskStorage {
  async loadTasks(userId: string): Promise<Task[]> {
    try {
      const raw = await AsyncStorage.getItem(tasksKey(userId));
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw) as Task[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async saveTasks(userId: string, tasks: Task[]): Promise<void> {
    await AsyncStorage.setItem(tasksKey(userId), JSON.stringify(tasks));
  }

  async loadOutbox(userId: string): Promise<PendingMutation[]> {
    try {
      const raw = await AsyncStorage.getItem(outboxKey(userId));
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw) as PendingMutation[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async saveOutbox(userId: string, mutations: PendingMutation[]): Promise<void> {
    await AsyncStorage.setItem(outboxKey(userId), JSON.stringify(mutations));
  }

  async enqueueMutation(userId: string, mutation: PendingMutation): Promise<void> {
    const existing = await this.loadOutbox(userId);
    const targetId = mutation.type === 'upsert' ? mutation.task.id : mutation.taskId;
    // Keep only the latest mutation per taskId to avoid redundant writes.
    const deduplicated = existing.filter((item) => {
      const itemId = item.type === 'upsert' ? item.task.id : item.taskId;
      return itemId !== targetId;
    });
    deduplicated.push(mutation);
    await this.saveOutbox(userId, deduplicated);
  }

  async clearMutation(userId: string, taskId: string): Promise<void> {
    const existing = await this.loadOutbox(userId);
    if (existing.length === 0) {
      return;
    }
    const filtered = existing.filter((item) => {
      const itemId = item.type === 'upsert' ? item.task.id : item.taskId;
      return itemId !== taskId;
    });
    if (filtered.length !== existing.length) {
      await this.saveOutbox(userId, filtered);
    }
  }

  async seedDemoTasksIfFirstRun(userId: string): Promise<Task[]> {
    const alreadySeeded = await AsyncStorage.getItem(demoSeededKey(userId));
    if (alreadySeeded === 'true') {
      return this.loadTasks(userId);
    }

    const now = Date.now();
    const hour = 60 * 60 * 1000;
    const starterTasks: Task[] = [
      {
        id: 'demo-task-1',
        userId,
        title: 'Pickup priority medical parcel',
        description: 'Collect sealed package from MedPlus Hub (Bay 3) and confirm OTP with dispatcher.',
        dueDate: now + 1.5 * hour,
        priority: 'high',
        completed: false,
        createdAt: now - 3 * hour,
        updatedAt: now - 3 * hour,
        syncStatus: 'synced',
      },
      {
        id: 'demo-task-2',
        userId,
        title: 'Check tire pressure & battery pack',
        description: 'Top up portable charger to 100% and verify rear tire PSI before evening peak.',
        dueDate: now + 4 * hour,
        priority: 'medium',
        completed: false,
        createdAt: now - 2 * hour,
        updatedAt: now - 2 * hour,
        syncStatus: 'synced',
      },
      {
        id: 'demo-task-3',
        userId,
        title: 'Submit weekly fuel & toll receipts',
        description: 'Upload receipt photos in partner portal for Friday reimbursement cycle.',
        dueDate: now + 22 * hour,
        priority: 'low',
        completed: false,
        createdAt: now - hour,
        updatedAt: now - hour,
        syncStatus: 'synced',
      },
      {
        id: 'demo-task-4',
        userId,
        title: 'Morning shift safety check-in',
        description: 'Confirm helmet strap, rain cover, and QR scanner calibration.',
        dueDate: now - 2 * hour,
        priority: 'medium',
        completed: true,
        createdAt: now - 6 * hour,
        updatedAt: now - 2 * hour,
        syncStatus: 'synced',
      },
    ];

    await this.saveTasks(userId, starterTasks);
    await AsyncStorage.setItem(demoSeededKey(userId), 'true');
    return starterTasks;
  }
}
