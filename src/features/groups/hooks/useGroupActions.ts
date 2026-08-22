'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  createGroup,
  removeParticipant,
  promoteAdmin,
  renameGroup,
  addParticipants,
} from '../api';
import type {
  CreateGroupRequest,
  RenameGroupRequest,
  AddParticipantsRequest,
} from '../types';
import type { Conversation } from '@/features/conversations/types';

export function useCreateGroup(onSuccessCallback?: (conversation: Conversation) => void) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (data: CreateGroupRequest) => createGroup(data),
    onSuccess: (newGroup) => {
      // Add new group to conversations cache
      queryClient.setQueryData<Conversation[]>(['conversations'], (old = []) => {
        const index = old.findIndex((c) => c._id === newGroup._id);
        if (index === -1) {
          return [newGroup, ...old];
        }
        const next = [...old];
        next[index] = { ...next[index], ...newGroup };
        return next;
      });

      onSuccessCallback?.(newGroup);
      router.push(`/${newGroup._id}`);
    },
  });

  return {
    createGroup: mutation.mutate,
    createGroupAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
  };
}

export function useGroupManagement(conversationId: string) {
  const queryClient = useQueryClient();
  const router = useRouter();

  // Helper to update a conversation in the cache
  const updateConversationCache = (updated: Partial<Conversation> & { _id: string }) => {
    queryClient.setQueryData<Conversation[]>(['conversations'], (old = []) => {
      return old.map((c) => (c._id === updated._id ? { ...c, ...updated } : c));
    });
  };

  // 1. Rename Group
  const renameMutation = useMutation({
    mutationFn: (data: RenameGroupRequest) => renameGroup(conversationId, data),
    onSuccess: (updated) => {
      if (updated) {
        updateConversationCache(updated);
      } else {
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      }
    },
  });

  // 2. Promote to Admin
  const promoteMutation = useMutation({
    mutationFn: (userId: string) => promoteAdmin(conversationId, { userId }),
    onSuccess: (_, userId) => {
      queryClient.setQueryData<Conversation[]>(['conversations'], (old = []) => {
        return old.map((c) => {
          if (c._id !== conversationId) return c;
          const currentAdmins = c.admins || [];
          const alreadyAdmin = currentAdmins.some((a) =>
            typeof a === 'object' ? a._id === userId : a === userId,
          );
          if (alreadyAdmin) return c;
          return {
            ...c,
            admins: [...currentAdmins, userId],
          };
        });
      });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  // 3. Remove Participant
  const removeMutation = useMutation({
    mutationFn: (userId: string) => removeParticipant(conversationId, userId),
    onSuccess: (_, userId) => {
      queryClient.setQueryData<Conversation[]>(['conversations'], (old = []) => {
        return old.map((c) => {
          if (c._id !== conversationId) return c;
          return {
            ...c,
            participants: (c.participants || []).filter((p) =>
              typeof p === 'object' ? p._id !== userId : p !== userId,
            ),
            admins: (c.admins || []).filter((a) =>
              typeof a === 'object' ? a._id !== userId : a !== userId,
            ),
          };
        });
      });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  // 4. Leave Group
  const leaveMutation = useMutation({
    mutationFn: (currentUserId: string) => removeParticipant(conversationId, currentUserId),
    onSuccess: () => {
      queryClient.setQueryData<Conversation[]>(['conversations'], (old = []) => {
        return old.filter((c) => c._id !== conversationId);
      });
      router.push('/');
    },
  });

  // 5. Add Participants
  const addParticipantsMutation = useMutation({
    mutationFn: (data: AddParticipantsRequest) => addParticipants(conversationId, data),
    onSuccess: (updated) => {
      if (updated) {
        updateConversationCache(updated);
      } else {
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      }
    },
  });

  return {
    renameGroup: renameMutation.mutate,
    renameGroupAsync: renameMutation.mutateAsync,
    isRenaming: renameMutation.isPending,
    renameError: renameMutation.error,

    promoteAdmin: promoteMutation.mutate,
    promoteAdminAsync: promoteMutation.mutateAsync,
    isPromoting: promoteMutation.isPending,
    promoteError: promoteMutation.error,

    removeParticipant: removeMutation.mutate,
    removeParticipantAsync: removeMutation.mutateAsync,
    isRemoving: removeMutation.isPending,
    removeError: removeMutation.error,

    leaveGroup: leaveMutation.mutate,
    leaveGroupAsync: leaveMutation.mutateAsync,
    isLeaving: leaveMutation.isPending,
    leaveError: leaveMutation.error,

    addParticipants: addParticipantsMutation.mutate,
    addParticipantsAsync: addParticipantsMutation.mutateAsync,
    isAdding: addParticipantsMutation.isPending,
    addError: addParticipantsMutation.error,
  };
}
