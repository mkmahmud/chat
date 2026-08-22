import type { User } from '@/shared/types/user';

export interface Conversation {
  _id: string;
  name?: string;
  isGroup?: boolean;
  type?: 'direct' | 'group';
  participants?: User[];
  participant?: User;
  admins?: (string | User)[];
  createdBy?: string | User;
  lastMessage?: {
    _id?: string;
    text?: string;
    sender?: User | string;
    createdAt?: string;
  };
  unreadCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ConversationsResponse {
  data: Conversation[];
}

export interface StartConversationRequest {
  userId: string;
}
