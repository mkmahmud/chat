'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchUsers } from '../api';
import { useDebounce } from '@/shared/hooks/useDebounce';
import type { User } from '@/shared/types/user';

export function useUserSearch() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);

  const trimmed = debouncedQuery.trim();

  const queryResult = useQuery<User[]>({
    queryKey: ['users', 'search', trimmed],
    queryFn: () => searchUsers(trimmed),
    enabled: Boolean(trimmed),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  return {
    query,
    setQuery,
    debouncedQuery,
    users: queryResult.data ?? [],
    isLoading: queryResult.isLoading && Boolean(trimmed),
    isFetching: queryResult.isFetching,
    isError: queryResult.isError,
    error: queryResult.error,
    refetch: queryResult.refetch,
  };
}
