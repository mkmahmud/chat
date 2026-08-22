'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { Avatar } from '@/shared/components/ui/Avatar';
import { UserProfileDialog } from '@/features/auth/components/UserProfileDialog';
import { NewConversationDialog } from '@/features/conversations/components/NewConversationDialog';
import { CreateGroupDialog } from '@/features/groups/components/CreateGroupDialog';

interface NavRailProps {
  activeTab?: 'chats' | 'groups' | 'settings';
  onTabChange?: (tab: 'chats' | 'groups' | 'settings') => void;
}

export function NavRail({
  activeTab = 'chats',
  onTabChange,
}: NavRailProps) {
  const { user } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isNewGroupOpen, setIsNewGroupOpen] = useState(false);

  const plusMenuRef = useRef<HTMLDivElement | null>(null);

  // Close popup menu when clicking outside or pressing Escape
  useEffect(() => {
    if (!isPlusMenuOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (
        plusMenuRef.current &&
        !plusMenuRef.current.contains(e.target as Node)
      ) {
        setIsPlusMenuOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setIsPlusMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPlusMenuOpen]);

  return (
    <nav className="w-16 sm:w-18 h-full bg-[#09090B] border-r border-[#1E1E22] flex flex-col items-center justify-between py-4 select-none shrink-0 z-20">
      {/* Top: Echo Brand Logo & Main Nav Icons */}
      <div className="flex flex-col items-center gap-6 w-full">
        {/* App Logo Icon Tile */}
        <div
          className="h-10 w-10 rounded-2xl bg-[#18181B] border border-[#27272A] flex items-center justify-center text-primary shadow-xs cursor-pointer hover:border-primary/50 transition-colors"
          title="Echo Chat"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            className="w-5 h-5 text-primary"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a10 10 0 0 0-7.07 17.07M12 6a6 6 0 0 0-4.24 10.24M12 10a2 2 0 0 0-1.41 3.41" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a10 10 0 0 1 7.07 17.07M12 6a6 6 0 0 1 4.24 10.24M12 10a2 2 0 0 1 1.41 3.41" />
          </svg>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex flex-col items-center gap-3 w-full px-2">
          {/* Chats Icon Button (Active Emerald Green) */}
          <button
            type="button"
            onClick={() => onTabChange?.('chats')}
            className={[
              'h-11 w-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer',
              activeTab === 'chats'
                ? 'bg-primary text-[#09090B] shadow-md shadow-primary/20 scale-105'
                : 'text-[#71717A] hover:text-white hover:bg-[#18181B]',
            ].join(' ')}
            title="Chats"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-5 h-5"
            >
              <path fillRule="evenodd" d="M4.848 2.771A49.144 49.144 0 0 1 12 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 0 1-3.476.383.39.39 0 0 0-.297.17l-2.755 4.133a.75.75 0 0 1-1.248 0l-2.755-4.133a.39.39 0 0 0-.297-.17 48.9 48.9 0 0 1-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97Z" clipRule="evenodd" />
            </svg>
          </button>

          {/* Groups / Contacts Icon Button */}
          <button
            type="button"
            onClick={() => {
              onTabChange?.('groups');
              setIsNewGroupOpen(true);
            }}
            className={[
              'h-11 w-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer',
              activeTab === 'groups'
                ? 'bg-primary text-[#09090B] shadow-md shadow-primary/20'
                : 'text-[#71717A] hover:text-white hover:bg-[#18181B]',
            ].join(' ')}
            title="Groups / Contacts"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="w-5 h-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372A3.375 3.375 0 0 0 21 16.125a3.375 3.375 0 0 0-3.375-3.375h-.006a5.252 5.252 0 0 1-10.238 0H7.5A3.375 3.375 0 0 0 4.125 16.125 3.375 3.375 0 0 0 7.5 19.5c.91 0 1.787-.144 2.625-.372M15 19.128a5.249 5.249 0 0 1-4.5 0M15 19.128V18a3 3 0 1 0-6 0v1.128m6 0a6 6 0 0 0 3-5.197M9 19.128a6 6 0 0 1-3-5.197m8.25-5.053a2.25 2.25 0 1 0-4.5 0 2.25 2.25 0 0 0 4.5 0Zm7.5 1.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm-15 0a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Z" />
            </svg>
          </button>

          {/* Settings Icon Button */}
          <button
            type="button"
            onClick={() => setIsProfileOpen(true)}
            className={[
              'h-11 w-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer',
              'text-[#71717A] hover:text-white hover:bg-[#18181B]',
            ].join(' ')}
            title="Settings & Profile"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="w-5 h-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 0 1 0 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 0 1 0-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom: Plus action button & User avatar */}
      <div className="flex flex-col items-center gap-4 w-full px-2 relative">
        {/* Plus Button with Dropdown matching design system */}
        <div className="relative" ref={plusMenuRef}>
          <button
            type="button"
            onClick={() => setIsPlusMenuOpen((prev) => !prev)}
            className={[
              'h-10 w-10 rounded-full border flex items-center justify-center transition-all cursor-pointer shadow-md',
              isPlusMenuOpen
                ? 'bg-primary text-[#09090B] border-primary scale-105'
                : 'bg-[#18181B] hover:bg-primary hover:text-[#09090B] border-[#27272A] text-primary',
            ].join(' ')}
            title="Create New"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              className={[
                'w-4 h-4 transition-transform duration-150',
                isPlusMenuOpen ? 'rotate-45' : '',
              ].join(' ')}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </button>

          {/* Redesigned Floating Popup matching emerald green dark design system */}
          {isPlusMenuOpen && (
            <div className="absolute left-14 bottom-0 z-50 w-64 border border-[#27272A] bg-[#18181B] p-2 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-150 space-y-1">
              {/* Option 1: New Direct Message */}
              <button
                type="button"
                onClick={() => {
                  setIsPlusMenuOpen(false);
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

              {/* Option 2: New Group */}
              <button
                type="button"
                onClick={() => {
                  setIsPlusMenuOpen(false);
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

        {/* User Profile Avatar at Bottom */}
        <button
          type="button"
          onClick={() => setIsProfileOpen(true)}
          className="h-10 w-10 rounded-full overflow-hidden border-2 border-border/80 hover:border-primary transition-all cursor-pointer"
          title={`Signed in as ${user?.name || 'User'}`}
        >
          <Avatar
            name={user?.name || 'User'}
            size="sm"
            className="!h-full !w-full !text-xs rounded-full"
          />
        </button>
      </div>

      {/* Dialog Modals */}
      <UserProfileDialog
        open={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />

      <NewConversationDialog
        open={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
      />

      <CreateGroupDialog
        open={isNewGroupOpen}
        onClose={() => setIsNewGroupOpen(false)}
      />
    </nav>
  );
}
