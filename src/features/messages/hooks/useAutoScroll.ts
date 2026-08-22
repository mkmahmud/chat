'use client';

import { useRef, useEffect, useCallback, useState } from 'react';

const BOTTOM_THRESHOLD_PX = 150;
const TOP_PRESERVE_THRESHOLD_PX = 220;

export function useAutoScroll<T extends HTMLElement = HTMLDivElement>(
  dependencyCount: number,
  conversationId?: string,
) {
  const containerRef = useRef<T | null>(null);
  const isAtBottomRef = useRef(true);
  const [showScrollBottomButton, setShowScrollBottomButton] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);
  const [isNearTop, setIsNearTop] = useState(true);
  const prevScrollHeightRef = useRef<number>(0);
  const isInitialLoadRef = useRef(true);
  const prevConversationIdRef = useRef(conversationId);

  // When conversationId changes, reset initial load and scroll to bottom
  useEffect(() => {
    if (conversationId !== prevConversationIdRef.current) {
      prevConversationIdRef.current = conversationId;
      isInitialLoadRef.current = true;
      prevScrollHeightRef.current = 0;
      isAtBottomRef.current = true;
      setShowScrollBottomButton(false);
      setIsNearBottom(true);
      setIsNearTop(true);

      const el = containerRef.current;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }
  }, [conversationId]);

  // Check scroll position
  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;

    const nearBottom = distanceFromBottom <= BOTTOM_THRESHOLD_PX;
    const nearTop = el.scrollTop <= TOP_PRESERVE_THRESHOLD_PX;

    isAtBottomRef.current = nearBottom;
    setShowScrollBottomButton(!nearBottom);
    setIsNearBottom(nearBottom);
    setIsNearTop(nearTop);
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = containerRef.current;
    if (!el) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
    isAtBottomRef.current = true;
    setShowScrollBottomButton(false);
    setIsNearBottom(true);
  }, []);

  // When dependencyCount changes (messages added or loaded)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (isInitialLoadRef.current && dependencyCount > 0) {
      // First load with messages -> instantly jump to bottom
      el.scrollTop = el.scrollHeight;
      isInitialLoadRef.current = false;
      prevScrollHeightRef.current = el.scrollHeight;
      return;
    }

    // Check if older messages were prepended at top
    const heightDifference = el.scrollHeight - prevScrollHeightRef.current;
    if (
      heightDifference > 0 &&
      !isAtBottomRef.current &&
      el.scrollTop <= TOP_PRESERVE_THRESHOLD_PX
    ) {
      // Maintain scroll position relative to top when older messages prepended
      el.scrollTop = el.scrollTop + heightDifference;
    } else if (isAtBottomRef.current) {
      // Auto-scroll down if user is already at bottom
      el.scrollTo({
        top: el.scrollHeight,
        behavior: 'smooth',
      });
    }

    prevScrollHeightRef.current = el.scrollHeight;
  }, [dependencyCount]);

  return {
    containerRef,
    handleScroll,
    scrollToBottom,
    showScrollBottomButton,
    isNearBottom,
    isNearTop,
  };
}
