'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { LoadingState } from '@/shared/components/states/LoadingState';

/**
 * Login page.
 *
 * If the user is already authenticated (valid token + session restore),
 * they're redirected to the chat page immediately. Otherwise, the
 * login form is shown.
 */
export default function LoginPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace('/');
    }
  }, [user, router]);

  if (isLoading) {
    return <LoadingState message="Restoring session…" />;
  }

  if (user) {
    // Already authenticated — redirect is happening, show nothing
    return null;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-subtle px-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-text-primary">
            Welcome to Chat
          </h1>
          <p className="mt-2  text-text-secondary">
            Enter your phone number and name to get started.
          </p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}
