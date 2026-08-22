const STORAGE_KEY = 'auth_token';

/**
 * Read the stored auth token.
 * Returns `null` during SSR or when no token is stored.
 */
export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEY);
}

/**
 * Persist an auth token to localStorage.
 */
export function setToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, token);
}

/**
 * Remove the stored auth token.
 */
export function clearToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
