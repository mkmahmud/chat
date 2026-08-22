'use client';

import { useMemo, useRef, useState } from 'react';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Avatar } from '@/shared/components/ui/Avatar';
import { useGroupManagement } from '../hooks/useGroupActions';
import type { Conversation } from '@/features/conversations/types';
import type { User } from '@/shared/types/user';

interface GroupSettingsDialogProps {
  open: boolean;
  onClose: () => void;
  conversation: Conversation;
  currentUserId?: string;
}

function toUserId(value: string | User): string {
  return typeof value === 'string' ? value : value._id;
}

export function GroupSettingsDialog({
  open,
  onClose,
  conversation,
  currentUserId,
}: GroupSettingsDialogProps) {
  const [actionError, setActionError] = useState<string | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);

  const {
    renameGroupAsync,
    promoteAdminAsync,
    removeParticipantAsync,
    leaveGroupAsync,
    isPromoting,
    isRemoving,
    isRenaming,
    isLeaving,
  } = useGroupManagement(conversation._id);

  const adminIds = useMemo(() => {
    return new Set((conversation.admins ?? []).map((admin) => toUserId(admin)));
  }, [conversation.admins]);

  const isCurrentUserAdmin = currentUserId ? adminIds.has(currentUserId) : false;

  const sortedParticipants = useMemo(() => {
    const participants = [...(conversation.participants ?? [])].map((p) =>
      typeof p === 'object' ? p : { _id: p, name: 'User', phone: '', createdAt: '' },
    );
    participants.sort((a, b) => {
      const aIsSelf = a._id === currentUserId;
      const bIsSelf = b._id === currentUserId;
      if (aIsSelf && !bIsSelf) return -1;
      if (!aIsSelf && bIsSelf) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
    return participants;
  }, [conversation.participants, currentUserId]);

  const handleRenameSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);

    if (!isCurrentUserAdmin) {
      setActionError('Only group admins can rename the group.');
      return;
    }

    const nextName = renameInputRef.current?.value.trim() ?? '';
    if (!nextName) {
      setActionError('Group name cannot be empty.');
      return;
    }

    try {
      await renameGroupAsync({ name: nextName });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to rename group.');
    }
  };

  const handlePromote = async (userId: string) => {
    setActionError(null);

    if (!isCurrentUserAdmin) {
      setActionError('Only group admins can promote members.');
      return;
    }

    try {
      await promoteAdminAsync(userId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to promote member.');
    }
  };

  const handleRemove = async (userId: string) => {
    setActionError(null);

    if (!isCurrentUserAdmin) {
      setActionError('Only group admins can remove members.');
      return;
    }

    try {
      await removeParticipantAsync(userId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to remove member.');
    }
  };

  const handleLeave = async () => {
    setActionError(null);

    const shouldLeave = window.confirm('Leave this group? You will be removed from this conversation.');
    if (!shouldLeave || !currentUserId) return;

    try {
      await leaveGroupAsync(currentUserId);
      onClose();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to leave group.');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Group settings">
      <div className="space-y-4">
        {actionError && (
          <div className="border border-error-border bg-error-bg px-3 py-2 text-xs text-error-text">
            {actionError}
          </div>
        )}

        <form onSubmit={handleRenameSubmit} className="space-y-2 border border-border bg-bg-subtle p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-text-primary">Group name</p>
            {!isCurrentUserAdmin && (
              <span className="text-[11px] text-text-muted">Admin only</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={renameInputRef}
              key={`${conversation._id}-${open ? 'open' : 'closed'}`}
              defaultValue={conversation.name ?? ''}
              disabled={!isCurrentUserAdmin || isRenaming}
              className={[
                'w-full border border-border bg-surface px-3 py-2 text-sm text-text-primary',
                'placeholder:text-text-muted focus:border-border-focus',
                'disabled:opacity-60 disabled:cursor-not-allowed',
              ].join(' ')}
            />
            <Button
              type="submit"
              variant="secondary"
              size="sm"
              loading={isRenaming}
              disabled={!isCurrentUserAdmin || isRenaming}
            >
              Save
            </Button>
          </div>
        </form>

        <div className="border border-border bg-surface">
          <div className="border-b border-border px-3 py-2 text-xs font-semibold text-text-primary">
            Members ({sortedParticipants.length})
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-border/30">
            {sortedParticipants.map((participant) => {
              const participantId = participant._id;
              const isSelf = participantId === currentUserId;
              const isAdmin = adminIds.has(participantId);

              return (
                <div key={participantId} className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <div className="min-w-0 flex items-center gap-2.5">
                    <Avatar name={participant.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-text-primary">{participant.name}</p>
                      <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                        {participant.phone ? <span className="truncate">{participant.phone}</span> : null}
                        {isSelf ? <span className="border border-border px-1 py-0.5">You</span> : null}
                        {isAdmin ? (
                          <span className="border border-primary bg-secondary px-1 py-0.5 text-secondary-fg">Admin</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {isSelf ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleLeave}
                        loading={isLeaving}
                        disabled={isRemoving || isLeaving}
                        title="Leave group"
                      >
                        Leave
                      </Button>
                    ) : (
                      <>
                        {isCurrentUserAdmin && !isAdmin && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => handlePromote(participantId)}
                            loading={isPromoting}
                            disabled={isPromoting}
                            title="Promote to admin"
                          >
                            Promote
                          </Button>
                        )}
                        {isCurrentUserAdmin && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemove(participantId)}
                            loading={isRemoving}
                            disabled={isRemoving}
                            title="Remove member"
                          >
                            Remove
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
