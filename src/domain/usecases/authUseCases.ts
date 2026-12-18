import { AuthUser } from '../entities/User';
import { AppError } from '../errors/AppError';
import { AuthCredentials, AuthRepository } from '../repositories/AuthRepository';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(rawEmail: string): string {
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError('auth/invalid-email', 'Please enter a valid email address.');
  }
  return email;
}

export function validatePassword(password: string): string {
  if (password.length < 6) {
    throw new AppError('auth/weak-password', 'Password must be at least 6 characters.');
  }
  return password;
}

/**
 * Application-level authentication use cases decoupled from Firebase SDK details.
 */
export class AuthUseCases {
  constructor(private readonly repository: AuthRepository) {}

  isConfigured(): boolean {
    return this.repository.isConfigured();
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    const normalizedEmail = validateEmail(email);
    if (password.length === 0) {
      throw new AppError('validation/invalid-input', 'Please enter your password.');
    }
    return this.repository.signIn(normalizedEmail, password);
  }

  async signUp(credentials: AuthCredentials): Promise<AuthUser> {
    const email = validateEmail(credentials.email);
    const password = validatePassword(credentials.password);
    const displayName = credentials.displayName?.trim();

    return this.repository.signUp({
      email,
      password,
      displayName: displayName && displayName.length > 0 ? displayName : undefined,
    });
  }

  async signInWithGoogle(): Promise<AuthUser> {
    return this.repository.signInWithGoogle();
  }

  async sendPasswordReset(email: string): Promise<void> {
    const normalizedEmail = validateEmail(email);
    return this.repository.sendPasswordReset(normalizedEmail);
  }

  async signOut(): Promise<void> {
    return this.repository.signOut();
  }

  getCurrentUser(): AuthUser | null {
    return this.repository.getCurrentUser();
  }

  subscribeAuthState(listener: (user: AuthUser | null) => void): () => void {
    return this.repository.subscribeAuthState(listener);
  }
}
