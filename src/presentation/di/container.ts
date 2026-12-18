import { LocalTaskStorage } from '../../data/local/localTaskStorage';
import { FirebaseAuthRepository } from '../../data/repositories/FirebaseAuthRepository';
import { OfflineFirstTaskRepository } from '../../data/repositories/OfflineFirstTaskRepository';
import { AuthUseCases } from '../../domain/usecases/authUseCases';
import { TaskUseCases } from '../../domain/usecases/taskUseCases';

const localTaskStorage = new LocalTaskStorage();
const authRepository = new FirebaseAuthRepository();
const taskRepository = new OfflineFirstTaskRepository(localTaskStorage);

export const authUseCases = new AuthUseCases(authRepository);
export const taskUseCases = new TaskUseCases(taskRepository);

export async function prepareDemoTasks(userId: string): Promise<void> {
  await localTaskStorage.ensureDemoTasksOnEntry(userId);
}
