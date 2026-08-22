'use client';

import { useState } from 'react';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Avatar } from '@/shared/components/ui/Avatar';
import { UserSearch } from '@/features/users/components/UserSearch';
import { useCreateGroup } from '../hooks/useGroupActions';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import type { User } from '@/shared/types/user';

interface CreateGroupDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CreateGroupDialog({ open, onClose }: CreateGroupDialogProps) {
  const { user: currentUser } = useAuth();
  const [name, setName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const { createGroup, isLoading, isError, error } = useCreateGroup(() => {
    handleClose();
  });

  const handleClose = () => {
    setName('');
    setSelectedUsers([]);
    setFormError(null);
    onClose();
  };

  const handleToggleUser = (user: User) => {
    setFormError(null);
    setSelectedUsers((prev) => {
      const exists = prev.some((u) => u._id === user._id);
      if (exists) {
        return prev.filter((u) => u._id !== user._id);
      }
      return [...prev, user];
    });
  };

  const handleRemoveUser = (userId: string) => {
    setSelectedUsers((prev) => prev.filter((u) => u._id !== userId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setFormError('Please enter a group name');
      return;
    }

    if (selectedUsers.length < 2) {
      setFormError('Please select at least 2 participants (groups require 3+ members total)');
      return;
    }

    setFormError(null);
    createGroup({
      name: trimmedName,
      participantIds: selectedUsers.map((u) => u._id),
    });
  };

  const isValid = name.trim().length > 0 && selectedUsers.length >= 2;

  const excludeIds = currentUser?._id
    ? [currentUser._id]
    : [];

  return (
    <Modal open={open} onClose={handleClose} title="Create New Group">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Error message */}
        {(formError || isError) && (
          <div className="p-3 bg-error-bg border border-error-border text-xs text-error-text rounded-xl">
            {formError ||
              (error instanceof Error
                ? error.message
                : 'Failed to create group. Please try again.')}
          </div>
        )}

        {/* Group Name input with rounded-xl */}
        <div className="space-y-1">
          <label
            htmlFor="group-name"
            className="block text-xs font-bold text-text-primary"
          >
            Group Name <span className="text-error-text">*</span>
          </label>
          <input
            id="group-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFormError(null);
            }}
            placeholder="e.g. Project Team, Book Club..."
            disabled={isLoading}
            className={[
              'w-full px-3.5 py-2.5 text-sm bg-bg-subtle text-text-primary border border-border rounded-xl',
              'placeholder:text-text-muted transition-all',
              'focus:border-border-focus focus:bg-surface focus:ring-2 focus:ring-focus-ring/30',
              'disabled:opacity-60 disabled:cursor-not-allowed',
            ].join(' ')}
          />
        </div>

        {/* Selected Participants Chips with rounded-full */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-text-primary">
              Participants ({selectedUsers.length} selected)
            </span>
            <span
              className={
                selectedUsers.length >= 2
                  ? 'text-green-600 font-bold'
                  : 'text-text-muted'
              }
            >
              Min 2 required
            </span>
          </div>

          {selectedUsers.length > 0 ? (
            <div className="flex flex-wrap gap-2 p-2.5 bg-bg-subtle border border-border rounded-xl max-h-28 overflow-y-auto">
              {selectedUsers.map((user) => (
                <span
                  key={user._id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface border border-border/80 text-xs text-text-primary rounded-full shadow-2xs"
                >
                  <Avatar name={user.name} size="sm" className="!h-5 !w-5 !text-[9px] rounded-full" />
                  <span className="max-w-28 truncate font-medium">{user.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveUser(user._id)}
                    className="text-text-muted hover:text-error-text ml-0.5 cursor-pointer font-bold"
                    title={`Remove ${user.name}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-text-muted italic py-1">
              No participants added yet. Search below to add members.
            </p>
          )}
        </div>

        {/* User Search */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-text-secondary">
            Add Members:
          </label>
          <UserSearch
            onSelectUser={handleToggleUser}
            selectedUserIds={selectedUsers.map((u) => u._id)}
            excludeUserIds={excludeIds}
            placeholder="Search person to add..."
            autoFocus={false}
          />
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/40">
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isLoading}
            disabled={!isValid || isLoading}
          >
            Create Group
          </Button>
        </div>
      </form>
    </Modal>
  );
}
