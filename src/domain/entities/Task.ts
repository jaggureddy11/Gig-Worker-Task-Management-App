/**
 * Supported task urgency levels for gig-worker shift planning.
 */
export type TaskPriority = 'low' | 'medium' | 'high';

/**
 * Filter options for task completion status.
 */
export type TaskStatusFilter = 'all' | 'pending' | 'completed';

/**
 * Filter options for task priority.
 */
export type TaskPriorityFilter = 'all' | TaskPriority;

/**
 * Tracks whether a task mutation has synced with the remote backend.
 */
export type TaskSyncStatus = 'synced' | 'pending';

/**
 * Core Task domain entity.
 * Timestamps are stored as epoch milliseconds for deterministic cross-platform sorting.
 */
export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  dueDate: number;
  priority: TaskPriority;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
  syncStatus: TaskSyncStatus;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  dueDate: number;
  priority: TaskPriority;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  dueDate?: number;
  priority?: TaskPriority;
  completed?: boolean;
}

export interface TaskFilterCriteria {
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
  searchQuery?: string;
}

export interface TaskSummary {
  total: number;
  pending: number;
  completed: number;
  highPriorityPending: number;
  overduePending: number;
  nextDueTask: Task | null;
}
