import { CreateTaskInput, Task, UpdateTaskInput } from '../entities/Task';
import { TaskRepository } from '../repositories/TaskRepository';
import {
  sortTasksByDueDate,
  validateCreateTaskInput,
  validateUpdateTaskInput,
} from './taskRules';

/**
 * Application-level task management use cases enforcing domain validation and sort order.
 */
export class TaskUseCases {
  constructor(private readonly repository: TaskRepository) {}

  async getCachedTasks(userId: string): Promise<Task[]> {
    const tasks = await this.repository.getCachedTasks(userId);
    return sortTasksByDueDate(tasks);
  }

  async fetchTasks(userId: string): Promise<Task[]> {
    const tasks = await this.repository.fetchTasks(userId);
    return sortTasksByDueDate(tasks);
  }

  subscribeTasks(userId: string, onTasks: (tasks: Task[]) => void): () => void {
    if (!this.repository.subscribeTasks) {
      return () => {};
    }
    return this.repository.subscribeTasks(userId, (tasks) => {
      onTasks(sortTasksByDueDate(tasks));
    });
  }

  async createTask(userId: string, input: CreateTaskInput): Promise<Task> {
    const validInput = validateCreateTaskInput(input);
    return this.repository.createTask(userId, validInput);
  }

  async updateTask(userId: string, taskId: string, patch: UpdateTaskInput): Promise<Task> {
    const validPatch = validateUpdateTaskInput(patch);
    return this.repository.updateTask(userId, taskId, validPatch);
  }

  async toggleTaskCompletion(userId: string, task: Task): Promise<Task> {
    return this.repository.updateTask(userId, task.id, {
      completed: !task.completed,
    });
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    return this.repository.deleteTask(userId, taskId);
  }

  async syncPendingMutations(userId: string): Promise<Task[]> {
    const tasks = await this.repository.syncPendingMutations(userId);
    return sortTasksByDueDate(tasks);
  }
}
