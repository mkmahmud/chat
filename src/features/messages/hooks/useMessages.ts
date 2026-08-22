'use client';

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getMessages, normalizeMessage } from '../api';
import { useMessageSocket } from './useMessageSocket';
import { registerKnownUsers } from '@/features/users/utils/knownUsers';
import type { Message } from '../types';

const PAGE_SIZE = 50;

function getMessageTimestamp(msg: Message): number {
  if (!msg?.createdAt) return 0;
  const time = new Date(msg.createdAt).getTime();
  return isNaN(time) ? 0 : time;
}

export function useMessages(conversationId: string) {
  const queryClient = useQueryClient();
  const [hasMoreByConversation, setHasMoreByConversation] = useState<Record<string, boolean>>({});
  const [fetchingConversationId, setFetchingConversationId] = useState<string | null>(null);
  const oldestMessageIdRef = useRef<string | null>(null);
  const activeConversationIdRef = useRef(conversationId);

  useEffect(() => {
    activeConversationIdRef.current = conversationId;
  }, [conversationId]);

  const hasMore = conversationId
    ? (hasMoreByConversation[conversationId] ?? true)
    : false;
  const isFetchingOlder = fetchingConversationId === conversationId;

  // Fetch initial message history
  const query = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      if (!conversationId) return [];
      const data = await getMessages(conversationId, { limit: PAGE_SIZE });

      // Sort in ascending chronological order (oldest -> newest)
      const sorted = [...data].sort(
        (a, b) => getMessageTimestamp(a) - getMessageTimestamp(b),
      );

      setHasMoreByConversation((prev) => ({
        ...prev,
        [conversationId]: sorted.length >= PAGE_SIZE,
      }));

      if (sorted.length > 0) {
        oldestMessageIdRef.current = sorted[0]._id;
      } else {
        oldestMessageIdRef.current = null;
      }

      return sorted;
    },
    enabled: Boolean(conversationId),
    staleTime: 1000 * 30, // 30 seconds
  });

  const messages = useMemo(() => query.data ?? [], [query.data]);

  // Register senders from message history
  useEffect(() => {
    if (messages.length > 0) {
      const senders = messages
        .map((m) => m.sender)
        .filter((s): s is any => typeof s === 'object' && s !== null);
      if (senders.length > 0) {
        registerKnownUsers(senders);
      }
    }
  }, [messages]);
  useEffect(() => {
    if (!conversationId) return;

    if (messages.length > 0) {
      oldestMessageIdRef.current = messages[0]._id;
    } else {
      oldestMessageIdRef.current = null;
    }
  }, [conversationId, messages]);

  // Handle incoming real-time messages via socket
  const handleNewIncomingMessage = useCallback(
    (rawMsg: any) => {
      const newMsg = normalizeMessage(rawMsg, conversationId);

      queryClient.setQueryData<Message[]>(
        ['messages', conversationId],
        (old = []) => {
          // Avoid duplicate messages
          if (old.some((m) => m._id === newMsg._id)) {
            return old;
          }
          return [...old, newMsg];
        },
      );
    },
    [conversationId, queryClient],
  );

  useMessageSocket(conversationId, handleNewIncomingMessage);

  // Load older messages (cursor before)
  const loadOlderMessages = useCallback(async () => {
    if (isFetchingOlder || !hasMore || !conversationId) return;

    const oldestId = oldestMessageIdRef.current;
    if (!oldestId) return;

    const requestedConversationId = conversationId;

    setFetchingConversationId(requestedConversationId);
    try {
      const olderData = await getMessages(requestedConversationId, {
        limit: PAGE_SIZE,
        before: oldestId,
      });

      if (activeConversationIdRef.current !== requestedConversationId) {
        return;
      }

      if (olderData.length === 0 || olderData.length < PAGE_SIZE) {
        setHasMoreByConversation((prev) => ({
          ...prev,
          [requestedConversationId]: false,
        }));
      }

      if (olderData.length > 0) {
        const sortedOlder = [...olderData].sort(
          (a, b) => getMessageTimestamp(a) - getMessageTimestamp(b),
        );

        oldestMessageIdRef.current = sortedOlder[0]._id;

        queryClient.setQueryData<Message[]>(
          ['messages', requestedConversationId],
          (old = []) => {
            const existingIds = new Set(old.map((m) => m._id));
            const uniqueOlder = sortedOlder.filter((m) => !existingIds.has(m._id));
            return [...uniqueOlder, ...old];
          },
        );
      }
    } catch {
      // Error handled quietly, can retry
    } finally {
      setFetchingConversationId((current) =>
        current === requestedConversationId ? null : current,
      );
    }
  }, [conversationId, hasMore, isFetchingOlder, queryClient]);

  return {
    messages,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    hasMore,
    isFetchingOlder,
    loadOlderMessages,
    refetch: query.refetch,
  };
}
