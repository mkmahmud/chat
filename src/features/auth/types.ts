import type { User } from '@/shared/types/user';

/** Request body for POST /auth/login */
export interface LoginRequest {
  phone: string;
  name: string;
}

/** Response from POST /auth/login */
export interface LoginResponse {
  token: string;
  user: User;
}

/** Response from GET /auth/me — returns the User directly (no wrapper) */
export type MeResponse = User;
