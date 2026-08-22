import type { Conversation } from '@/features/conversations/types';

export interface CreateGroupRequest {
  name: string;
  participantIds: string[];
}

export type CreateGroupResponse = Conversation;

export interface AddParticipantsRequest {
  userIds: string[];
}

export interface PromoteAdminRequest {
  userId: string;
}

export interface RenameGroupRequest {
  name: string;
}
