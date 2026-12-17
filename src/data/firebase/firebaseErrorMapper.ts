import { AppError } from '../../domain/errors/AppError';

interface FirebaseLikeError {
  code?: string;
  message?: string;
}

/**
 * Maps raw Firebase Auth / Firestore error codes to human-friendly AppErrors.
 */
export function mapFirebaseError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  const fbError = error as FirebaseLikeError | undefined;
  const code = fbError?.code ?? '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return new AppError(
        'auth/invalid-credentials',
        'Invalid email or password. Please check your credentials and try again.'
      );
    case 'auth/invalid-email':
      return new AppError('auth/invalid-email', 'Please enter a valid email address.');
    case 'auth/email-already-in-use':
      return new AppError(
        'auth/email-already-in-use',
        'An account with this email already exists. Try signing in instead.'
      );
    case 'auth/weak-password':
      return new AppError(
        'auth/weak-password',
        'Password is too weak. Use at least 6 characters.'
      );
    case 'auth/too-many-requests':
      return new AppError(
        'auth/too-many-requests',
        'Too many failed attempts. Please wait a minute before trying again.'
      );
    case 'auth/user-disabled':
      return new AppError(
        'auth/invalid-credentials',
        'This account has been disabled. Contact support for help.'
      );
    case 'auth/network-request-failed':
    case 'unavailable':
      return new AppError(
        'auth/network-error',
        'Network unavailable. Check your connection and try again.'
      );
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return new AppError(
        'auth/invalid-credentials',
        'Google sign-in was cancelled before completing.'
      );
    case 'auth/account-exists-with-different-credential':
      return new AppError(
        'auth/email-already-in-use',
        'An account already exists with this email using password sign-in.'
      );
    case 'auth/unauthorized-domain':
      return new AppError(
        'auth/not-configured',
        'Add this domain to Firebase Auth → Settings → Authorized domains.'
      );
    case 'permission-denied':
      return new AppError(
        'task/sync-failed',
        'You do not have permission to access these tasks. Verify Firestore security rules.'
      );
    default:
      return new AppError(
        'unknown',
        fbError?.message || 'Unable to complete the request. Please try again.'
      );
  }
}
