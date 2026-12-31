import { useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiFetch, whenSignedOut } from '../api/client';
import {
  clearTokens, getRefreshToken, saveTokens,
} from '../api/tokens';
import { AuthContext, type Auth, type User } from './authContext';

type LoginAnswer = { access_token: string; refresh_token: string;
  user: User };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<Auth>(() => getRefreshToken()
    ? { status: 'checking' } : { status: 'signedOut' });
  const queryClient = useQueryClient();

  useEffect(() => {
    whenSignedOut(() => setAuth({ status: 'signedOut' }));
    if (!getRefreshToken()) return;
    apiFetch<User>('/api/auth/me')  // 401, refresh, ask again
      .then((user) => setAuth({ status: 'signedIn', user }))
      .catch(() => setAuth({ status: 'signedOut' }));
  }, []);

  async function logIn(email: string, password: string) {
    const answer = await apiFetch<LoginAnswer>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    saveTokens(answer.access_token, answer.refresh_token);
    queryClient.clear();  // the last person's rows go
    setAuth({ status: 'signedIn', user: answer.user });
  }

  function logOut() {
    clearTokens();
    queryClient.clear();
    setAuth({ status: 'signedOut' });
  }

  return (
    <AuthContext value={{ auth, logIn, logOut }}>
      {children}
    </AuthContext>
  );
}
