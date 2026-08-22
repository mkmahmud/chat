'use client';

import { useState } from 'react';
import { NewConversationDialog } from '@/features/conversations/components/NewConversationDialog';
import { CreateGroupDialog } from '@/features/groups/components/CreateGroupDialog';

export default function ChatIndexPage() {
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isNewGroupOpen, setIsNewGroupOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleInviteFriends = async () => {
    try {
      const inviteUrl = window.location.origin;
      await navigator.clipboard.writeText(inviteUrl);
      setIsCopied(true);
      setTimeout(() => {
        setIsCopied(false);
      }, 2500);
    } catch {
      // Fallback
      setIsNewGroupOpen(true);
    }
  };

  return (
    <div className="flex-1 h-full w-full flex flex-col items-center justify-center bg-[#0D0D0E] p-6 text-center select-none overflow-y-auto">
      <div className="max-w-md md:max-w-lg flex flex-col items-center animate-in fade-in zoom-in-95 duration-200">
        {/* Geometric Echo Glowing Graphic matching screenshot */}
        <div className="relative mb-8 flex items-center justify-center">
          <svg
            width="160"
            height="160"
            viewBox="0 0 180 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_0_24px_rgba(16,185,129,0.25)]"
          >
            {/* 8 Cardinal & Diagonal Radiating Spokes */}
            {/* Top */}
            <line x1="90" y1="10" x2="90" y2="36" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
            {/* Bottom */}
            <line x1="90" y1="144" x2="90" y2="170" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
            {/* Left */}
            <line x1="10" y1="90" x2="36" y2="90" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
            {/* Right */}
            <line x1="144" y1="90" x2="170" y2="90" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
            {/* Diagonal Top-Left */}
            <line x1="33" y1="33" x2="52" y2="52" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" opacity="0.65" />
            {/* Diagonal Top-Right */}
            <line x1="147" y1="33" x2="128" y2="52" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" opacity="0.65" />
            {/* Diagonal Bottom-Left */}
            <line x1="33" y1="147" x2="52" y2="128" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" opacity="0.65" />
            {/* Diagonal Bottom-Right */}
            <line x1="147" y1="147" x2="128" y2="128" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" opacity="0.65" />

            {/* Outer Dark Ring */}
            <circle cx="90" cy="90" r="38" fill="#15241F" stroke="#1F362E" strokeWidth="3" />

            {/* Inner Emerald Glowing Circle */}
            <circle cx="90" cy="90" r="18" fill="#10B981" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
          Welcome to Echo
        </h1>

        {/* Description */}
        <p className="text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed mb-8 max-w-md">
          Your space for focused, high-fidelity communication. Connect with your team or invite friends to start collaborating in a distraction-free environment.
        </p>

        {/* Action Buttons Row */}
        <div className="flex flex-wrap items-center justify-center gap-3 w-full">
          {/* Primary Action: Start a New Chat */}
          <button
            type="button"
            onClick={() => setIsNewChatOpen(true)}
            className="px-6 py-3 rounded-full bg-primary hover:bg-primary-hover text-[#09090B] font-bold text-sm flex items-center gap-2.5 transition-all shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              className="w-4 h-4"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 0 1 .778-.332 48.294 48.294 0 0 0 5.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v5.998Z" />
            </svg>
            <span>Start a New Chat</span>
          </button>

          {/* Secondary Action: Invite Friends -> Copies URL */}
          <button
            type="button"
            onClick={handleInviteFriends}
            className={[
              'px-6 py-3 rounded-full border text-sm flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-md',
              isCopied
                ? 'bg-primary/20 border-primary text-primary font-bold'
                : 'bg-[#18181B] hover:bg-[#27272A] border-[#27272A] text-white font-semibold',
            ].join(' ')}
          >
            {isCopied ? (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  className="w-4 h-4 text-primary"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                <span>Copied Link!</span>
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="w-4 h-4 text-[#A1A1AA]"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
                </svg>
                <span>Invite Friends</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dialog Modals */}
      <NewConversationDialog
        open={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
      />

      <CreateGroupDialog
        open={isNewGroupOpen}
        onClose={() => setIsNewGroupOpen(false)}
      />
    </div>
  );
}
