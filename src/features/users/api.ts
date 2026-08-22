import { apiClient } from '@/lib/api/client';
import { getKnownUser, registerKnownUsers } from './utils/knownUsers';
import type { User } from '@/shared/types/user';
import type { SearchUsersResponse } from './types';

export async function searchUsers(query: string): Promise<User[]> {
  const trimmed = query.trim();
  const path = trimmed
    ? `/users/search?q=${encodeURIComponent(trimmed)}`
    : `/users/search?q=`;

  try {
    const res = await apiClient.get<SearchUsersResponse | User[]>(path);
    const users: User[] = Array.isArray(res)
      ? res
      : (Array.isArray((res as any)?.data) ? (res as any).data : []);
    if (users.length > 0) {
      registerKnownUsers(users);
    }
    return users;
  } catch {
    return [];
  }
}

/**
 * Fetch a single user by ID or search query
 */
export async function getUserById(userId: string): Promise<User | null> {
  if (!userId) return null;
  const cached = getKnownUser(userId);
  if (cached && (cached.name || cached.phone)) return cached;

  try {
    const res = await apiClient.get<User | { data: User }>(`/users/${userId}`);
    const user: User = (res as any)?.data || res;
    if (user && (user.name || user.phone)) {
      registerKnownUsers([user]);
      return user;
    }
  } catch {
    // ignore
  }

  try {
    const res = await apiClient.get<SearchUsersResponse | User[]>(
      `/users/search?q=${encodeURIComponent(userId)}`,
    );
    const list: User[] = Array.isArray(res) ? res : (res as any)?.data ?? [];
    if (list.length > 0) {
      registerKnownUsers(list);
      return list[0];
    }
  } catch {
    // ignore
  }

  return null;
}

/**
 * Pre-fetch and hydrate users from common prefixes into knownUsers cache
 */
let hydrationPromise: Promise<void> | null = null;

export function hydrateAllKnownUsers(): Promise<void> {
  if (hydrationPromise) return hydrationPromise;

  hydrationPromise = (async () => {
    try {
      const letters = 'abcdefghijklmnopqrstuvwxyz0123456789+'.split('');
      const queries = ['', ...letters];

      const results = await Promise.allSettled(
        queries.map((q) =>
          apiClient.get<SearchUsersResponse | User[]>(`/users/search?q=${encodeURIComponent(q)}`),
        ),
      );

      const allUsers: User[] = [];
      results.forEach((r) => {
        if (r.status === 'fulfilled') {
          const val = r.value as any;
          const list: User[] = Array.isArray(val)
            ? val
            : (Array.isArray(val?.data) ? val.data : []);
          allUsers.push(...list);
        }
      });

      if (allUsers.length > 0) {
        registerKnownUsers(allUsers);
      }
    } catch {
      // ignore
    }
  })();

  return hydrationPromise;
}
