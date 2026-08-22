import { apiClient } from '@/lib/api/client';
import type {
  Message,
  GetMessagesParams,
  SendMessageRequest,
} from './types';

function extractMessagesArray(res: any): any[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.messages)) return res.messages;
  if (Array.isArray(res.data?.messages)) return res.data.messages;
  if (Array.isArray(res.results)) return res.results;
  return [];
}

export function normalizeMessage(raw: any, fallbackConvId: string = ''): Message {
  const id = raw._id || raw.id || `msg-${Math.random()}`;
  const conversationId =
    raw.conversationId ||
    (typeof raw.conversation === 'object' ? raw.conversation?._id : raw.conversation) ||
    fallbackConvId;

  const text =
    typeof raw.text === 'string'
      ? raw.text
      : typeof raw.content === 'string'
        ? raw.content
        : typeof raw.message === 'string'
          ? raw.message
          : '';

  const createdAt =
    raw.createdAt ||
    raw.created_at ||
    raw.timestamp ||
    raw.date ||
    new Date().toISOString();

  const sender = raw.sender || raw.user || raw.senderId || 'unknown';

  return {
    _id: String(id),
    conversationId: String(conversationId),
    sender,
    text,
    createdAt: String(createdAt),
    updatedAt: raw.updatedAt ? String(raw.updatedAt) : undefined,
  };
}

export async function getMessages(
  conversationId: string,
  params?: GetMessagesParams,
): Promise<Message[]> {
  const searchParams = new URLSearchParams();
  if (params?.limit) {
    searchParams.set('limit', params.limit.toString());
  }
  if (params?.before) {
    searchParams.set('before', params.before);
  }

  const query = searchParams.toString();
  const url = `/conversations/${conversationId}/messages${query ? `?${query}` : ''}`;
  const res = await apiClient.get<any>(url);

  const rawList = extractMessagesArray(res);
  return rawList.map((item) => normalizeMessage(item, conversationId));
}

export async function sendMessageRest(
  data: SendMessageRequest,
): Promise<Message> {
  const res = await apiClient.post<any>('/messages', data);
  return normalizeMessage(res, data.conversationId);
}
