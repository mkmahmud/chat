'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getMe } from '../api';
import { getToken, clearToken } from '@/lib/auth/token';
import { disconnectSocket } from '@/lib/socket/client';
import type { User } from '@/shared/types/user';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  setUser: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * AuthProvider wraps the app and provides the current user state.
 *
 * On mount, if a token exists in storage, it calls GET /auth/me to
 * validate the token and hydrate the user. If the token is invalid
 * or expired, it clears storage so the user lands on the login page.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [manualUser, setManualUser] = useState<User | null>(null);

  const hasToken = typeof window !== 'undefined' && !!getToken();

  const {
    data: fetchedUser,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getMe,
    enabled: hasToken && !manualUser,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // If the /auth/me call fails (invalid token), clear the stored token
  useEffect(() => {
    if (error) {
      clearToken();
      disconnectSocket();
    }
  }, [error]);

  const user = manualUser ?? fetchedUser ?? null;

  const setUser = useCallback(
    (newUser: User) => {
      setManualUser(newUser);
      queryClient.setQueryData(['auth', 'me'], newUser);
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    clearToken();
    disconnectSocket();
    setManualUser(null);
    queryClient.clear();
    router.replace('/login');
  }, [queryClient, router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: hasToken ? isLoading : false,
        error: error as Error | null,
        setUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to access the current auth state.
 * Must be used within an AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
