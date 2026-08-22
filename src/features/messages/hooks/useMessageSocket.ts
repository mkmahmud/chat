'use client';

import { useEffect, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import { SOCKET_EVENTS } from '@/lib/socket/events';
import type { Message } from '../types';

function extractConversationId(message: any): string | null {
  if (!message) return null;
  if (typeof message.conversationId === 'string' && message.conversationId) {
    return message.conversationId;
  }
  if (typeof message.conversation === 'string' && message.conversation) {
    return message.conversation;
  }
  if (typeof message.conversation === 'object' && message.conversation?._id) {
    return String(message.conversation._id);
  }
  return null;
}

export function useMessageSocket(
  conversationId: string,
  onNewMessage: (message: Message) => void,
) {
  const onNewMessageRef = useRef(onNewMessage);

  useEffect(() => {
    onNewMessageRef.current = onNewMessage;
  }, [onNewMessage]);

  useEffect(() => {
    if (!conversationId) return;

    const socket = getSocket();
    if (!socket) return;

    if (!socket.connected) {
      socket.connect();
    }

    const handleNewMessage = (rawMessage: any) => {
      const msgConvId = extractConversationId(rawMessage);
      if (msgConvId === conversationId) {
        // Ensure conversationId is populated
        const normalizedMessage: Message = {
          ...rawMessage,
          conversationId: msgConvId,
        };
        onNewMessageRef.current(normalizedMessage);
      }
    };

    socket.on(SOCKET_EVENTS.MESSAGE_NEW, handleNewMessage);

    return () => {
      socket.off(SOCKET_EVENTS.MESSAGE_NEW, handleNewMessage);
    };
  }, [conversationId]);
}
