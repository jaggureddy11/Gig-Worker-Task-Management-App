import { CreateTaskInput, Task, UpdateTaskInput } from '../src/domain/entities/Task';
import { AppError } from '../src/domain/errors/AppError';
import { TaskRepository } from '../src/domain/repositories/TaskRepository';
import { TaskUseCases } from '../src/domain/usecases/taskUseCases';
import { createTaskStore } from '../src/presentation/store/useTaskStore';

class InMemoryTaskRepository implements TaskRepository {
  public tasks: Task[] = [];
  public failNextUpdate = false;
  private listeners = new Set<(tasks: Task[]) => void>();

  emitSnapshot(userId: string) {
    const userTasks = this.tasks.filter((t) => t.userId === userId);
    this.listeners.forEach((cb) => cb(userTasks));
  }

  subscribeTasks(_userId: string, onTasks: (tasks: Task[]) => void): () => void {
    this.listeners.add(onTasks);
    return () => {
      this.listeners.delete(onTasks);
    };
  }

  async getCachedTasks(userId: string): Promise<Task[]> {
    return this.tasks.filter((t) => t.userId === userId);
  }

  async fetchTasks(userId: string): Promise<Task[]> {
    return this.tasks.filter((t) => t.userId === userId);
  }

  async createTask(userId: string, input: CreateTaskInput): Promise<Task> {
    const task: Task = {
      id: `task-${this.tasks.length + 1}`,
      userId,
      title: input.title,
      description: input.description,
      dueDate: input.dueDate,
      priority: input.priority,
      completed: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      syncStatus: 'synced',
    };
    this.tasks.push(task);
    return task;
  }

  async updateTask(userId: string, taskId: string, patch: UpdateTaskInput): Promise<Task> {
    if (this.failNextUpdate) {
      this.failNextUpdate = false;
      throw new AppError('task/sync-failed', 'Simulated network failure');
    }
    const index = this.tasks.findIndex((t) => t.id === taskId && t.userId === userId);
    if (index === -1) {
      throw new AppError('task/not-found', 'Not found');
    }
    const updated = { ...this.tasks[index], ...patch, updatedAt: Date.now() };
    this.tasks[index] = updated;
    return updated;
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    this.tasks = this.tasks.filter((t) => !(t.id === taskId && t.userId === userId));
  }

  async syncPendingMutations(userId: string): Promise<Task[]> {
    return this.fetchTasks(userId);
  }
}

describe('useTaskStore', () => {
  it('creates tasks and keeps them sorted earliest due date first', async () => {
    const repo = new InMemoryTaskRepository();
    const store = createTaskStore(new TaskUseCases(repo));

    await store.getState().addTask('u1', {
      title: 'Later shift task',
      description: 'Evening',
      dueDate: 20_000,
      priority: 'low',
    });
    await store.getState().addTask('u1', {
      title: 'Earlier shift task',
      description: 'Morning',
      dueDate: 10_000,
      priority: 'high',
    });

    const titles = store.getState().tasks.map((t) => t.title);
    expect(titles).toEqual(['Earlier shift task', 'Later shift task']);
  });

  it('rolls back optimistic completion toggle if repository fails', async () => {
    const repo = new InMemoryTaskRepository();
    const store = createTaskStore(new TaskUseCases(repo));

    await store.getState().addTask('u1', {
      title: 'Deliver parcel',
      description: '',
      dueDate: 15_000,
      priority: 'high',
    });

    const task = store.getState().tasks[0];
    repo.failNextUpdate = true;
    await store.getState().toggleTaskCompletion('u1', task);

    expect(store.getState().tasks[0].completed).toBe(false);
    expect(store.getState().error).toBe('Simulated network failure');
  });

  it('updates and deletes tasks cleanly', async () => {
    const repo = new InMemoryTaskRepository();
    const store = createTaskStore(new TaskUseCases(repo));

    await store.getState().addTask('u1', {
      title: 'Original title',
      description: 'Notes',
      dueDate: 15_000,
      priority: 'medium',
    });
    const taskId = store.getState().tasks[0].id;

    await store.getState().editTask('u1', taskId, { title: 'Updated title', priority: 'high' });
    expect(store.getState().tasks[0].title).toBe('Updated title');
    expect(store.getState().tasks[0].priority).toBe('high');

    await store.getState().deleteTask('u1', taskId);
    expect(store.getState().tasks).toHaveLength(0);
  });

  it('keeps store sorted when real-time snapshot updates arrive', () => {
    const repo = new InMemoryTaskRepository();
    const store = createTaskStore(new TaskUseCases(repo));

    const unsubscribe = store.getState().subscribeToTasks('u1');
    repo.tasks = [
      {
        id: 't2',
        userId: 'u1',
        title: 'Second task',
        description: '',
        dueDate: 30_000,
        priority: 'low',
        completed: false,
        createdAt: 1000,
        updatedAt: 1000,
        syncStatus: 'synced',
      },
      {
        id: 't1',
        userId: 'u1',
        title: 'First task',
        description: '',
        dueDate: 10_000,
        priority: 'high',
        completed: false,
        createdAt: 1000,
        updatedAt: 1000,
        syncStatus: 'synced',
      },
    ];
    repo.emitSnapshot('u1');

    expect(store.getState().tasks.map((t) => t.id)).toEqual(['t1', 't2']);
    expect(store.getState().lastSyncedAt).not.toBeNull();
    unsubscribe();
  });

  it('does not duplicate a task when snapshot fires during addTask', async () => {
    const repo = new InMemoryTaskRepository();
    const originalCreate = repo.createTask.bind(repo);
    repo.createTask = async (userId, input) => {
      const created = await originalCreate(userId, input);
      // Simulate Firestore onSnapshot delivering the created task before addTask resolves.
      repo.emitSnapshot(userId);
      return created;
    };

    const store = createTaskStore(new TaskUseCases(repo));
    const unsubscribe = store.getState().subscribeToTasks('u1');

    await store.getState().addTask('u1', {
      title: 'Unique task',
      description: '',
      dueDate: 15_000,
      priority: 'medium',
    });

    expect(store.getState().tasks).toHaveLength(1);
    expect(store.getState().tasks[0].title).toBe('Unique task');
    unsubscribe();
  });
});
