'use client';

import { useState } from 'react';
import { Avatar } from '@/shared/components/ui/Avatar';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { useGroupManagement } from '@/features/groups/hooks/useGroupActions';
import { getConversationDisplayName } from '../utils/getConversationName';
import { getKnownUser } from '@/features/users/utils/knownUsers';
import type { Conversation } from '@/features/conversations/types';
import type { User } from '@/shared/types/user';

interface ConversationProfilePanelProps {
  conversation: Conversation;
  onClose: () => void;
}

export function ConversationProfilePanel({
  conversation,
  onClose,
}: ConversationProfilePanelProps) {
  const { user: currentUser } = useAuth();
  const [isMuted, setIsMuted] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(conversation.name || '');
  const [actionError, setActionError] = useState<string | null>(null);

  const isGroup = Boolean(
    conversation.isGroup ||
      conversation.type === 'group' ||
      (conversation.participants && conversation.participants.length > 2),
  );

  const currentUserId = currentUser?._id;
  const admins = conversation.admins || [];
  const isAdmin = admins.some((admin) =>
    typeof admin === 'object' ? admin._id === currentUserId : admin === currentUserId,
  );

  const isUserAdmin = (userId: string) => {
    return admins.some((admin) =>
      typeof admin === 'object' ? admin._id === userId : admin === userId,
    );
  };

  const otherParticipant = !isGroup
    ? (conversation.participant ||
        (conversation.participants?.find((p) => {
          const id = typeof p === 'object' && p !== null ? (p as User)._id : p;
          return id !== currentUser?._id;
        }) as User | undefined))
    : undefined;

  const displayName = getConversationDisplayName(conversation, currentUser);

  const {
    renameGroupAsync,
    isRenaming,
    promoteAdminAsync,
    isPromoting,
    removeParticipantAsync,
    isRemoving,
    leaveGroupAsync,
    isLeaving,
  } = useGroupManagement(conversation._id);

  const handleSaveName = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    try {
      await renameGroupAsync({ name: trimmed });
      setIsEditingName(false);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to rename group');
    }
  };

  const handlePromote = async (userId: string) => {
    try {
      await promoteAdminAsync(userId);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to promote member');
    }
  };

  const handleRemove = async (userId: string) => {
    try {
      await removeParticipantAsync(userId);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to remove member');
    }
  };

  const handleLeave = async () => {
    if (!window.confirm('Are you sure you want to leave this group?')) return;
    try {
      if (currentUserId) {
        await leaveGroupAsync(currentUserId);
        onClose();
      }
    } catch (err: any) {
      setActionError(err?.message || 'Failed to leave group');
    }
  };

  const rawParticipants =
    conversation.participants && conversation.participants.length > 0
      ? conversation.participants
      : (conversation.participant ? [conversation.participant] : []);

  const participants: User[] = rawParticipants.map((p) =>
    typeof p === 'object' ? p : (getKnownUser(p) || { _id: p, name: 'User', phone: '', createdAt: '' }),
  );

  return (
    <aside className="w-72 lg:w-80 h-full bg-[#121214] border-l border-[#1E1E22] flex flex-col shrink-0 select-none justify-between overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        {/* Top Close Row */}
        <div className="flex items-center justify-end px-4 py-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#71717A] hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer"
            title="Close panel"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="w-4 h-4"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {actionError && (
          <div className="p-3 bg-error-bg border-b border-error-border text-xs text-error-text flex items-center justify-between mx-4 rounded-xl mb-3">
            <span>{actionError}</span>
            <button onClick={() => setActionError(null)} className="font-bold">×</button>
          </div>
        )}

        {/* Hero Section */}
        <div className="px-6 pb-5 flex flex-col items-center justify-center text-center">
          <div className="h-20 w-20 rounded-full bg-[#1C1C1F] border-2 border-[#27272A] flex items-center justify-center text-2xl font-bold text-primary shadow-inner mb-3.5">
            {displayName.slice(0, 2).toUpperCase()}
          </div>

          {/* Group / Contact Title with Edit Pen */}
          {isEditingName && isGroup ? (
            <form onSubmit={handleSaveName} className="w-full flex items-center gap-1.5 mt-1">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                autoFocus
                className="flex-1 px-3 py-1.5 text-xs bg-[#1C1C1F] border border-primary rounded-xl text-white focus:ring-2 focus:ring-primary/40"
                placeholder="Group name"
              />
              <button
                type="submit"
                disabled={isRenaming}
                className="p-1.5 bg-primary text-[#09090B] rounded-xl font-bold text-xs cursor-pointer"
              >
                ✓
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameInput(conversation.name || '');
                  setIsEditingName(false);
                }}
                className="p-1.5 bg-[#27272A] text-[#A1A1AA] rounded-xl text-xs cursor-pointer"
              >
                ✕
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-center gap-1.5 max-w-full">
              <h3 className="text-base font-bold text-white truncate">
                {displayName}
              </h3>
              {isGroup && isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(conversation.name || '');
                    setIsEditingName(true);
                  }}
                  className="p-1 text-[#71717A] hover:text-primary transition-colors cursor-pointer"
                  title="Rename group"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    className="w-3.5 h-3.5"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                </button>
              )}
            </div>
          )}

          <p className="text-xs text-[#71717A] mt-1 leading-relaxed">
            {isGroup
              ? 'Group discussion and collaboration channel.'
              : 'Direct messaging and collaboration.'}
          </p>
        </div>

        {/* 3 Action Tiles: Mute, Search, Files */}
        <div className="px-5 pb-5">
          <div className="grid grid-cols-3 gap-2">
            {/* Mute */}
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              className={[
                'flex flex-col items-center justify-center p-3 rounded-2xl border transition-all cursor-pointer gap-1.5',
                isMuted
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'bg-[#18181B] border-[#27272A] text-[#A1A1AA] hover:text-white hover:bg-[#1E1E22]',
              ].join(' ')}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="w-4 h-4"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
              </svg>
              <span className="text-[11px] font-medium">{isMuted ? 'Muted' : 'Mute'}</span>
            </button>

            {/* Search */}
            <button
              type="button"
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#18181B] border border-[#27272A] text-[#A1A1AA] hover:text-white hover:bg-[#1E1E22] transition-all cursor-pointer gap-1.5"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="w-4 h-4"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
              </svg>
              <span className="text-[11px] font-medium">Search</span>
            </button>

            {/* Files */}
            <button
              type="button"
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#18181B] border border-[#27272A] text-[#A1A1AA] hover:text-white hover:bg-[#1E1E22] transition-all cursor-pointer gap-1.5"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="w-4 h-4"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
              </svg>
              <span className="text-[11px] font-medium">Files</span>
            </button>
          </div>
        </div>

        {/* MEMBERS Section */}
        <div className="px-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#71717A] tracking-wider uppercase">
              Members ({participants.length})
            </span>
          </div>

          {/* Members list with real names and roles */}
          <div className="space-y-1.5">
            {participants.map((p) => {
              const isSelf = p._id === currentUserId;
              const memberIsAdmin = isUserAdmin(p._id);
              const memberName = isSelf ? (currentUser?.name ? `${currentUser.name} (You)` : 'You') : (p.name || p.phone || 'User');
              const role = memberIsAdmin ? 'Admin' : 'Member';

              return (
                <div
                  key={p._id}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-[#18181B] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative shrink-0">
                      <Avatar name={memberName} size="sm" className="!h-8 !w-8 !text-xs rounded-full" />
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-primary border-2 border-[#121214]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {memberName}
                      </p>
                      <p className="text-[10px] text-[#71717A] truncate">
                        {role}
                      </p>
                    </div>
                  </div>

                  {isAdmin && !isSelf && (
                    <div className="flex items-center gap-1 shrink-0">
                      {!memberIsAdmin && (
                        <button
                          type="button"
                          onClick={() => handlePromote(p._id)}
                          disabled={isPromoting}
                          className="text-[10px] text-text-secondary hover:text-primary px-1.5 py-0.5 border border-[#27272A] rounded cursor-pointer"
                        >
                          Promote
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemove(p._id)}
                        disabled={isRemoving}
                        className="text-[10px] text-error-text hover:underline px-1 cursor-pointer font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Red Leave Group Button at Bottom */}
      {isGroup && (
        <div className="p-4 border-t border-[#1E1E22] bg-[#121214] shrink-0">
          <button
            type="button"
            onClick={handleLeave}
            disabled={isLeaving}
            className="w-full py-2.5 px-4 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-bold text-xs transition-all cursor-pointer shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="w-4 h-4"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
            </svg>
            {isLeaving ? 'Leaving...' : 'Leave Group'}
          </button>
        </div>
      )}
    </aside>
  );
}
