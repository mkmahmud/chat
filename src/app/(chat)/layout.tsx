'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { NavRail } from '@/features/navigation/components/NavRail';
import { ConversationList } from '@/features/conversations/components/ConversationList';
import { LoadingState } from '@/shared/components/states/LoadingState';

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const selectedConversationId = typeof params?.conversationId === 'string' ? params.conversationId : undefined;
  const [activeNavTab, setActiveNavTab] = useState<'chats' | 'groups' | 'settings'>('chats');

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#09090B]">
        <LoadingState message="Loading chat session..." />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#09090B]">
      {/* 1. Far-Left Navigation Rail (Fixed on Desktop, Hidden on Mobile conversation view) */}
      <div
        className={[
          'h-full shrink-0',
          selectedConversationId ? 'hidden md:flex' : 'flex',
        ].join(' ')}
      >
        <NavRail
          activeTab={activeNavTab}
          onTabChange={setActiveNavTab}
        />
      </div>

      {/* 2. Second Column: Conversation List Sidebar */}
      <div
        className={[
          'h-full w-full md:w-72 lg:w-80 shrink-0',
          selectedConversationId ? 'hidden md:flex' : 'flex',
        ].join(' ')}
      >
        <ConversationList selectedId={selectedConversationId} />
      </div>

      {/* 3. Main Chat Panel Outlet */}
      <main
        className={[
          'flex-1 h-full min-w-0 flex flex-col bg-[#0D0D0E]',
          selectedConversationId ? 'flex' : 'hidden md:flex',
        ].join(' ')}
      >
        {children}
      </main>
    </div>
  );
}
