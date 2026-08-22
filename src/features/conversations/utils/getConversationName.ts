import type { Conversation } from '../types';
import type { User } from '@/shared/types/user';
import type { Message } from '@/features/messages/types';
import { getKnownUser, registerKnownUsers } from '@/features/users/utils/knownUsers';

function isGenericDirectChatName(name?: string): boolean {
  if (!name) return true;
  const lower = name.trim().toLowerCase();
  return (
    lower === 'direct chat' ||
    lower === 'direct' ||
    lower === 'direct conversation' ||
    lower === 'chat' ||
    lower === 'untitled'
  );
}

/**
 * Resolves the accurate real display name of a conversation:
 * - If group: returns the group's name (e.g. "test 33")
 * - If direct chat: returns the real name from conversation.participant (e.g. "Mahmud Hasan")
 */
export function getConversationDisplayName(
  conversation?: Conversation | null,
  currentUser?: User | null,
  messages?: Message[],
): string {
  if (!conversation) return 'Chat';

  const isGroup = Boolean(
    conversation.type === 'group' ||
      conversation.isGroup ||
      (conversation.participants && conversation.participants.length > 2),
  );

  // 1. Group Chat: Return group custom name
  if (isGroup) {
    if (conversation.name && !isGenericDirectChatName(conversation.name)) {
      return conversation.name.trim();
    }
    return 'Group Conversation';
  }

  // 2. Direct Chat: Check conversation.participant (singular object from backend API)
  if (conversation.participant && typeof conversation.participant === 'object') {
    registerKnownUsers([conversation.participant]);
    const pName = conversation.participant.name;
    if (pName && typeof pName === 'string' && pName.trim()) {
      return pName.trim();
    }
    if (conversation.participant.phone && String(conversation.participant.phone).trim()) {
      return String(conversation.participant.phone).trim();
    }
  }

  // 3. Direct Chat: Check conversation.participants (array)
  const currentUserId = currentUser?._id || (currentUser as any)?.id;
  const currentUserPhone = currentUser?.phone;

  const isSelf = (p: any): boolean => {
    if (!p) return false;
    const pId = typeof p === 'object' ? (p._id || p.id) : String(p);
    const pPhone = typeof p === 'object' ? p.phone : undefined;

    if (currentUserId && pId && String(pId) === String(currentUserId)) return true;
    if (currentUserPhone && pPhone && String(pPhone) === String(currentUserPhone)) return true;
    return false;
  };

  const participants = (conversation.participants || []) as any[];
  const objectUsers = participants.filter((p): p is User => typeof p === 'object' && p !== null);
  if (objectUsers.length > 0) {
    registerKnownUsers(objectUsers);
  }

  const otherParticipant = participants.find((p) => !isSelf(p)) || (participants.length > 0 ? participants[0] : null);

  if (typeof otherParticipant === 'object' && otherParticipant !== null) {
    const rawName = otherParticipant.name || otherParticipant.fullName || otherParticipant.username;
    if (rawName && String(rawName).trim() && !isGenericDirectChatName(String(rawName))) {
      return String(rawName).trim();
    }
    if (otherParticipant.phone && String(otherParticipant.phone).trim()) {
      return String(otherParticipant.phone).trim();
    }
  }

  // 4. Check knownUsers cache if participant is an ID
  const otherId = typeof otherParticipant === 'object' && otherParticipant !== null
    ? (otherParticipant._id || otherParticipant.id)
    : (typeof otherParticipant === 'string' ? otherParticipant : null);

  if (otherId) {
    const known = getKnownUser(String(otherId));
    if (known) {
      if (known.name && String(known.name).trim() && !isGenericDirectChatName(String(known.name))) {
        return String(known.name).trim();
      }
      if (known.phone && String(known.phone).trim()) {
        return String(known.phone).trim();
      }
    }
  }

  // 5. Check messages history for other sender
  if (messages && messages.length > 0) {
    for (const msg of messages) {
      if (msg.sender && typeof msg.sender === 'object') {
        const s = msg.sender as any;
        if (!isSelf(s)) {
          registerKnownUsers([s]);
          if (s.name && String(s.name).trim() && !isGenericDirectChatName(String(s.name))) {
            return String(s.name).trim();
          }
          if (s.phone && String(s.phone).trim()) {
            return String(s.phone).trim();
          }
        }
      }
    }
  }

  // 6. Check lastMessage.sender
  if (conversation.lastMessage?.sender && typeof conversation.lastMessage.sender === 'object') {
    const s = conversation.lastMessage.sender as any;
    if (!isSelf(s)) {
      registerKnownUsers([s]);
      if (s.name && String(s.name).trim() && !isGenericDirectChatName(String(s.name))) {
        return String(s.name).trim();
      }
      if (s.phone && String(s.phone).trim()) {
        return String(s.phone).trim();
      }
    }
  }

  // 7. Check conversation.name
  if (conversation.name && !isGenericDirectChatName(conversation.name)) {
    return conversation.name.trim();
  }

  return 'User';
}
