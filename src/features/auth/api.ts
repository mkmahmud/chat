import { apiClient } from '@/lib/api/client';
import type { LoginRequest, LoginResponse, MeResponse } from './types';

/** POST /auth/login — log in or register a new user */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  return apiClient.post<LoginResponse>('/auth/login', data);
}

/** GET /auth/me — get the current authenticated user */
export async function getMe(): Promise<MeResponse> {
  return apiClient.get<MeResponse>('/auth/me');
}
