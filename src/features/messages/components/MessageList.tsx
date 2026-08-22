'use client';

import Link from 'next/link';
import { useState, type UIEvent } from 'react';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { useConversations } from '@/features/conversations/hooks/useConversations';
import { useResolvedConversationName } from '@/features/conversations/hooks/useResolvedConversationName';
import { getConversationDisplayName } from '@/features/conversations/utils/getConversationName';
import { useMessages } from '../hooks/useMessages';
import { useSendMessage } from '../hooks/useSendMessage';
import { useAutoScroll } from '../hooks/useAutoScroll';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { ConversationProfilePanel } from '@/features/conversations/components/ConversationProfilePanel';
import { MessageListSkeleton } from '@/shared/components/states/MessageListSkeleton';
import { ErrorState } from '@/shared/components/states/ErrorState';
import { Spinner } from '@/shared/components/ui/Spinner';
import { Avatar } from '@/shared/components/ui/Avatar';
import type { Conversation } from '@/features/conversations/types';
import type { Message } from '../types';

interface MessageListProps {
  conversationId: string;
  conversation?: Conversation | null;
  onBack?: () => void;
}

function formatTimelineDate(dateStr?: string): string {
  if (!dateStr) return 'Today';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'Today';

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `Today, ${timeStr}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `Yesterday, ${timeStr}`;
  }

  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
  }

  return date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

function isDifferentDay(d1?: string, d2?: string): boolean {
  if (!d1 || !d2) return true;
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  return (
    date1.getDate() !== date2.getDate() ||
    date1.getMonth() !== date2.getMonth() ||
    date1.getFullYear() !== date2.getFullYear()
  );
}

export function MessageList({
  conversationId,
  conversation,
  onBack,
}: MessageListProps) {
  const { user: currentUser } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { conversations } = useConversations();
  const activeConversation =
    conversation ||
    conversations.find((c) => c._id === conversationId || (c as any).id === conversationId) ||
    null;

  const {
    messages,
    isLoading,
    isError,
    error,
    hasMore,
    isFetchingOlder,
    loadOlderMessages,
    refetch,
  } = useMessages(conversationId);

  const { sendMessage, isSending, sendError, clearError } =
    useSendMessage(conversationId);

  const {
    containerRef,
    handleScroll: handleAutoScroll,
    scrollToBottom,
    showScrollBottomButton,
    isNearBottom,
  } = useAutoScroll<HTMLDivElement>(messages.length, conversationId);

  const isGroup = Boolean(
    activeConversation?.isGroup ||
      activeConversation?.type === 'group' ||
      (activeConversation?.participants && activeConversation.participants.length > 2),
  );

  // Dynamic Real Display Name of who you are chatting with
  const title = useResolvedConversationName(activeConversation, messages);

  const subtitle = isGroup
    ? `${activeConversation?.participants?.length || 0} members`
    : 'Active now';

  const [lastSeenMessageId, setLastSeenMessageId] = useState<string | null>(null);

  const latestMessageId = messages.length > 0 ? messages[messages.length - 1]._id : null;
  const seenAnchorId = lastSeenMessageId ?? latestMessageId;
  const seenAnchorIndex = seenAnchorId
    ? messages.findIndex((message) => message._id === seenAnchorId)
    : -1;
  const pendingNewCount =
    !isNearBottom && seenAnchorIndex >= 0
      ? Math.max(0, messages.length - seenAnchorIndex - 1)
      : 0;

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    handleAutoScroll();

    const distanceFromBottom =
      event.currentTarget.scrollHeight -
      event.currentTarget.scrollTop -
      event.currentTarget.clientHeight;
    const isNearBottomNow = distanceFromBottom <= 150;

    if (isNearBottomNow && latestMessageId) {
      setLastSeenMessageId(latestMessageId);
    }

    if (!isNearBottomNow && !lastSeenMessageId && latestMessageId) {
      setLastSeenMessageId(latestMessageId);
    }

    // Load older messages if scrolled near top
    if (event.currentTarget.scrollTop <= 120 && hasMore && !isFetchingOlder) {
      loadOlderMessages();
    }
  };

  const handleJumpToLatest = () => {
    scrollToBottom(true);
    if (latestMessageId) {
      setLastSeenMessageId(latestMessageId);
    }
  };

  const getSenderId = (message: Message): string => {
    if (typeof message.sender === 'object' && message.sender !== null) {
      return message.sender._id || (message.sender as any).id;
    }
    return String(message.sender);
  };

  const firstName = title.split(' ')[0] || title || 'message';

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#0D0D0E]">
      {/* Center Thread Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-[#0D0D0E] relative overflow-hidden">
        {/* Header */}
        <div className="border-b border-[#1E1E22] bg-[#0D0D0E] shrink-0 z-10">
          {/* Mobile Top Row: Back arrow + "Chat Detail" title */}
          <div className="flex md:hidden items-center gap-3 px-4 pt-3 pb-1">
            <Link
              href="/"
              onClick={onBack}
              className="p-1 -ml-1 text-white hover:bg-[#18181B] rounded-full transition-colors"
              title="Back to conversations"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
            </Link>
            <h1 className="text-lg font-bold text-white tracking-tight">
              Chat Detail
            </h1>
          </div>

          {/* Contact Header Row */}
          <div className="flex items-center justify-between px-4 md:px-6 py-2 md:py-3.5">
            <div
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="flex items-center gap-3 min-w-0 cursor-pointer hover:opacity-90 transition-opacity"
              title="Toggle Details"
            >
              {/* Desktop Back Button */}
              <Link
                href="/"
                onClick={(e) => {
                  e.stopPropagation();
                  onBack?.();
                }}
                className="hidden p-1.5 -ml-1 text-text-secondary hover:text-white hover:bg-[#18181B] rounded-full transition-colors"
                title="Back to conversations"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
              </Link>

              <div className="relative shrink-0">
                <Avatar name={title} size="sm" className="!h-10 !w-10 rounded-full" />
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-primary border-2 border-[#0D0D0E]" />
              </div>

              <div className="min-w-0 flex flex-col">
                <h2 className="font-bold text-sm text-white truncate">
                  {title}
                </h2>
                <span className="text-[11px] text-primary font-medium truncate flex items-center gap-1.5">
                  {subtitle}
                </span>
              </div>
            </div>

            {/* Action Icons matching mobile screenshot */}
            <div className="flex items-center gap-2 text-[#71717A] shrink-0">
              <button
                type="button"
                className="p-2 rounded-full hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer"
                title="Voice call (Coming soon)"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  className="w-4 h-4"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
                </svg>
              </button>

              <button
                type="button"
                className="p-2 rounded-full hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer"
                title="Video call (Coming soon)"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  className="w-4 h-4"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className={[
                  'p-2 rounded-full transition-colors cursor-pointer',
                  isProfileOpen ? 'bg-[#18181B] text-white' : 'hover:bg-[#18181B] hover:text-white',
                ].join(' ')}
                title="Toggle details panel"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4"
                >
                  <path d="M12 7.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm0 6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm0 6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Error alert if sending fails */}
        {sendError && (
          <div className="bg-error-bg border-b border-error-border px-4 py-2 text-xs text-error-text flex items-center justify-between shrink-0">
            <span>Failed to send message: {sendError}</span>
            <button
              onClick={clearError}
              className="font-bold hover:underline ml-2"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Message history container */}
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-4 md:px-6 py-4 flex flex-col bg-[#0D0D0E]"
        >
          {/* Loading older messages trigger / indicator */}
          {hasMore && messages.length > 0 && (
            <div className="text-center py-2 shrink-0">
              {isFetchingOlder ? (
                <div className="inline-flex items-center gap-2 text-xs text-[#71717A] py-1 px-3 bg-[#18181B] border border-[#27272A] rounded-full">
                  <Spinner size={14} className="text-primary" />
                  <span>Loading older messages...</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={loadOlderMessages}
                  className="text-xs text-primary bg-[#18181B] hover:bg-[#27272A] py-1 px-3 border border-[#27272A] rounded-full transition-colors cursor-pointer font-medium"
                >
                  ↑ Load older messages
                </button>
              )}
            </div>
          )}

          {/* Initial loading skeleton state */}
          {isLoading && <MessageListSkeleton />}

          {/* Fetch error state */}
          {isError && !isLoading && (
            <div className="my-auto">
              <ErrorState
                message={
                  error instanceof Error
                    ? error.message
                    : 'Could not load messages'
                }
                onRetry={() => refetch()}
              />
            </div>
          )}

          {/* Empty messages state */}
          {!isLoading && !isError && messages.length === 0 && (
            <div className="my-auto text-center py-12 text-[#71717A] text-sm">
              <p className="font-medium text-white mb-1">
                No messages here yet...
              </p>
              <p className="text-xs">Send a message below to start the conversation.</p>
            </div>
          )}

          {/* Render message bubbles with Dynamic Date Separators */}
          {!isLoading &&
            !isError &&
            messages.map((message, index) => {
              const prevMessage = index > 0 ? messages[index - 1] : null;
              const nextMessage = index < messages.length - 1 ? messages[index + 1] : null;

              const senderId = getSenderId(message);
              const prevSenderId = prevMessage ? getSenderId(prevMessage) : null;
              const nextSenderId = nextMessage ? getSenderId(nextMessage) : null;

              const isTimeFar = (t1?: string, t2?: string) => {
                if (!t1 || !t2) return true;
                const diff = Math.abs(new Date(t1).getTime() - new Date(t2).getTime());
                return diff > 3 * 60 * 1000; // 3 minutes threshold
              };

              const isFirstInGroup =
                senderId !== prevSenderId ||
                isTimeFar(prevMessage?.createdAt, message.createdAt);
              const isLastInGroup =
                senderId !== nextSenderId ||
                isTimeFar(message.createdAt, nextMessage?.createdAt);

              // Check if date changed between previous and current message
              const showDateSeparator =
                index === 0 || isDifferentDay(prevMessage?.createdAt, message.createdAt);

              return (
                <div key={message._id} className="flex flex-col w-full">
                  {/* Dynamic Date Separator Pill in the middle */}
                  {showDateSeparator && (
                    <div className="flex items-center justify-center my-3.5 shrink-0">
                      <span className="px-3.5 py-1 rounded-full bg-[#18181B] border border-[#27272A] text-[11px] font-medium text-[#71717A] shadow-xs">
                        {formatTimelineDate(message.createdAt)}
                      </span>
                    </div>
                  )}

                  <MessageBubble
                    message={message}
                    showSenderName={true}
                    isFirstInGroup={isFirstInGroup}
                    isLastInGroup={isLastInGroup}
                    participants={activeConversation?.participants}
                  />
                </div>
              );
            })}
        </div>

        {/* Floating Scroll-to-Bottom button */}
        {(showScrollBottomButton || pendingNewCount > 0) && (
          <div className="absolute bottom-20 right-6 z-20">
            <button
              onClick={handleJumpToLatest}
              className="inline-flex items-center gap-1.5 bg-[#18181B] text-primary border border-[#27272A] px-3.5 py-2 rounded-full shadow-md hover:bg-[#27272A] transition-all cursor-pointer"
              title="Jump to latest messages"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m19.5 8.25-7.5 7.5-7.5-7.5"
                />
              </svg>
              <span className="text-xs font-medium">
                {pendingNewCount > 0
                  ? `${pendingNewCount} new ${pendingNewCount === 1 ? 'message' : 'messages'}`
                  : 'Latest'}
              </span>
            </button>
          </div>
        )}

        {/* Pinned bottom message input floating pill */}
        <MessageInput
          onSend={sendMessage}
          isSending={isSending}
          placeholder={`Message ${firstName}...`}
        />
      </div>

      {/* Right-Side Details Panel (Collapsible) */}
      {isProfileOpen && activeConversation && (
        <ConversationProfilePanel
          conversation={activeConversation}
          onClose={() => setIsProfileOpen(false)}
        />
      )}
    </div>
  );
}
