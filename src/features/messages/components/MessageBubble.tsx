'use client';

import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useCurrentUser';
import { Avatar } from '@/shared/components/ui/Avatar';
import type { Message } from '../types';
import type { User } from '@/shared/types/user';

interface MessageBubbleProps {
  message: Message;
  showSenderName?: boolean;
  isFirstInGroup?: boolean;
  isLastInGroup?: boolean;
  participants?: (User | string)[];
}

function formatTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function isDocumentMessage(text: string): boolean {
  return (
    text.endsWith('.pdf') ||
    text.endsWith('.doc') ||
    text.endsWith('.docx') ||
    text.endsWith('.zip') ||
    text.includes('.pdf ')
  );
}

export function MessageBubble({
  message,
  showSenderName = false,
  isFirstInGroup = true,
  isLastInGroup = true,
  participants = [],
}: MessageBubbleProps) {
  const { user: currentUser } = useAuth();
  const [isTimeExpanded, setIsTimeExpanded] = useState(false);

  const senderId =
    typeof message.sender === 'object' && message.sender !== null
      ? (message.sender as User)._id
      : String(message.sender);

  const isOutgoing =
    senderId === 'me' ||
    Boolean(currentUser?._id && senderId === currentUser._id) ||
    Boolean(
      currentUser?.phone &&
        typeof message.sender === 'object' &&
        (message.sender as User)?.phone === currentUser.phone,
    );

  // Resolve sender real name
  let senderName = '';
  if (isOutgoing) {
    senderName = 'You';
  } else if (typeof message.sender === 'object' && message.sender !== null && (message.sender as User).name) {
    senderName = (message.sender as User).name;
  } else {
    const matchedParticipant = participants.find(
      (p) => typeof p === 'object' && p !== null && p._id === senderId,
    ) as User | undefined;

    if (matchedParticipant?.name) {
      senderName = matchedParticipant.name;
    } else {
      senderName = 'User';
    }
  }

  const time = formatTime(message.createdAt);
  const isDoc = isDocumentMessage(message.text);

  return (
    <div
      className={[
        'flex flex-col w-full',
        isOutgoing ? 'items-end' : 'items-start',
        isFirstInGroup ? 'mt-4' : 'mt-1.5',
      ].join(' ')}
    >
      {/* Sender Meta Label above group header */}
      {isFirstInGroup && (
        <div
          className={[
            'text-[11px] text-[#71717A] mb-1 px-1 flex items-center gap-1.5 font-medium',
            isOutgoing ? 'justify-end pr-10' : 'justify-start pl-10',
          ].join(' ')}
        >
          <span>{senderName}</span>
          {time && (
            <>
              <span>•</span>
              <span>{time}</span>
            </>
          )}
          {isOutgoing && (
            <span className="text-primary text-[10px]">✓✓</span>
          )}
        </div>
      )}

      {/* Bubble Row with Avatar on Left/Right */}
      <div
        className={[
          'flex items-end gap-2.5 max-w-[85%] sm:max-w-[72%]',
          isOutgoing ? 'flex-row-reverse' : 'flex-row',
        ].join(' ')}
      >
        {/* Avatar */}
        <div className="shrink-0 mb-0.5">
          {isLastInGroup ? (
            <Avatar
              name={isOutgoing ? (currentUser?.name || 'You') : senderName}
              size="sm"
              className="!h-8 !w-8 !text-[11px] rounded-full"
            />
          ) : (
            <div className="w-8" />
          )}
        </div>

        {/* Message Bubble: Click on bubble expands/toggles the exact time at bottom */}
        {isDoc ? (
          <div
            onClick={() => setIsTimeExpanded((prev) => !prev)}
            title="Click to view time"
            className={[
              'flex flex-col gap-2 p-3.5 border transition-all relative min-w-64 rounded-2xl shadow-xs cursor-pointer select-none',
              isOutgoing
                ? 'bg-primary text-[#09090B] border-primary font-medium'
                : 'bg-[#1C1C1F] text-white border-[#27272A]',
            ].join(' ')}
          >
            <div className="flex items-center gap-3">
              <div
                className={[
                  'p-2.5 rounded-xl flex items-center justify-center',
                  isOutgoing ? 'bg-black/20 text-[#09090B]' : 'bg-[#27272A] text-primary',
                ].join(' ')}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  className="w-5 h-5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{message.text}</p>
                <p className={['text-xs', isOutgoing ? 'text-[#09090B]/80' : 'text-[#71717A]'].join(' ')}>
                  Attachment
                </p>
              </div>
            </div>

            {/* Expandable Time on Click */}
            {isTimeExpanded && time && (
              <div
                className={[
                  'flex items-center justify-end text-[10px] select-none pt-1 border-t border-black/10 animate-in fade-in slide-in-from-top-1 duration-150',
                  isOutgoing ? 'text-[#09090B]/80 font-semibold gap-1' : 'text-[#71717A]',
                ].join(' ')}
              >
                <span>{time}</span>
                {isOutgoing && <span>✓✓</span>}
              </div>
            )}
          </div>
        ) : (
          <div
            onClick={() => setIsTimeExpanded((prev) => !prev)}
            title="Click to view time"
            className={[
              'px-4 py-2.5 transition-all relative break-words rounded-2xl shadow-xs leading-relaxed text-sm cursor-pointer select-none',
              isOutgoing
                ? 'bg-primary text-[#09090B] font-medium'
                : 'bg-[#1C1C1F] text-white border border-[#27272A]',
            ].join(' ')}
          >
            <p className="whitespace-pre-wrap">{message.text}</p>

            {/* Expandable Time on Click */}
            {isTimeExpanded && time && (
              <div
                className={[
                  'flex items-center justify-end text-[10px] select-none mt-1.5 pt-1 border-t animate-in fade-in slide-in-from-top-1 duration-150',
                  isOutgoing
                    ? 'border-black/10 text-[#09090B]/80 font-semibold gap-1'
                    : 'border-[#27272A] text-[#71717A]',
                ].join(' ')}
              >
                <span>{time}</span>
                {isOutgoing && <span className="text-[9px]">✓✓</span>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
