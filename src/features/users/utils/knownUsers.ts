import type { User } from '@/shared/types/user';

const STORAGE_KEY = 'echo_known_users_map';

// In-memory cache
const memoryCache = new Map<string, User>();

/**
 * Get a cached user by ID or phone
 */
export function getKnownUser(userIdOrPhone?: string): User | null {
  if (!userIdOrPhone) return null;

  // Check in-memory
  if (memoryCache.has(userIdOrPhone)) {
    return memoryCache.get(userIdOrPhone)!;
  }

  // Check localStorage in browser
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed[userIdOrPhone]) {
          memoryCache.set(userIdOrPhone, parsed[userIdOrPhone]);
          return parsed[userIdOrPhone];
        }
      }
    } catch {
      // ignore
    }
  }

  return null;
}

/**
 * Register one or more known users into cache and localStorage
 */
export function registerKnownUsers(users: (User | null | undefined)[]) {
  if (typeof window === 'undefined') return;

  const validUsers = users.filter((u): u is User => Boolean(u && (u._id || (u as any).id)));
  if (validUsers.length === 0) return;

  validUsers.forEach((u) => {
    const id = u._id || (u as any).id;
    if (id) memoryCache.set(id, u);
    if (u.phone) memoryCache.set(u.phone, u);
  });

  try {
    let currentMap: Record<string, User> = {};
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      currentMap = JSON.parse(stored);
    }

    validUsers.forEach((u) => {
      const id = u._id || (u as any).id;
      if (id) currentMap[id] = u;
      if (u.phone) currentMap[u.phone] = u;
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentMap));
  } catch {
    // ignore
  }
}
