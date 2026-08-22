'use client';

import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '@/lib/socket/client';
import { SOCKET_EVENTS } from '@/lib/socket/events';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import type { Message } from '../types';

export function useSendMessage(conversationId: string) {
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const sendMessage = useCallback(
    async (text: string): Promise<boolean> => {
      const trimmed = text.trim();
      if (!trimmed || !conversationId) {
        return false;
      }

      setIsSending(true);
      setSendError(null);

      const socket = getSocket();
      if (!socket || !socket.connected) {
        // Try connecting socket if disconnected
        if (socket) {
          socket.connect();
        }
      }

      return new Promise<boolean>((resolve) => {
        const activeSocket = getSocket();
        if (!activeSocket) {
          setSendError('Socket connection not available');
          setIsSending(false);
          resolve(false);
          return;
        }

        const payload = {
          conversationId,
          text: trimmed,
        };

        // Temporary optimistic message ID
        const tempId = `temp-${Date.now()}`;
        const optimisticMessage: Message = {
          _id: tempId,
          conversationId,
          text: trimmed,
          sender: currentUser || 'me',
          createdAt: new Date().toISOString(),
        };

        // Append optimistically to query cache
        queryClient.setQueryData<Message[]>(
          ['messages', conversationId],
          (old = []) => [...old, optimisticMessage],
        );

        let timeoutId: NodeJS.Timeout | null = setTimeout(() => {
          setIsSending(false);
          // If no ack received after 8s, we keep optimistic message or notify
          resolve(true);
        }, 8000);

        activeSocket.emit(
          SOCKET_EVENTS.MESSAGE_SEND,
          payload,
          (ackResponse: { error?: { message: string } | string; data?: Message } | Message) => {
            if (timeoutId) {
              clearTimeout(timeoutId);
              timeoutId = null;
            }
            setIsSending(false);

            if (ackResponse && typeof ackResponse === 'object' && 'error' in ackResponse && ackResponse.error) {
              const errMsg =
                typeof ackResponse.error === 'object'
                  ? ackResponse.error.message
                  : String(ackResponse.error);
              setSendError(errMsg);
              // Remove optimistic message on error
              queryClient.setQueryData<Message[]>(
                ['messages', conversationId],
                (old = []) => old.filter((m) => m._id !== tempId),
              );
              resolve(false);
              return;
            }

            // If confirmed message returned, replace temp message with real message
            const realMessage =
              ackResponse && typeof ackResponse === 'object' && 'data' in ackResponse && ackResponse.data
                ? ackResponse.data
                : (ackResponse as Message);

            if (realMessage && realMessage._id) {
              queryClient.setQueryData<Message[]>(
                ['messages', conversationId],
                (old = []) => {
                  const withoutTemp = old.filter((m) => m._id !== tempId);
                  // Ensure no duplicate if already arrived via message:new
                  if (withoutTemp.some((m) => m._id === realMessage._id)) {
                    return withoutTemp;
                  }
                  return [...withoutTemp, realMessage];
                },
              );
            }

            resolve(true);
          },
        );
      });
    },
    [conversationId, currentUser, queryClient],
  );

  return {
    sendMessage,
    isSending,
    sendError,
    clearError: () => setSendError(null),
  };
}
