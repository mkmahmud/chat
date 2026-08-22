import type { Message } from '@/features/messages/types';
import type { Conversation } from '@/features/conversations/types';

export const SOCKET_EVENTS = {
  MESSAGE_SEND: 'message:send',
  MESSAGE_NEW: 'message:new',
  CONVERSATION_UPDATED: 'conversation:updated',
} as const;

export interface SendMessagePayload {
  conversationId: string;
  text: string;
}

export type SocketNewMessagePayload = Message;
export type SocketConversationUpdatedPayload = Conversation;
