'use client';

import { useEffect } from 'react';
import { useUserSearch } from '../hooks/useUserSearch';
import { registerKnownUsers } from '../utils/knownUsers';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Spinner } from '@/shared/components/ui/Spinner';
import type { User } from '@/shared/types/user';

interface UserSearchProps {
  onSelectUser: (user: User) => void;
  selectedUserIds?: string[];
  excludeUserIds?: string[];
  placeholder?: string;
  autoFocus?: boolean;
}

export function UserSearch({
  onSelectUser,
  selectedUserIds = [],
  excludeUserIds = [],
  placeholder = 'Search by name or phone...',
  autoFocus = true,
}: UserSearchProps) {
  const { query, setQuery, users, isLoading, isError, error, debouncedQuery } =
    useUserSearch();

  useEffect(() => {
    if (users && users.length > 0) {
      registerKnownUsers(users);
    }
  }, [users]);

  const filteredUsers = users.filter((u) => !excludeUserIds.includes(u._id));

  return (
    <div className="flex flex-col w-full">
      {/* Search Input Box with rounded-xl */}
      <div className="relative mb-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={[
            'w-full px-3.5 py-2.5 text-sm bg-bg-subtle text-text-primary border border-border rounded-xl',
            'placeholder:text-text-muted transition-all',
            'focus:border-border-focus focus:bg-surface focus:ring-2 focus:ring-focus-ring/30',
          ].join(' ')}
        />
        {isLoading && (
          <div className="absolute right-3.5 top-3">
            <Spinner size={18} className="text-primary" />
          </div>
        )}
      </div>

      {/* Results / Feedback Area with rounded-xl */}
      <div className="max-h-64 overflow-y-auto divide-y divide-border/20 border border-border/60 bg-surface rounded-xl overflow-hidden shadow-2xs">
        {/* Initial Prompt when query is empty */}
        {!query.trim() && (
          <div className="py-8 text-center text-xs text-text-muted px-4">
            Type a name or phone number to search for people.
          </div>
        )}

        {/* Loading state for initial fetch */}
        {isLoading && filteredUsers.length === 0 && (
          <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-text-muted">
            <Spinner size={20} className="text-primary" />
            <span>Searching users...</span>
          </div>
        )}

        {/* Error state */}
        {isError && !isLoading && (
          <div className="py-6 text-center text-xs text-error-text px-4">
            {error instanceof Error ? error.message : 'Failed to search users'}
          </div>
        )}

        {/* Empty state when searched and no results */}
        {!isLoading &&
          !isError &&
          debouncedQuery.trim() &&
          filteredUsers.length === 0 && (
            <div className="py-8 text-center text-xs text-text-muted px-4">
              No users found matching &quot;{debouncedQuery}&quot;.
            </div>
          )}

        {/* User result items */}
        {!isError &&
          filteredUsers.map((user) => {
            const isSelected = selectedUserIds.includes(user._id);

            return (
              <button
                key={user._id}
                type="button"
                onClick={() => onSelectUser(user)}
                className={[
                  'w-full flex items-center justify-between p-3 text-left transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-secondary text-secondary-fg'
                    : 'hover:bg-surface-hover text-text-primary',
                ].join(' ')}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={user.name} size="sm" className="rounded-full" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{user.name}</p>
                    <p className="text-xs text-text-muted truncate">
                      {user.phone}
                    </p>
                  </div>
                </div>

                {isSelected && (
                  <span className="text-xs font-bold text-primary px-2.5 py-0.5 border border-primary bg-surface rounded-full">
                    Selected
                  </span>
                )}
              </button>
            );
          })}
      </div>
    </div>
  );
}
