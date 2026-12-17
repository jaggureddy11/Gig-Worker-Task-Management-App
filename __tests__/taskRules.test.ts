import { Task } from '../src/domain/entities/Task';
import { AppError } from '../src/domain/errors/AppError';
import {
  computeTaskSummary,
  filterAndSortTasks,
  groupTasksByDueBucket,
  sortTasksByDueDate,
  validateCreateTaskInput,
} from '../src/domain/usecases/taskRules';

const baseTime = 1_765_000_000_000;
const HOUR = 60 * 60 * 1000;

const sampleTasks: Task[] = [
  {
    id: 't1',
    userId: 'u1',
    title: 'Late low priority task',
    description: 'Submit invoice',
    dueDate: baseTime + 5 * HOUR,
    priority: 'low',
    completed: false,
    createdAt: baseTime,
    updatedAt: baseTime,
    syncStatus: 'synced',
  },
  {
    id: 't2',
    userId: 'u1',
    title: 'Urgent parcel pickup',
    description: 'Medical courier Bay 4',
    dueDate: baseTime + 1 * HOUR,
    priority: 'high',
    completed: false,
    createdAt: baseTime + 1000,
    updatedAt: baseTime + 1000,
    syncStatus: 'synced',
  },
  {
    id: 't3',
    userId: 'u1',
    title: 'Completed morning check',
    description: 'Helmet and powerbank',
    dueDate: baseTime - 2 * HOUR,
    priority: 'medium',
    completed: true,
    createdAt: baseTime - 5000,
    updatedAt: baseTime,
    syncStatus: 'synced',
  },
  {
    id: 't4',
    userId: 'u1',
    title: 'Same deadline high priority',
    description: 'Airport dropoff',
    dueDate: baseTime + 1 * HOUR,
    priority: 'medium',
    completed: false,
    createdAt: baseTime + 2000,
    updatedAt: baseTime + 2000,
    syncStatus: 'pending',
  },
];

describe('taskRules domain logic', () => {
  it('sorts tasks from earliest due date to latest, breaking ties by priority', () => {
    const sorted = sortTasksByDueDate(sampleTasks);
    expect(sorted.map((t) => t.id)).toEqual(['t3', 't2', 't4', 't1']);
  });

  it('filters by incomplete status and high priority while preserving due date order', () => {
    const result = filterAndSortTasks(sampleTasks, {
      status: 'pending',
      priority: 'high',
    });
    expect(result.map((t) => t.id)).toEqual(['t2']);
  });

  it('filters by completed status and search query', () => {
    const result = filterAndSortTasks(sampleTasks, {
      status: 'completed',
      priority: 'all',
      searchQuery: 'helmet',
    });
    expect(result.map((t) => t.id)).toEqual(['t3']);
  });

  it('computes accurate shift summary metrics and next due task', () => {
    const summary = computeTaskSummary(sampleTasks, baseTime);
    expect(summary.total).toBe(4);
    expect(summary.pending).toBe(3);
    expect(summary.completed).toBe(1);
    expect(summary.highPriorityPending).toBe(1);
    expect(summary.overduePending).toBe(0);
    expect(summary.nextDueTask?.id).toBe('t2');
  });

  it('rejects invalid task title with AppError', () => {
    expect(() =>
      validateCreateTaskInput({
        title: 'A',
        description: '',
        dueDate: baseTime,
        priority: 'medium',
      })
    ).toThrow(AppError);
  });

  it('groups sorted tasks into chronological due buckets', () => {
    const fixedNow = new Date(2026, 11, 17, 12, 0, 0, 0).getTime();
    const bucketTasks: Task[] = [
      {
        ...sampleTasks[0],
        id: 'overdue-1',
        dueDate: fixedNow - 3600_000,
        completed: false,
      },
      {
        ...sampleTasks[1],
        id: 'today-1',
        dueDate: fixedNow + 2 * 3600_000,
        completed: false,
      },
      {
        ...sampleTasks[2],
        id: 'tomorrow-1',
        dueDate: fixedNow + 24 * 3600_000,
        completed: false,
      },
      {
        ...sampleTasks[3],
        id: 'upcoming-1',
        dueDate: fixedNow + 72 * 3600_000,
        completed: false,
      },
    ];
    const sections = groupTasksByDueBucket(bucketTasks, fixedNow);
    expect(sections.map((s) => s.key)).toEqual([
      'overdue',
      'today',
      'tomorrow',
      'upcoming',
    ]);
  });
});
