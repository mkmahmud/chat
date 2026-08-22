'use client';

import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getConversations } from '../api';
import { getSocket } from '@/lib/socket/client';
import { SOCKET_EVENTS } from '@/lib/socket/events';
import { registerKnownUsers } from '@/features/users/utils/knownUsers';
import { hydrateAllKnownUsers, getUserById } from '@/features/users/api';
import type { Conversation } from '../types';
import type { User } from '@/shared/types/user';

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

export function useConversations() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['conversations'],
    queryFn: getConversations,
    staleTime: 1000 * 30, // 30 seconds
  });

  // Pre-fetch all users to resolve unpopulated participant IDs into real names
  useEffect(() => {
    hydrateAllKnownUsers();
  }, []);

  // Register any populated user objects from conversations into known users cache
  // and actively fetch any string IDs
  useEffect(() => {
    if (query.data && query.data.length > 0) {
      const usersToRegister: User[] = [];
      query.data.forEach((c) => {
        if (c.participant && typeof c.participant === 'object') {
          usersToRegister.push(c.participant);
        }
        (c.participants || []).forEach((p) => {
          if (typeof p === 'object' && p !== null) {
            usersToRegister.push(p as User);
          } else if (typeof p === 'string' && p) {
            getUserById(p);
          }
        });
        if (c.lastMessage?.sender && typeof c.lastMessage.sender === 'object') {
          usersToRegister.push(c.lastMessage.sender as User);
        }
      });
      if (usersToRegister.length > 0) {
        registerKnownUsers(usersToRegister);
      }
    }
  }, [query.data]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    if (!socket.connected) {
      socket.connect();
    }

    const handleConversationUpdated = (updatedConversation: Conversation) => {
      queryClient.setQueryData<Conversation[]>(['conversations'], (old = []) => {
        const index = old.findIndex((c) => c._id === updatedConversation._id);
        if (index === -1) {
          return [updatedConversation, ...old];
        }
        const next = [...old];
        next[index] = { ...next[index], ...updatedConversation };
        return next;
      });
    };

    const handleNewMessage = (rawMessage: any) => {
      const msgConvId = extractConversationId(rawMessage);
      if (!msgConvId) return;

      if (rawMessage.sender && typeof rawMessage.sender === 'object') {
        registerKnownUsers([rawMessage.sender]);
      }

      queryClient.setQueryData<Conversation[]>(['conversations'], (old = []) => {
        const index = old.findIndex((c) => c._id === msgConvId);
        if (index === -1) {
          // If conversation not in list, refetch entire list
          queryClient.invalidateQueries({ queryKey: ['conversations'] });
          return old;
        }
        const conv = old[index];
        const updatedConv: Conversation = {
          ...conv,
          lastMessage: {
            _id: rawMessage._id,
            text: rawMessage.text,
            sender: rawMessage.sender,
            createdAt: rawMessage.createdAt,
          },
          updatedAt: rawMessage.createdAt,
        };
        // Move updated conversation to top of list
        const next = [...old];
        next.splice(index, 1);
        return [updatedConv, ...next];
      });
    };

    socket.on(SOCKET_EVENTS.CONVERSATION_UPDATED, handleConversationUpdated);
    socket.on(SOCKET_EVENTS.MESSAGE_NEW, handleNewMessage);

    return () => {
      socket.off(SOCKET_EVENTS.CONVERSATION_UPDATED, handleConversationUpdated);
      socket.off(SOCKET_EVENTS.MESSAGE_NEW, handleNewMessage);
    };
  }, [queryClient]);

  return {
    conversations: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
