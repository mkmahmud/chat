'use client';

import { useParams } from 'next/navigation';
import { useConversations } from '@/features/conversations/hooks/useConversations';
import { MessageList } from '@/features/messages/components/MessageList';

export default function ConversationPage() {
  const params = useParams();
  const conversationId = typeof params?.conversationId === 'string' ? params.conversationId : '';
  const { conversations } = useConversations();

  const conversation = conversations.find((c) => c._id === conversationId);

  if (!conversationId) {
    return null;
  }

  return (
    <MessageList
      conversationId={conversationId}
      conversation={conversation}
    />
  );
}
