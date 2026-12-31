import { createContext, use } from 'react';

export type User = {
  full_name: string;
  role: 'student' | 'supervisor' | 'lecturer';
};

export type Auth =
  | { status: 'checking' }  // after a reload
  | { status: 'signedOut' }
  | { status: 'signedIn'; user: User };

export type AuthValue = {
  auth: Auth;
  logIn: (email: string, password: string) => Promise<void>;
  logOut: () => void;
};

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = use(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return value;
}
