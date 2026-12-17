/**
 * Authenticated user entity within the domain layer.
 */
export interface AuthUser {
  uid: string;
  email: string;
  displayName: string | null;
  isDemo?: boolean;
}
