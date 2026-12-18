import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { Platform } from 'react-native';
import { AuthUser } from '../../domain/entities/User';
import { AppError } from '../../domain/errors/AppError';
import { AuthCredentials, AuthRepository } from '../../domain/repositories/AuthRepository';
import { getFirebaseAuth, isFirebaseConfigured } from '../firebase/firebaseConfig';
import { mapFirebaseError } from '../firebase/firebaseErrorMapper';

function mapFirebaseUser(user: User | null): AuthUser | null {
  if (!user) {
    return null;
  }
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? null,
  };
}

function assertFirebaseConfigured(): void {
  if (!isFirebaseConfigured()) {
    throw new AppError(
      'auth/not-configured',
      'Firebase credentials are not configured yet. Add EXPO_PUBLIC_FIREBASE_* values to .env.'
    );
  }
}

export class FirebaseAuthRepository implements AuthRepository {
  isConfigured(): boolean {
    return isFirebaseConfigured();
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    assertFirebaseConfigured();
    try {
      const auth = getFirebaseAuth();
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const mapped = mapFirebaseUser(credential.user);
      if (!mapped) {
        throw new AppError('auth/invalid-credentials', 'Unable to load signed-in user.');
      }
      return mapped;
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async signUp(credentials: AuthCredentials): Promise<AuthUser> {
    assertFirebaseConfigured();
    try {
      const auth = getFirebaseAuth();
      const result = await createUserWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password
      );
      if (credentials.displayName) {
        await updateProfile(result.user, { displayName: credentials.displayName });
      }
      return {
        uid: result.user.uid,
        email: result.user.email ?? credentials.email,
        displayName: credentials.displayName ?? result.user.displayName ?? null,
      };
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async signInWithGoogle(): Promise<AuthUser> {
    assertFirebaseConfigured();
    if (Platform.OS !== 'web') {
      throw new AppError(
        'auth/not-configured',
        'Google Sign-In works directly on Web; mobile Expo Go requires configuring native Google OAuth Client IDs.'
      );
    }
    try {
      const auth = getFirebaseAuth();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const mapped = mapFirebaseUser(result.user);
      if (!mapped) {
        throw new AppError('auth/invalid-credentials', 'Unable to load Google account.');
      }
      return mapped;
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async sendPasswordReset(email: string): Promise<void> {
    assertFirebaseConfigured();
    try {
      const auth = getFirebaseAuth();
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async signOut(): Promise<void> {
    if (!isFirebaseConfigured()) {
      return;
    }
    try {
      await firebaseSignOut(getFirebaseAuth());
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  getCurrentUser(): AuthUser | null {
    if (!isFirebaseConfigured()) {
      return null;
    }
    return mapFirebaseUser(getFirebaseAuth().currentUser);
  }

  subscribeAuthState(listener: (user: AuthUser | null) => void): () => void {
    if (!isFirebaseConfigured()) {
      listener(null);
      return () => {};
    }
    try {
      const auth = getFirebaseAuth();
      return onAuthStateChanged(
        auth,
        (firebaseUser) => {
          listener(mapFirebaseUser(firebaseUser));
        },
        () => {
          listener(null);
        }
      );
    } catch {
      listener(null);
      return () => {};
    }
  }
}
