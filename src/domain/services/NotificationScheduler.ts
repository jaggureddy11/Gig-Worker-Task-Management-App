import { Task } from '../entities/Task';

/**
 * Domain service port for local task reminder scheduling and permissions.
 */
export interface NotificationScheduler {
  hasPermission(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
  scheduleTaskReminder(task: Task): Promise<void>;
  cancelTaskReminder(taskId: string): Promise<void>;
  syncTaskReminders(tasks: Task[]): Promise<void>;
}
