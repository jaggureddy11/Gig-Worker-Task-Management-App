import { create } from 'zustand';
import {
  CreateTaskInput,
  Task,
  TaskPriorityFilter,
  TaskStatusFilter,
  UpdateTaskInput,
} from '../../domain/entities/Task';
import { getErrorMessage } from '../../domain/errors/AppError';
import { NotificationScheduler } from '../../domain/services/NotificationScheduler';
import { sortTasksByDueDate } from '../../domain/usecases/taskRules';
import { TaskUseCases } from '../../domain/usecases/taskUseCases';
import {
  notificationScheduler as defaultNotificationScheduler,
  taskUseCases as defaultTaskUseCases,
} from '../di/container';

export interface TaskState {
  tasks: Task[];
  statusFilter: TaskStatusFilter;
  priorityFilter: TaskPriorityFilter;
  searchQuery: string;
  isLoading: boolean;
  isRefreshing: boolean;
  isSaving: boolean;
  error: string | null;
  lastSyncedAt: number | null;
  loadTasks: (userId: string) => Promise<void>;
  subscribeToTasks: (userId: string) => () => void;
  refreshTasks: (userId: string) => Promise<void>;
  addTask: (userId: string, input: CreateTaskInput) => Promise<boolean>;
  editTask: (userId: string, taskId: string, patch: UpdateTaskInput) => Promise<boolean>;
  toggleTaskCompletion: (userId: string, task: Task) => Promise<void>;
  deleteTask: (userId: string, taskId: string) => Promise<void>;
  setStatusFilter: (filter: TaskStatusFilter) => void;
  setPriorityFilter: (filter: TaskPriorityFilter) => void;
  setSearchQuery: (query: string) => void;
  clearFilters: () => void;
  clearError: () => void;
  reset: () => void;
}

function upsertSortedTask(tasks: Task[], target: Task): Task[] {
  const withoutDuplicate = tasks.filter((item) => item.id !== target.id);
  return sortTasksByDueDate([target, ...withoutDuplicate]);
}

function dedupeAndSort(tasks: Task[]): Task[] {
  const map = new Map<string, Task>();
  for (const task of tasks) {
    map.set(task.id, task);
  }
  return sortTasksByDueDate(Array.from(map.values()));
}

export function createTaskStore(
  useCases: TaskUseCases,
  scheduler: NotificationScheduler = defaultNotificationScheduler
) {
  return create<TaskState>((set, get) => ({
    tasks: [],
    statusFilter: 'all',
    priorityFilter: 'all',
    searchQuery: '',
    isLoading: false,
    isRefreshing: false,
    isSaving: false,
    error: null,
    lastSyncedAt: null,

    loadTasks: async (userId) => {
      set({ isLoading: true, error: null });
      try {
        // Hydrate from local storage first for instant perceived speed.
        const cached = await useCases.getCachedTasks(userId);
        if (cached.length > 0) {
          set({ tasks: dedupeAndSort(cached) });
        }
        const latest = await useCases.fetchTasks(userId);
        const sortedLatest = dedupeAndSort(latest);
        void scheduler.syncTaskReminders(sortedLatest);
        set({
          tasks: sortedLatest,
          isLoading: false,
          lastSyncedAt: Date.now(),
        });
      } catch (error) {
        set({
          isLoading: false,
          error: getErrorMessage(error, 'Failed to load tasks.'),
        });
      }
    },

    subscribeToTasks: (userId) =>
      useCases.subscribeTasks(userId, (incoming) => {
        const sorted = dedupeAndSort(incoming);
        void scheduler.syncTaskReminders(sorted);
        set({
          tasks: sorted,
          lastSyncedAt: Date.now(),
        });
      }),

    refreshTasks: async (userId) => {
      set({ isRefreshing: true, error: null });
      try {
        const synced = await useCases.syncPendingMutations(userId);
        const sortedSynced = dedupeAndSort(synced);
        void scheduler.syncTaskReminders(sortedSynced);
        set({
          tasks: sortedSynced,
          isRefreshing: false,
          lastSyncedAt: Date.now(),
        });
      } catch (error) {
        set({
          isRefreshing: false,
          error: getErrorMessage(error, 'Could not sync tasks right now.'),
        });
      }
    },

    addTask: async (userId, input) => {
      set({ isSaving: true, error: null });
      try {
        const created = await useCases.createTask(userId, input);
        void scheduler.scheduleTaskReminder(created);
        set((state) => ({
          tasks: upsertSortedTask(state.tasks, created),
          isSaving: false,
        }));
        return true;
      } catch (error) {
        set({
          isSaving: false,
          error: getErrorMessage(error, 'Could not create task.'),
        });
        return false;
      }
    },

    editTask: async (userId, taskId, patch) => {
      set({ isSaving: true, error: null });
      try {
        const updated = await useCases.updateTask(userId, taskId, patch);
        void scheduler.scheduleTaskReminder(updated);
        set((state) => ({
          tasks: upsertSortedTask(state.tasks, updated),
          isSaving: false,
        }));
        return true;
      } catch (error) {
        set({
          isSaving: false,
          error: getErrorMessage(error, 'Could not update task.'),
        });
        return false;
      }
    },

    toggleTaskCompletion: async (userId, task) => {
      const previousTasks = get().tasks;
      const optimisticTask: Task = {
        ...task,
        completed: !task.completed,
        updatedAt: Date.now(),
      };
      set({
        tasks: sortTasksByDueDate(
          previousTasks.map((item) => (item.id === task.id ? optimisticTask : item))
        ),
        error: null,
      });

      try {
        const persisted = await useCases.toggleTaskCompletion(userId, task);
        void scheduler.scheduleTaskReminder(persisted);
        set((state) => ({
          tasks: sortTasksByDueDate(
            state.tasks.map((item) => (item.id === task.id ? persisted : item))
          ),
        }));
      } catch (error) {
        set({
          tasks: previousTasks,
          error: getErrorMessage(error, 'Failed to update task status.'),
        });
      }
    },

    deleteTask: async (userId, taskId) => {
      const previousTasks = get().tasks;
      set({
        tasks: previousTasks.filter((item) => item.id !== taskId),
        error: null,
      });

      try {
        await useCases.deleteTask(userId, taskId);
        void scheduler.cancelTaskReminder(taskId);
      } catch (error) {
        set({
          tasks: previousTasks,
          error: getErrorMessage(error, 'Failed to delete task.'),
        });
      }
    },

    setStatusFilter: (statusFilter) => set({ statusFilter }),
    setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    clearFilters: () => set({ statusFilter: 'all', priorityFilter: 'all', searchQuery: '' }),
    clearError: () => set({ error: null }),
    reset: () =>
      set({
        tasks: [],
        statusFilter: 'all',
        priorityFilter: 'all',
        searchQuery: '',
        isLoading: false,
        isRefreshing: false,
        isSaving: false,
        error: null,
        lastSyncedAt: null,
      }),
  }));
}

export const useTaskStore = createTaskStore(defaultTaskUseCases);
