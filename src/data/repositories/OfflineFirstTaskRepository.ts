import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import { CreateTaskInput, Task, UpdateTaskInput } from '../../domain/entities/Task';
import { AppError } from '../../domain/errors/AppError';
import { TaskRepository } from '../../domain/repositories/TaskRepository';
import { getFirebaseDb, isFirebaseConfigured } from '../firebase/firebaseConfig';
import { mapFirebaseError } from '../firebase/firebaseErrorMapper';
import { LocalTaskStorage, PendingMutation } from '../local/localTaskStorage';

const DEMO_USER_PREFIX = 'demo_';

function generateTaskId(): string {
  return `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

interface FirestoreTaskPayload {
  userId: string;
  title: string;
  description: string;
  dueDate: number;
  priority: Task['priority'];
  completed: boolean;
  createdAt: number;
  updatedAt: number;
}

function toFirestorePayload(task: Task): FirestoreTaskPayload {
  return {
    userId: task.userId,
    title: task.title,
    description: task.description,
    dueDate: task.dueDate,
    priority: task.priority,
    completed: task.completed,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

/**
 * Offline-first TaskRepository:
 * - Persists every change immediately to AsyncStorage so gig workers never lose state offline.
 * - Replicates to Cloud Firestore (`users/{uid}/tasks/{taskId}`) when Firebase is configured & online.
 * - Queues failed remote writes in an outbox and replays them on next sync/fetch.
 */
export class OfflineFirstTaskRepository implements TaskRepository {
  constructor(private readonly localStorage: LocalTaskStorage) {}

  private isRemoteEnabled(userId: string): boolean {
    return isFirebaseConfigured() && !userId.startsWith(DEMO_USER_PREFIX);
  }

  private getTaskDocRef(userId: string, taskId: string) {
    return doc(getFirebaseDb(), 'users', userId, 'tasks', taskId);
  }

  private getUserTasksCollection(userId: string) {
    return collection(getFirebaseDb(), 'users', userId, 'tasks');
  }

  async getCachedTasks(userId: string): Promise<Task[]> {
    if (userId.startsWith(DEMO_USER_PREFIX)) {
      return this.localStorage.seedDemoTasksIfFirstRun(userId);
    }
    return this.localStorage.loadTasks(userId);
  }

  async fetchTasks(userId: string): Promise<Task[]> {
    if (userId.startsWith(DEMO_USER_PREFIX)) {
      return this.localStorage.seedDemoTasksIfFirstRun(userId);
    }

    if (!this.isRemoteEnabled(userId)) {
      return this.localStorage.loadTasks(userId);
    }

    try {
      await this.flushOutbox(userId);
      const snapshot = await getDocs(this.getUserTasksCollection(userId));
      const remoteTasks: Task[] = snapshot.docs.map((item) => {
        const data = item.data() as Partial<FirestoreTaskPayload>;
        return {
          id: item.id,
          userId: data.userId ?? userId,
          title: data.title ?? 'Untitled Task',
          description: data.description ?? '',
          dueDate: typeof data.dueDate === 'number' ? data.dueDate : Date.now(),
          priority: data.priority ?? 'medium',
          completed: Boolean(data.completed),
          createdAt: typeof data.createdAt === 'number' ? data.createdAt : Date.now(),
          updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : Date.now(),
          syncStatus: 'synced',
        };
      });

      const remainingOutbox = await this.localStorage.loadOutbox(userId);
      const mergedTasks = this.applyOutbox(remoteTasks, remainingOutbox);
      await this.localStorage.saveTasks(userId, mergedTasks);
      return mergedTasks;
    } catch {
      // Offline or transient Firestore error: keep serving local cache cleanly.
      return this.localStorage.loadTasks(userId);
    }
  }

  async createTask(userId: string, input: CreateTaskInput): Promise<Task> {
    const now = Date.now();
    const isRemote = this.isRemoteEnabled(userId);

    const newTask: Task = {
      id: generateTaskId(),
      userId,
      title: input.title,
      description: input.description,
      dueDate: input.dueDate,
      priority: input.priority,
      completed: false,
      createdAt: now,
      updatedAt: now,
      syncStatus: isRemote ? 'pending' : 'synced',
    };

    const cached = await this.getCachedTasks(userId);
    await this.localStorage.saveTasks(userId, [newTask, ...cached]);

    if (!isRemote) {
      return newTask;
    }

    try {
      await setDoc(this.getTaskDocRef(userId, newTask.id), toFirestorePayload(newTask));
      const syncedTask: Task = { ...newTask, syncStatus: 'synced' };
      await this.replaceLocalTask(userId, syncedTask);
      return syncedTask;
    } catch {
      await this.localStorage.enqueueMutation(userId, {
        type: 'upsert',
        task: newTask,
        queuedAt: Date.now(),
      });
      return newTask;
    }
  }

  async updateTask(userId: string, taskId: string, patch: UpdateTaskInput): Promise<Task> {
    const cached = await this.getCachedTasks(userId);
    const existing = cached.find((item) => item.id === taskId);
    if (!existing) {
      throw new AppError('task/not-found', 'Task could not be found.');
    }

    const isRemote = this.isRemoteEnabled(userId);
    const updatedTask: Task = {
      ...existing,
      ...patch,
      updatedAt: Date.now(),
      syncStatus: isRemote ? 'pending' : 'synced',
    };

    await this.replaceLocalTask(userId, updatedTask);

    if (!isRemote) {
      return updatedTask;
    }

    try {
      await setDoc(this.getTaskDocRef(userId, taskId), toFirestorePayload(updatedTask), {
        merge: true,
      });
      const syncedTask: Task = { ...updatedTask, syncStatus: 'synced' };
      await this.replaceLocalTask(userId, syncedTask);
      return syncedTask;
    } catch {
      await this.localStorage.enqueueMutation(userId, {
        type: 'upsert',
        task: updatedTask,
        queuedAt: Date.now(),
      });
      return updatedTask;
    }
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    const cached = await this.getCachedTasks(userId);
    const next = cached.filter((item) => item.id !== taskId);
    await this.localStorage.saveTasks(userId, next);

    if (!this.isRemoteEnabled(userId)) {
      return;
    }

    try {
      await deleteDoc(this.getTaskDocRef(userId, taskId));
    } catch {
      await this.localStorage.enqueueMutation(userId, {
        type: 'delete',
        taskId,
        queuedAt: Date.now(),
      });
    }
  }

  async syncPendingMutations(userId: string): Promise<Task[]> {
    if (!this.isRemoteEnabled(userId)) {
      return this.getCachedTasks(userId);
    }

    try {
      await this.flushOutbox(userId);
      return this.fetchTasks(userId);
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  private async replaceLocalTask(userId: string, updated: Task): Promise<void> {
    const cached = await this.localStorage.loadTasks(userId);
    const next = cached.map((item) => (item.id === updated.id ? updated : item));
    await this.localStorage.saveTasks(userId, next);
  }

  private async flushOutbox(userId: string): Promise<void> {
    const outbox = await this.localStorage.loadOutbox(userId);
    if (outbox.length === 0) {
      return;
    }

    const remaining: PendingMutation[] = [];
    for (const mutation of outbox) {
      try {
        if (mutation.type === 'upsert') {
          await setDoc(
            this.getTaskDocRef(userId, mutation.task.id),
            toFirestorePayload(mutation.task),
            { merge: true }
          );
        } else {
          await deleteDoc(this.getTaskDocRef(userId, mutation.taskId));
        }
      } catch {
        remaining.push(mutation);
      }
    }

    await this.localStorage.saveOutbox(userId, remaining);
  }

  private applyOutbox(remoteTasks: Task[], outbox: PendingMutation[]): Task[] {
    if (outbox.length === 0) {
      return remoteTasks;
    }
    const taskMap = new Map<string, Task>(remoteTasks.map((task) => [task.id, task]));
    for (const mutation of outbox) {
      if (mutation.type === 'delete') {
        taskMap.delete(mutation.taskId);
      } else {
        taskMap.set(mutation.task.id, { ...mutation.task, syncStatus: 'pending' });
      }
    }
    return Array.from(taskMap.values());
  }
}
