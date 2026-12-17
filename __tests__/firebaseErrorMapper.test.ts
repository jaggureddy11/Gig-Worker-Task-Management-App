import { mapFirebaseError } from '../src/data/firebase/firebaseErrorMapper';

describe('mapFirebaseError', () => {
  it('maps invalid-credential to a friendly credential error message', () => {
    const mapped = mapFirebaseError({ code: 'auth/invalid-credential' });
    expect(mapped.code).toBe('auth/invalid-credentials');
    expect(mapped.message).toMatch(/invalid email or password/i);
  });

  it('maps email-already-in-use to a sign-in suggestion', () => {
    const mapped = mapFirebaseError({ code: 'auth/email-already-in-use' });
    expect(mapped.code).toBe('auth/email-already-in-use');
    expect(mapped.message).toMatch(/already exists/i);
  });

  it('maps network-request-failed to a connection error', () => {
    const mapped = mapFirebaseError({ code: 'auth/network-request-failed' });
    expect(mapped.code).toBe('auth/network-error');
    expect(mapped.message).toMatch(/network unavailable/i);
  });
});
