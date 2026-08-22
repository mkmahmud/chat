import type { User } from '@/shared/types/user';

export interface SearchUsersParams {
  q: string;
}

export type SearchUsersResponse = { data: User[] } | User[];
