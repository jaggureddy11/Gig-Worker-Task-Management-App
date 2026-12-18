import { create } from 'zustand';
import { AuthUser } from '../../domain/entities/User';
import { getErrorMessage } from '../../domain/errors/AppError';
import { AuthUseCases } from '../../domain/usecases/authUseCases';
import { authUseCases as defaultAuthUseCases } from '../di/container';

export interface AuthState {
  user: AuthUser | null;
  isInitializing: boolean;
  isSubmitting: boolean;
  error: string | null;
  infoMessage: string | null;
  firebaseConfigured: boolean;
  initAuthListener: () => () => void;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string, displayName?: string) => Promise<boolean>;
  signInWithGoogle: () => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
  clearMessages: () => void;
}

export function createAuthStore(useCases: AuthUseCases) {
  return create<AuthState>((set, get) => ({
    user: null,
    isInitializing: true,
    isSubmitting: false,
    error: null,
    infoMessage: null,
    firebaseConfigured: useCases.isConfigured(),

    initAuthListener: () => {
      const fallbackTimer = setTimeout(() => {
        if (get().isInitializing) {
          set({ isInitializing: false });
        }
      }, 2500);

      try {
        const unsubscribe = useCases.subscribeAuthState((firebaseUser) => {
          clearTimeout(fallbackTimer);
          set({ user: firebaseUser, isInitializing: false });
        });
        return () => {
          clearTimeout(fallbackTimer);
          unsubscribe();
        };
      } catch (error) {
        clearTimeout(fallbackTimer);
        set({
          isInitializing: false,
          error: getErrorMessage(error, 'Failed to initialize authentication.'),
        });
        return () => {};
      }
    },

    signIn: async (email, password) => {
      set({ isSubmitting: true, error: null, infoMessage: null });
      try {
        const user = await useCases.signIn(email, password);
        set({ user, isSubmitting: false, error: null });
        return true;
      } catch (error) {
        set({
          isSubmitting: false,
          error: getErrorMessage(error, 'Sign in failed. Please check your credentials.'),
        });
        return false;
      }
    },

    signUp: async (email, password, displayName) => {
      set({ isSubmitting: true, error: null, infoMessage: null });
      try {
        const user = await useCases.signUp({ email, password, displayName });
        set({ user, isSubmitting: false, error: null });
        return true;
      } catch (error) {
        set({
          isSubmitting: false,
          error: getErrorMessage(error, 'Unable to create your account.'),
        });
        return false;
      }
    },

    signInWithGoogle: async () => {
      set({ isSubmitting: true, error: null, infoMessage: null });
      try {
        const user = await useCases.signInWithGoogle();
        set({ user, isSubmitting: false, error: null });
        return true;
      } catch (error) {
        set({
          isSubmitting: false,
          error: getErrorMessage(error, 'Unable to sign in with Google.'),
        });
        return false;
      }
    },

    sendPasswordReset: async (email) => {
      set({ isSubmitting: true, error: null, infoMessage: null });
      try {
        await useCases.sendPasswordReset(email);
        set({
          isSubmitting: false,
          infoMessage: 'Password reset link sent! Check your inbox.',
        });
        return true;
      } catch (error) {
        set({
          isSubmitting: false,
          error: getErrorMessage(error, 'Unable to send password reset email.'),
        });
        return false;
      }
    },

    signOut: async () => {
      set({ isSubmitting: true, error: null, infoMessage: null });
      try {
        await useCases.signOut();
        set({ user: null, isSubmitting: false, error: null });
      } catch (error) {
        set({
          isSubmitting: false,
          error: getErrorMessage(error, 'Failed to sign out.'),
        });
      }
    },

    clearError: () => set({ error: null }),
    clearMessages: () => set({ error: null, infoMessage: null }),
  }));
}

export const useAuthStore = createAuthStore(defaultAuthUseCases);
