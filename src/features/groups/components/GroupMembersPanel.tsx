'use client';

import { useState } from 'react';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Avatar } from '@/shared/components/ui/Avatar';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { useGroupManagement } from '../hooks/useGroupActions';
import type { Conversation } from '@/features/conversations/types';
import type { User } from '@/shared/types/user';

interface GroupMembersPanelProps {
  open: boolean;
  onClose: () => void;
  conversation: Conversation;
}

export function GroupMembersPanel({
  open,
  onClose,
  conversation,
}: GroupMembersPanelProps) {
  const { user: currentUser } = useAuth();
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(conversation.name || '');
  const [actionError, setActionError] = useState<string | null>(null);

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

  const currentUserId = currentUser?._id;

  // Check if current user is an admin of the group
  const admins = conversation.admins || [];
  const isAdmin = admins.some((admin) =>
    typeof admin === 'object' ? admin._id === currentUserId : admin === currentUserId,
  );

  const isUserAdmin = (userId: string) => {
    return admins.some((admin) =>
      typeof admin === 'object' ? admin._id === userId : admin === userId,
    );
  };

  const handleSaveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setActionError('Group name cannot be empty');
      return;
    }
    setActionError(null);
    try {
      await renameGroupAsync({ name: trimmed });
      setIsEditingName(false);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to rename group');
    }
  };

  const handlePromote = async (userId: string, userName: string) => {
    if (!window.confirm(`Promote ${userName} to group admin?`)) return;
    setActionError(null);
    try {
      await promoteAdminAsync(userId);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to promote member');
    }
  };

  const handleRemove = async (userId: string, userName: string) => {
    if (!window.confirm(`Remove ${userName} from this group?`)) return;
    setActionError(null);
    try {
      await removeParticipantAsync(userId);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to remove member');
    }
  };

  const handleLeave = async () => {
    if (
      !window.confirm(
        'Are you sure you want to leave this group? You will no longer receive new messages.',
      )
    ) {
      return;
    }
    setActionError(null);
    try {
      if (currentUserId) {
        await leaveGroupAsync(currentUserId);
        onClose();
      }
    } catch (err: any) {
      setActionError(err?.message || 'Failed to leave group');
    }
  };

  const participants: User[] = (conversation.participants || []).map((p) =>
    typeof p === 'object' ? p : { _id: p, name: 'User', phone: '', createdAt: '' },
  );

  return (
    <Modal open={open} onClose={onClose} title="Group Details & Members">
      <div className="space-y-5">
        {/* Action Error feedback */}
        {actionError && (
          <div className="p-2.5 bg-error-bg border border-error-border text-xs text-error-text flex items-center justify-between">
            <span>{actionError}</span>
            <button
              onClick={() => setActionError(null)}
              className="font-bold hover:underline ml-2"
            >
              ×
            </button>
          </div>
        )}

        {/* Group Name & Rename section */}
        <div className="p-3 bg-bg-subtle border border-border">
          <div className="text-xs font-medium text-text-secondary mb-1">Group Name</div>
          {isEditingName && isAdmin ? (
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Enter group name..."
                disabled={isRenaming}
                className="flex-1 px-2.5 py-1.5 text-sm bg-surface text-text-primary border border-border focus:border-border-focus"
              />
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleSaveName}
                loading={isRenaming}
                disabled={!nameInput.trim() || isRenaming}
              >
                Save
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsEditingName(false);
                  setNameInput(conversation.name || '');
                }}
                disabled={isRenaming}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-text-primary truncate">
                {conversation.name || 'Group Conversation'}
              </span>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setIsEditingName(true)}
                  className="text-xs text-primary hover:underline font-medium cursor-pointer"
                >
                  Rename
                </button>
              )}
            </div>
          )}
        </div>

        {/* Members List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
            <span>Members ({participants.length})</span>
            {isAdmin && <span className="text-primary text-[11px]">You are an admin</span>}
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-border/20 border border-border bg-surface">
            {participants.map((member) => {
              const isSelf = member._id === currentUserId;
              const memberIsAdmin = isUserAdmin(member._id);

              return (
                <div
                  key={member._id}
                  className="flex items-center justify-between p-3 gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={member.name || 'User'} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-text-primary truncate">
                          {member.name}
                        </span>
                        {isSelf && (
                          <span className="text-[10px] bg-secondary text-secondary-fg px-1 py-0.5 font-bold">
                            You
                          </span>
                        )}
                        {memberIsAdmin && (
                          <span className="text-[10px] bg-primary/10 text-primary border border-primary/30 px-1 py-0.5 font-bold">
                            Admin
                          </span>
                        )}
                      </div>
                      {member.phone && (
                        <p className="text-xs text-text-muted truncate">{member.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions per member */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isAdmin && !isSelf && (
                      <>
                        {!memberIsAdmin && (
                          <button
                            type="button"
                            onClick={() => handlePromote(member._id, member.name)}
                            disabled={isPromoting}
                            className="text-xs text-text-secondary hover:text-text-primary px-2 py-1 border border-border/60 hover:bg-surface-hover transition-colors"
                            title="Make group admin"
                          >
                            Make Admin
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemove(member._id, member.name)}
                          disabled={isRemoving}
                          className="text-xs text-error-text hover:bg-error-bg px-2 py-1 border border-error-border transition-colors"
                          title="Remove from group"
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Leave Group Action Footer */}
        <div className="pt-3 border-t border-border flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLeave}
            loading={isLeaving}
            className="text-error-text hover:bg-error-bg border border-error-border/60"
          >
            Leave Group
          </Button>

          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
