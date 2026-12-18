import { AuthUser } from '../entities/User';

export interface AuthCredentials {
  email: string;
  password: string;
  displayName?: string;
}

/**
 * Contract for authentication providers (e.g., Firebase Authentication).
 */
export interface AuthRepository {
  isConfigured(): boolean;
  signIn(email: string, password: string): Promise<AuthUser>;
  signUp(credentials: AuthCredentials): Promise<AuthUser>;
  signInWithGoogle(): Promise<AuthUser>;
  sendPasswordReset(email: string): Promise<void>;
  signOut(): Promise<void>;
  getCurrentUser(): AuthUser | null;
  subscribeAuthState(listener: (user: AuthUser | null) => void): () => void;
}
