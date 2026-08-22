'use client';

import { useMutation } from '@tanstack/react-query';
import { login as loginApi } from '../api';
import { setToken } from '@/lib/auth/token';
import { useAuth } from './useCurrentUser';
import type { LoginRequest } from '../types';
import { useRouter } from 'next/navigation';

/**
 * Hook that handles the login flow:
 * 1. Calls POST /auth/login with phone + name
 * 2. Stores the returned JWT in localStorage
 * 3. Updates the auth context with the returned user
 * 4. Redirects to the chat page
 */
export function useLogin() {
  const { setUser } = useAuth();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (data: LoginRequest) => loginApi(data),
    onSuccess: (response) => {
      setToken(response.token);
      setUser(response.user);
      router.replace('/');
    },
  });

  return {
    login: mutation.mutate,
    loginAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
