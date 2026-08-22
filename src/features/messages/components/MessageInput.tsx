'use client';

import {
  useState,
  useRef,
  useEffect,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Spinner } from '@/shared/components/ui/Spinner';

interface MessageInputProps {
  onSend: (text: string) => Promise<boolean>;
  isSending?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

const EMOJIS = [
  '😀', '😂', '😍', '🥳', '😎', '🤔',
  '👍', '👏', '🙌', '🔥', '🎉', '❤️',
  '✅', '🚀', '💬', '🙏', '🤝', '✨',
];

export function MessageInput({
  onSend,
  isSending = false,
  disabled = false,
  placeholder = 'Type a message...',
}: MessageInputProps) {
  const [text, setText] = useState('');
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const emojiPickerRef = useRef<HTMLDivElement | null>(null);

  const isValid = text.trim().length > 0;

  // Auto-resize textarea height based on content up to max 120px
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    const nextHeight = Math.min(textarea.scrollHeight, 120);
    textarea.style.height = `${Math.max(nextHeight, 44)}px`;
  }, [text]);

  // Close emoji picker on click outside
  useEffect(() => {
    if (!isEmojiOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(e.target as Node)
      ) {
        setIsEmojiOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isEmojiOpen]);

  const handleSend = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!isValid || isSending || disabled) return;

    const messageText = text;
    setText('');
    setIsEmojiOpen(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = '44px';
    }

    const success = await onSend(messageText);
    if (!success) {
      setText(messageText);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter without Shift sends the message; Shift+Enter inserts a newline
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const insertEmoji = (emoji: string) => {
    setText((prev) => {
      const needsSpace = prev.length > 0 && !prev.endsWith(' ');
      return `${prev}${needsSpace ? ' ' : ''}${emoji} `;
    });
    textareaRef.current?.focus();
  };

  return (
    <div className="p-4 bg-transparent shrink-0">
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2.5 bg-[#1C1C1F] border border-[#27272A] rounded-full p-2 pl-3 shadow-lg relative focus-within:!ring-0 focus-within:!outline-none focus-within:!shadow-none focus-within:border-[#27272A]"
      >
        {/* Plus / Add attachment circle button on left */}
        <button
          type="button"
          title="More actions"
          className="h-8 w-8 rounded-full bg-[#27272A] hover:bg-[#3F3F46] text-[#A1A1AA] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus:!outline-none focus:!ring-0"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            className="w-4 h-4"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </button>

        {/* Text Input Area */}
        <div className="flex-1 flex items-center min-w-0">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled || isSending}
            rows={1}
            className={[
              'w-full resize-none py-2 px-2 text-sm bg-transparent text-white',
              'placeholder:text-[#71717A] leading-relaxed',
              '!outline-none !border-none !ring-0 !shadow-none',
              'focus:!outline-none focus:!border-none focus:!ring-0 focus:!shadow-none',
              'disabled:opacity-60 disabled:cursor-not-allowed',
            ].join(' ')}
            style={{ minHeight: '40px', outline: 'none', boxShadow: 'none' }}
          />
        </div>

        {/* Right side: Emoji Trigger & Green Send Button */}
        <div className="flex items-center gap-1.5 shrink-0 pr-1">
          {/* Emoji Trigger */}
          <div className="relative" ref={emojiPickerRef}>
            <button
              type="button"
              onClick={() => setIsEmojiOpen((prev) => !prev)}
              title="Add Emoji"
              className="p-2 text-[#71717A] hover:text-white transition-colors cursor-pointer rounded-full focus:!outline-none focus:!ring-0"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="w-5 h-5"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" strokeLinecap="round" />
              </svg>
            </button>

            {/* Emoji Picker Popup */}
            {isEmojiOpen && (
              <div className="absolute bottom-12 right-0 z-30 w-60 border border-[#27272A] bg-[#18181B] p-3 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-100">
                <div className="text-[11px] font-semibold text-[#71717A] mb-2 px-1">
                  Pick an emoji
                </div>
                <div className="grid grid-cols-6 gap-1.5 max-h-44 overflow-y-auto">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => insertEmoji(emoji)}
                      className="h-8 w-8 rounded-lg flex items-center justify-center text-lg hover:bg-[#27272A] transition-transform hover:scale-110 cursor-pointer"
                      title={`Insert ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Send Button matching screenshot */}
          <button
            type="submit"
            disabled={!isValid || isSending || disabled}
            className={[
              'h-9 w-9 rounded-full inline-flex items-center justify-center transition-all cursor-pointer shadow-md focus:!outline-none focus:!ring-0',
              isValid && !isSending && !disabled
                ? 'bg-primary text-[#09090B] hover:bg-primary-hover hover:scale-105 active:scale-95'
                : 'bg-[#27272A] text-[#71717A] cursor-not-allowed opacity-50',
            ].join(' ')}
            title={!isValid ? 'Type a message to send' : 'Send message (Enter)'}
            aria-label="Send message"
          >
            {isSending ? (
              <Spinner size={16} className="text-[#09090B]" />
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4 translate-x-0.5"
              >
                <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
              </svg>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
