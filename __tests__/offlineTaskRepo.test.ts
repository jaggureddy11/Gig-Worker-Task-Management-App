import AsyncStorage from '@react-native-async-storage/async-storage';
import { LocalTaskStorage } from '../src/data/local/localTaskStorage';
import { OfflineFirstTaskRepository } from '../src/data/repositories/OfflineFirstTaskRepository';
import { Task } from '../src/domain/entities/Task';

describe('OfflineFirstTaskRepository & LocalTaskStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('persists demo user tasks locally across create, update, and delete', async () => {
    const storage = new LocalTaskStorage();
    const repo = new OfflineFirstTaskRepository(storage);

    const seeded = await repo.getCachedTasks('demo_worker_1');
    expect(seeded.length).toBeGreaterThanOrEqual(4);

    const created = await repo.createTask('demo_worker_1', {
      title: 'Evening pickup',
      description: 'Collect parcel from hub',
      dueDate: Date.now() + 7200_000,
      priority: 'high',
    });
    expect(created.syncStatus).toBe('synced');

    const updated = await repo.updateTask('demo_worker_1', created.id, {
      completed: true,
    });
    expect(updated.completed).toBe(true);

    await repo.deleteTask('demo_worker_1', created.id);
    const afterDelete = await repo.getCachedTasks('demo_worker_1');
    expect(afterDelete.some((t: Task) => t.id === created.id)).toBe(false);
  });

  it('deduplicates queued mutations per taskId in LocalTaskStorage outbox', async () => {
    const storage = new LocalTaskStorage();
    const task: Task = {
      id: 'task-1',
      userId: 'uid-1',
      title: 'First version',
      description: '',
      dueDate: 1000,
      priority: 'low',
      completed: false,
      createdAt: 1000,
      updatedAt: 1000,
      syncStatus: 'pending',
    };

    await storage.enqueueMutation('uid-1', {
      type: 'upsert',
      task,
      queuedAt: 1000,
    });
    await storage.enqueueMutation('uid-1', {
      type: 'upsert',
      task: { ...task, title: 'Updated version', updatedAt: 2000 },
      queuedAt: 2000,
    });

    const outbox = await storage.loadOutbox('uid-1');
    expect(outbox).toHaveLength(1);
    expect(outbox[0].type).toBe('upsert');
    if (outbox[0].type === 'upsert') {
      expect(outbox[0].task.title).toBe('Updated version');
    }

    await storage.clearMutation('uid-1', 'task-1');
    expect(await storage.loadOutbox('uid-1')).toHaveLength(0);
  });
});
