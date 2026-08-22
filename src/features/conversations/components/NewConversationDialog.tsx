'use client';

import { Modal } from '@/shared/components/ui/Modal';
import { UserSearch } from '@/features/users/components/UserSearch';
import { useStartConversation } from '../hooks/useStartConversation';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { registerKnownUsers } from '@/features/users/utils/knownUsers';
import { Spinner } from '@/shared/components/ui/Spinner';
import type { User } from '@/shared/types/user';

interface NewConversationDialogProps {
  open: boolean;
  onClose: () => void;
}

export function NewConversationDialog({
  open,
  onClose,
}: NewConversationDialogProps) {
  const { user: currentUser } = useAuth();
  const { startConversation, isLoading, isError, error } =
    useStartConversation(() => {
      onClose();
    });

  const handleSelectUser = (selectedUser: User) => {
    if (isLoading) return;
    registerKnownUsers([selectedUser]);
    startConversation({ userId: selectedUser._id });
  };

  return (
    <Modal open={open} onClose={onClose} title="New Direct Message">
      <div className="space-y-4">
        <p className="text-xs text-text-secondary">
          Select a user to start a 1-to-1 conversation.
        </p>

        {isError && (
          <div className="p-2.5 bg-error-bg border border-error-border text-xs text-error-text rounded-xl">
            {error instanceof Error
              ? error.message
              : 'Failed to start conversation. Please try again.'}
          </div>
        )}

        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-sm text-text-muted">
            <Spinner size={24} className="text-primary" />
            <span>Opening conversation...</span>
          </div>
        ) : (
          <UserSearch
            onSelectUser={handleSelectUser}
            excludeUserIds={currentUser?._id ? [currentUser._id] : []}
            placeholder="Search person by name or phone..."
          />
        )}
      </div>
    </Modal>
  );
}
