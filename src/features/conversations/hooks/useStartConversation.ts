'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { startConversation } from '../api';
import type { Conversation, StartConversationRequest } from '../types';

export function useStartConversation(onSuccessCallback?: (conversation: Conversation) => void) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (data: StartConversationRequest) => startConversation(data),
    onSuccess: (newOrExistingConversation) => {
      // Add or update conversations in query cache
      queryClient.setQueryData<Conversation[]>(['conversations'], (old = []) => {
        const index = old.findIndex((c) => c._id === newOrExistingConversation._id);
        if (index === -1) {
          return [newOrExistingConversation, ...old];
        }
        const next = [...old];
        next[index] = { ...next[index], ...newOrExistingConversation };
        return next;
      });

      onSuccessCallback?.(newOrExistingConversation);
      router.push(`/${newOrExistingConversation._id}`);
    },
  });

  return {
    startConversation: mutation.mutate,
    startConversationAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
  };
}
