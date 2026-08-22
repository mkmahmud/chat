import { apiClient } from '@/lib/api/client';
import type { Conversation } from '@/features/conversations/types';
import type {
  CreateGroupRequest,
  AddParticipantsRequest,
  PromoteAdminRequest,
  RenameGroupRequest,
} from './types';

export async function createGroup(
  data: CreateGroupRequest,
): Promise<Conversation> {
  return apiClient.post<Conversation>('/conversations/group', data);
}

export async function addParticipants(
  groupId: string,
  data: AddParticipantsRequest,
): Promise<Conversation> {
  return apiClient.post<Conversation>(
    `/conversations/${groupId}/participants`,
    data,
  );
}

export async function removeParticipant(
  groupId: string,
  userId: string,
): Promise<void> {
  return apiClient.delete<void>(
    `/conversations/${groupId}/participants/${userId}`,
  );
}

export async function promoteAdmin(
  groupId: string,
  data: PromoteAdminRequest,
): Promise<void> {
  return apiClient.post<void>(`/conversations/${groupId}/admins`, data);
}

export async function renameGroup(
  groupId: string,
  data: RenameGroupRequest,
): Promise<Conversation> {
  return apiClient.patch<Conversation>(`/conversations/${groupId}`, data);
}
