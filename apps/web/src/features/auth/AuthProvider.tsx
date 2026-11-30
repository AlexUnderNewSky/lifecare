import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, refreshSession, setSessionExpiredHandler, tokenStore } from '@/api/client';
import type { AuthResponse, User } from '@/api/types';
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context';
import type { LoginValues, RegisterValues } from './schemas';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUserState] = useState<User | null>(null);

  const startSession = useCallback((data: AuthResponse) => {
    tokenStore.set(data.accessToken);
    setUserState(data.user);
    setStatus('authenticated');
  }, []);

  const endSession = useCallback(() => {
    tokenStore.set(null);
    setUserState(null);
    setStatus('anonymous');
    queryClient.clear();
  }, [queryClient]);

  // Restore the session from the httpOnly refresh cookie on first load.
  useEffect(() => {
    let cancelled = false;
    refreshSession()
      .then((data) => !cancelled && startSession(data))
      .catch(() => !cancelled && setStatus('anonymous'));
    return () => {
      cancelled = true;
    };
  }, [startSession]);

  useEffect(() => {
    setSessionExpiredHandler(endSession);
    return () => setSessionExpiredHandler(null);
  }, [endSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      login: async (values: LoginValues) => {
        const { data } = await api.post<AuthResponse>('/auth/login', values);
        startSession(data);
      },
      register: async ({ confirmPassword: _confirm, ...values }: RegisterValues) => {
        const { data } = await api.post<AuthResponse>('/auth/register', values);
        startSession(data);
      },
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } finally {
          endSession();
        }
      },
      setUser: setUserState,
    }),
    [status, user, startSession, endSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
