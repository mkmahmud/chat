'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useConversations } from '../hooks/useConversations';
import { ConversationListItem } from './ConversationListItem';
import { NewConversationDialog } from './NewConversationDialog';
import { CreateGroupDialog } from '@/features/groups/components/CreateGroupDialog';
import { ConversationListSkeleton } from '@/shared/components/states/ConversationListSkeleton';
import { ErrorState } from '@/shared/components/states/ErrorState';
import { EmptyState } from '@/shared/components/states/EmptyState';

interface ConversationListProps {
  selectedId?: string;
  onSelect?: (conversationId: string) => void;
}

export function ConversationList({
  selectedId,
  onSelect,
}: ConversationListProps) {
  const { conversations, isLoading, isError, error, refetch } =
    useConversations();

    console.log('ConversationList conversations:', conversations);

  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isNewGroupOpen, setIsNewGroupOpen] = useState(false);
  const [isComposeMenuOpen, setIsComposeMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const composeMenuRef = useRef<HTMLDivElement | null>(null);

  // Close compose menu when clicking outside or pressing Escape
  useEffect(() => {
    if (!isComposeMenuOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (
        composeMenuRef.current &&
        !composeMenuRef.current.contains(e.target as Node)
      ) {
        setIsComposeMenuOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setIsComposeMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isComposeMenuOpen]);

  // Robust multi-field conversation search
  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return conversations;

    return conversations.filter((conv) => {
      // 1. Group / conversation name
      if (conv.name && conv.name.toLowerCase().includes(query)) {
        return true;
      }

      // 2. Last message text
      if (conv.lastMessage?.text && conv.lastMessage.text.toLowerCase().includes(query)) {
        return true;
      }

      // 3. Check all participants (name, phone, _id)
      const participants = conv.participants || [];
      for (const p of participants) {
        const anyP = p as any;
        if (typeof anyP === 'object' && anyP !== null) {
          if (anyP.name && String(anyP.name).toLowerCase().includes(query)) return true;
          if (anyP.phone && String(anyP.phone).toLowerCase().includes(query)) return true;
        } else if (typeof anyP === 'string') {
          if (anyP.toLowerCase().includes(query)) return true;
        }
      }

      return false;
    });
  }, [conversations, searchQuery]);

  return (
    <aside className="flex flex-col h-full w-full bg-[#121214] border-r border-[#1E1E22] select-none relative">
      {/* Top Header: Mobile shows "Chat Detail" with back arrow, Desktop shows "Echo" */}
      <div className="px-5 pt-4 pb-3 shrink-0">
        {/* Mobile Header Top Bar (shown on mobile) */}
        <div className="flex md:hidden items-center gap-3 mb-3.5">
          <button
            type="button"
            className="p-1 -ml-1 text-white hover:bg-[#18181B] rounded-full transition-colors cursor-pointer"
            title="Back"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </button>
          <h1 className="text-lg font-bold text-white tracking-tight">
            Chat Detail
          </h1>
        </div>

        {/* Desktop Header Top Bar (shown on desktop) */}
        <div className="hidden md:flex items-center justify-between mb-3.5">
          <h1 className="text-xl font-bold text-white tracking-tight">
            Echo
          </h1>

          {/* Desktop Compose Icon Button with outside-click detection */}
          <div className="relative" ref={composeMenuRef}>
            <button
              type="button"
              onClick={() => setIsComposeMenuOpen((prev) => !prev)}
              title="New message"
              className={[
                'p-2 rounded-xl transition-all cursor-pointer border',
                isComposeMenuOpen
                  ? 'bg-primary text-[#09090B] border-primary'
                  : 'text-text-secondary hover:text-white hover:bg-[#18181B] border-transparent',
              ].join(' ')}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="w-4 h-4"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
              </svg>
            </button>

            {/* Redesigned Floating Popup matching current design system */}
            {isComposeMenuOpen && (
              <div className="absolute right-0 top-11 z-50 w-64 border border-[#27272A] bg-[#18181B] p-2 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-150 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsComposeMenuOpen(false);
                    setIsNewChatOpen(true);
                  }}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-[#27272A] transition-all cursor-pointer flex items-center gap-3 group"
                >
                  <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-[#09090B] transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-4 h-4"
                    >
                      <path fillRule="evenodd" d="M4.848 2.771A49.144 49.144 0 0 1 12 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 0 1-3.476.383.39.39 0 0 0-.297.17l-2.755 4.133a.75.75 0 0 1-1.248 0l-2.755-4.133a.39.39 0 0 0-.297-.17 48.9 48.9 0 0 1-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97Z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white group-hover:text-primary transition-colors">
                      New Direct Message
                    </p>
                    <p className="text-[11px] text-[#71717A] truncate">
                      Start a 1-to-1 conversation
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsComposeMenuOpen(false);
                    setIsNewGroupOpen(true);
                  }}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-[#27272A] transition-all cursor-pointer flex items-center gap-3 group border-t border-[#27272A]/50"
                >
                  <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-[#09090B] transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      className="w-4 h-4"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372A3.375 3.375 0 0 0 21 16.125a3.375 3.375 0 0 0-3.375-3.375h-.006a5.252 5.252 0 0 1-10.238 0H7.5A3.375 3.375 0 0 0 4.125 16.125 3.375 3.375 0 0 0 7.5 19.5c.91 0 1.787-.144 2.625-.372M15 19.128a5.249 5.249 0 0 1-4.5 0M15 19.128V18a3 3 0 1 0-6 0v1.128m6 0a6 6 0 0 0 3-5.197M9 19.128a6 6 0 0 1-3-5.197m8.25-5.053a2.25 2.25 0 1 0-4.5 0 2.25 2.25 0 0 0 4.5 0Zm7.5 1.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm-15 0a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Z" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white group-hover:text-primary transition-colors">
                      New Group
                    </p>
                    <p className="text-[11px] text-[#71717A] truncate">
                      Create group with 3+ members
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Search input with rounded pill matching reference screenshot */}
        <div className="relative flex items-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
          </svg>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className={[
              'w-full border border-[#27272A] bg-[#1C1C1F] py-2.5 pl-9 pr-8 text-xs text-white rounded-xl',
              'placeholder:text-[#71717A] transition-all',
              'focus:border-primary focus:ring-2 focus:ring-primary/20',
            ].join(' ')}
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#71717A] hover:text-white rounded-full cursor-pointer text-xs font-bold"
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* List content */}
      <div className="flex-1 overflow-y-auto py-1">
        {isLoading && <ConversationListSkeleton />}

        {isError && !isLoading && (
          <div className="py-8">
            <ErrorState
              message={
                error instanceof Error
                  ? error.message
                  : 'Failed to load conversations'
              }
              onRetry={() => refetch()}
            />
          </div>
        )}

        {!isLoading && !isError && filteredConversations.length === 0 && (
          <div className="py-12 px-4 text-center">
            <EmptyState
              title={
                searchQuery.trim()
                  ? 'No conversations found'
                  : 'No conversations yet'
              }
              description={
                searchQuery.trim()
                  ? `No chats match "${searchQuery}".`
                  : 'Start a direct chat or create a group.'
              }
            />
            {!searchQuery.trim() && (
              <div className="mt-4 flex flex-col gap-2 max-w-xs mx-auto">
                <button
                  type="button"
                  onClick={() => setIsNewChatOpen(true)}
                  className="w-full py-2.5 px-4 text-xs bg-primary text-primary-fg hover:bg-primary-hover rounded-xl transition-all font-medium cursor-pointer shadow-xs"
                >
                  + Start Direct Message
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewGroupOpen(true)}
                  className="w-full py-2.5 px-4 text-xs bg-secondary text-secondary-fg hover:bg-secondary-hover border border-border rounded-xl transition-all font-medium cursor-pointer shadow-xs"
                >
                  + Create Group
                </button>
              </div>
            )}
          </div>
        )}

        {!isLoading && !isError && filteredConversations.length > 0 && (
          <div className="space-y-0.5">
            {filteredConversations.map((conv) => (
              <ConversationListItem
                key={conv._id}
                conversation={conv}
                isSelected={conv._id === selectedId}
                onClick={() => onSelect?.(conv._id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Mobile Floating Action Button (FAB) matching screenshot */}
      <div className="md:hidden absolute bottom-6 right-5 z-30">
        <button
          type="button"
          onClick={() => setIsNewChatOpen(true)}
          className="h-13 w-13 rounded-2xl bg-primary text-[#09090B] flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Compose message"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            className="w-6 h-6"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
          </svg>
        </button>
      </div>

      {/* Dialog Modals */}
      <NewConversationDialog
        open={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
      />

      <CreateGroupDialog
        open={isNewGroupOpen}
        onClose={() => setIsNewGroupOpen(false)}
      />
    </aside>
  );
}
