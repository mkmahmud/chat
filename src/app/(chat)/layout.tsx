'use client';

import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { LoadingState } from '@/shared/components/states/LoadingState';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return <LoadingState message="Loading..." />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar will go here */}
      <div className="flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
}
