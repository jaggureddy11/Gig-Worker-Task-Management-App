import {
  CreateTaskInput,
  Task,
  TaskFilterCriteria,
  TaskPriority,
  TaskSummary,
  UpdateTaskInput,
} from '../entities/Task';
import { AppError } from '../errors/AppError';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

/**
 * Sorts tasks by dueDate ascending (earliest to latest), breaking ties by
 * higher priority first and earlier creation timestamp.
 */
export function sortTasksByDueDate(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.dueDate !== b.dueDate) {
      return a.dueDate - b.dueDate;
    }
    const priorityDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    if (priorityDiff !== 0) {
      return priorityDiff;
    }
    return a.createdAt - b.createdAt;
  });
}

/**
 * Filters tasks by status, priority, and optional search query, returning them
 * sorted from earliest due date to latest.
 */
export function filterAndSortTasks(
  tasks: readonly Task[],
  criteria: TaskFilterCriteria
): Task[] {
  const normalizedQuery = criteria.searchQuery?.trim().toLowerCase() ?? '';

  const filtered = tasks.filter((task) => {
    if (criteria.status === 'pending' && task.completed) {
      return false;
    }
    if (criteria.status === 'completed' && !task.completed) {
      return false;
    }
    if (criteria.priority !== 'all' && task.priority !== criteria.priority) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const haystack = `${task.title} ${task.description}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  return sortTasksByDueDate(filtered);
}

export interface TaskSection {
  key: 'overdue' | 'earlier' | 'today' | 'tomorrow' | 'upcoming';
  title: string;
  data: Task[];
}

/**
 * Groups tasks into chronological due-date buckets (Overdue, Earlier, Today,
 * Tomorrow, Upcoming) while preserving earliest-to-latest sort order.
 */
export function groupTasksByDueBucket(
  tasks: readonly Task[],
  nowMs: number = Date.now()
): TaskSection[] {
  const sorted = sortTasksByDueDate(tasks);
  const now = new Date(nowMs);
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const startOfTomorrow = startOfToday + oneDayMs;
  const startOfDayAfterTomorrow = startOfTomorrow + oneDayMs;

  const buckets: Record<TaskSection['key'], Task[]> = {
    overdue: [],
    earlier: [],
    today: [],
    tomorrow: [],
    upcoming: [],
  };

  for (const task of sorted) {
    if (!task.completed && task.dueDate < nowMs) {
      buckets.overdue.push(task);
    } else if (task.dueDate < startOfToday) {
      buckets.earlier.push(task);
    } else if (task.dueDate < startOfTomorrow) {
      buckets.today.push(task);
    } else if (task.dueDate < startOfDayAfterTomorrow) {
      buckets.tomorrow.push(task);
    } else {
      buckets.upcoming.push(task);
    }
  }

  const ordered: { key: TaskSection['key']; title: string }[] = [
    { key: 'overdue', title: 'Overdue' },
    { key: 'earlier', title: 'Earlier' },
    { key: 'today', title: 'Today' },
    { key: 'tomorrow', title: 'Tomorrow' },
    { key: 'upcoming', title: 'Upcoming' },
  ];

  return ordered
    .filter((entry) => buckets[entry.key].length > 0)
    .map((entry) => ({
      key: entry.key,
      title: entry.title,
      data: buckets[entry.key],
    }));
}

/**
 * Returns whether an incomplete task's due date has already passed.
 */
export function isTaskOverdue(task: Task, now: number = Date.now()): boolean {
  return !task.completed && task.dueDate < now;
}

/**
 * Computes shift dashboard metrics from the full task list.
 */
export function computeTaskSummary(
  tasks: readonly Task[],
  now: number = Date.now()
): TaskSummary {
  const sorted = sortTasksByDueDate(tasks);
  let pending = 0;
  let completed = 0;
  let highPriorityPending = 0;
  let overduePending = 0;
  let nextDueTask: Task | null = null;

  for (const task of sorted) {
    if (task.completed) {
      completed += 1;
      continue;
    }
    pending += 1;
    if (task.priority === 'high') {
      highPriorityPending += 1;
    }
    if (task.dueDate < now) {
      overduePending += 1;
    }
    if (nextDueTask === null) {
      nextDueTask = task;
    }
  }

  return {
    total: tasks.length,
    pending,
    completed,
    highPriorityPending,
    overduePending,
    nextDueTask,
  };
}

/**
 * Validates fields for task creation.
 */
export function validateCreateTaskInput(input: CreateTaskInput): CreateTaskInput {
  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < 2) {
    throw new AppError('validation/invalid-input', 'Please enter a task title (at least 2 characters).');
  }
  if (title.length > 100) {
    throw new AppError('validation/invalid-input', 'Task title must be 100 characters or fewer.');
  }
  if (description.length > 500) {
    throw new AppError('validation/invalid-input', 'Description must be 500 characters or fewer.');
  }
  if (!Number.isFinite(input.dueDate) || input.dueDate <= 0) {
    throw new AppError('validation/invalid-input', 'Please pick a valid due date and time.');
  }

  return {
    title,
    description,
    dueDate: input.dueDate,
    priority: input.priority,
  };
}

/**
 * Validates partial updates before persisting a task edit.
 */
export function validateUpdateTaskInput(patch: UpdateTaskInput): UpdateTaskInput {
  const sanitized: UpdateTaskInput = { ...patch };

  if (patch.title !== undefined) {
    const title = patch.title.trim();
    if (title.length < 2) {
      throw new AppError('validation/invalid-input', 'Please enter a task title (at least 2 characters).');
    }
    if (title.length > 100) {
      throw new AppError('validation/invalid-input', 'Task title must be 100 characters or fewer.');
    }
    sanitized.title = title;
  }

  if (patch.description !== undefined) {
    const description = patch.description.trim();
    if (description.length > 500) {
      throw new AppError('validation/invalid-input', 'Description must be 500 characters or fewer.');
    }
    sanitized.description = description;
  }

  if (patch.dueDate !== undefined && (!Number.isFinite(patch.dueDate) || patch.dueDate <= 0)) {
    throw new AppError('validation/invalid-input', 'Please pick a valid due date and time.');
  }

  return sanitized;
}
