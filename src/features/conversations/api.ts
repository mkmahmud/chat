import { apiClient } from '@/lib/api/client';
import type {
  ConversationsResponse,
  StartConversationRequest,
  Conversation,
} from './types';

export async function getConversations(): Promise<Conversation[]> {
  const res = await apiClient.get<ConversationsResponse | Conversation[]>('/conversations');
  if (Array.isArray(res)) {
    return res;
  }
  return res.data ?? [];
}

export async function startConversation(
  data: StartConversationRequest,
): Promise<Conversation> {
  return apiClient.post<Conversation>('/conversations', data);
}
