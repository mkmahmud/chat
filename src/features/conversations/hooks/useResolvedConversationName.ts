'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { getConversationDisplayName } from '../utils/getConversationName';
import { hydrateAllKnownUsers, getUserById } from '@/features/users/api';
import type { Conversation } from '../types';
import type { Message } from '@/features/messages/types';

export function useResolvedConversationName(
  conversation?: Conversation | null,
  messages?: Message[],
): string {
  const { user: currentUser } = useAuth();
  const [resolvedName, setResolvedName] = useState(() =>
    getConversationDisplayName(conversation, currentUser, messages),
  );

  useEffect(() => {
    // 1. Synchronous check
    const currentName = getConversationDisplayName(conversation, currentUser, messages);
    setResolvedName(currentName);

    // 2. Extract other participant ID if present
    const currentUserId = currentUser?._id || (currentUser as any)?.id;
    const participants = (conversation?.participants || []) as any[];

    const otherParticipant = participants.find((p) => {
      if (!p) return false;
      const pId = typeof p === 'object' ? (p._id || p.id) : String(p);
      return currentUserId ? String(pId) !== String(currentUserId) : true;
    });

    const otherId = typeof otherParticipant === 'object' && otherParticipant !== null
      ? (otherParticipant._id || otherParticipant.id)
      : (typeof otherParticipant === 'string' ? otherParticipant : null);

    // If other participant is string ID, explicitly fetch user details
    if (otherId) {
      getUserById(String(otherId)).then((user) => {
        if (user && (user.name || user.phone)) {
          const updated = getConversationDisplayName(conversation, currentUser, messages);
          setResolvedName(updated);
        }
      });
    }

    // 3. Hydrate directory in background
    hydrateAllKnownUsers().then(() => {
      const updated = getConversationDisplayName(conversation, currentUser, messages);
      setResolvedName(updated);
    });
  }, [conversation, currentUser, messages]);

  return resolvedName;
}
