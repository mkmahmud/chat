'use client';

import Link from 'next/link';
import { Avatar } from '@/shared/components/ui/Avatar';
import { useResolvedConversationName } from '../hooks/useResolvedConversationName';
import type { Conversation } from '../types';

interface ConversationListItemProps {
  conversation: Conversation;
  isSelected?: boolean;
  onClick?: () => void;
}

function formatMessageTime(dateString?: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    return 'Yesterday';
  }

  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 7) {
    return daysOfWeek[date.getDay()];
  }

  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function ConversationListItem({
  conversation,
  isSelected = false,
  onClick,
}: ConversationListItemProps) {
  // Determine conversation display name reactively
  const displayName = useResolvedConversationName(conversation);

  // Determine last message text & time
  const lastMsg = conversation.lastMessage;
  const lastMessageText = lastMsg?.text || 'No messages yet';
  const timeText = formatMessageTime(lastMsg?.createdAt || conversation.updatedAt || conversation.createdAt);

  const unreadCount =
    typeof conversation.unreadCount === 'number' && conversation.unreadCount > 0
      ? conversation.unreadCount
      : null;

  return (
    <Link
      href={`/${conversation._id}`}
      onClick={onClick}
      className={[
        'flex items-center gap-3.5 px-3.5 py-3 mx-2 my-1 rounded-2xl transition-all duration-150 text-left cursor-pointer relative',
        isSelected
          ? 'bg-[#1C1C1F] text-white shadow-xs'
          : 'bg-transparent hover:bg-[#18181B] text-[#FFFFFF]',
      ].join(' ')}
    >
      {/* Active Left Indicator Bar matching screenshot */}
      {isSelected && (
        <span className="absolute left-0 top-3.5 bottom-3.5 w-1 rounded-r-full bg-primary" />
      )}

      {/* Avatar with status dot */}
      <div className="relative shrink-0">
        <Avatar name={displayName} size="md" className="!h-11 !w-11 rounded-full" />
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-primary border-2 border-[#121214]" />
      </div>

      <div className="flex-1 min-w-0">
        {/* Top row: Name & Timestamp */}
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="font-bold text-sm truncate text-white">
            {displayName}
          </span>
          {timeText && (
            <span
              className={[
                'text-xs shrink-0 font-medium',
                isSelected ? 'text-primary' : 'text-[#71717A]',
              ].join(' ')}
            >
              {timeText}
            </span>
          )}
        </div>

        {/* Bottom row: Message preview & Unread badge */}
        <div className="flex items-center justify-between gap-2">
          <p
            className={[
              'text-xs truncate leading-tight',
              isSelected ? 'text-[#A1A1AA]' : 'text-[#71717A]',
            ].join(' ')}
          >
            {lastMessageText}
          </p>

          {unreadCount ? (
            <span className="shrink-0 bg-primary text-[#09090B] text-[11px] font-bold h-5 min-w-5 rounded-full flex items-center justify-center px-1.5 leading-none shadow-xs">
              {unreadCount}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
