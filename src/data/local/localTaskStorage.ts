import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../../domain/entities/Task';

export type PendingMutation =
  | { type: 'upsert'; task: Task; queuedAt: number }
  | { type: 'delete'; taskId: string; queuedAt: number };

const tasksKey = (userId: string) => `@gigpulse/tasks:${userId}`;
const outboxKey = (userId: string) => `@gigpulse/outbox:${userId}`;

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
}
