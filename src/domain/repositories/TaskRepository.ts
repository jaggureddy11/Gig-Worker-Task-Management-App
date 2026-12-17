import { CreateTaskInput, Task, UpdateTaskInput } from '../entities/Task';

/**
 * Contract for task persistence combining local cache and remote sync.
 */
export interface TaskRepository {
  getCachedTasks(userId: string): Promise<Task[]>;
  fetchTasks(userId: string): Promise<Task[]>;
  subscribeTasks?(userId: string, onTasks: (tasks: Task[]) => void): () => void;
  createTask(userId: string, input: CreateTaskInput): Promise<Task>;
  updateTask(userId: string, taskId: string, patch: UpdateTaskInput): Promise<Task>;
  deleteTask(userId: string, taskId: string): Promise<void>;
  syncPendingMutations(userId: string): Promise<Task[]>;
}
