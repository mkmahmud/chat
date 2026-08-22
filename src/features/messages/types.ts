import type { User } from '@/shared/types/user';

export interface Message {
  _id: string;
  conversationId: string;
  sender: User | string;
  text: string;
  createdAt: string;
  updatedAt?: string;
}

export interface GetMessagesParams {
  limit?: number;
  before?: string;
}

export type MessagesResponse = { data: Message[] } | Message[];

export interface SendMessageRequest {
  conversationId: string;
  text: string;
}
