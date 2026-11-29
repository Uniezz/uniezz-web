import {
  type InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { ChatConversation, ChatPage, ConnectionFilters, Discovery } from '@/@types';
import {
  actOnCandidate,
  blockStudent,
  deleteConnection,
  discoverConnections,
  getConnections,
  getMyConnectionPreferences,
  unblockStudent,
  updateMyConnectionPreferences,
} from '@/api';
import { forgetChatConversation } from './useChat';
import { captureAnalytics, chatKeys } from '@/utils';
import i18n from '@/i18n';

/** `keepPrevious`: the phone deck keeps the last card while new filters load, as in the app. */
export function useDiscovery(filters: ConnectionFilters, { keepPrevious = false } = {}) {
  return useQuery({
    queryKey: ['connections', 'discover', filters],
    queryFn: () => discoverConnections(filters),
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  });
}

export function useCandidateAction() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'connection_candidate_action' },
    mutationFn: actOnCandidate,
    onSuccess: ({ matched }, { candidateId }) => {
      if (matched) {
        captureAnalytics('connection_matched');
        void queryClient.invalidateQueries({ queryKey: ['connections', 'list'] });
      }
      let emptied = false;
      queryClient.setQueriesData<Discovery>({ queryKey: ['connections', 'discover'] }, (data) => {
        if (!data) return data;
        const items = data.items?.filter((card) => card.candidateId !== candidateId) ?? [];
        emptied ||= items.length === 0;
        return { ...data, items };
      });
      // The server skips students already liked or passed, so an empty batch means "fetch the next one".
      if (emptied) void queryClient.invalidateQueries({ queryKey: ['connections', 'discover'] });
    },
  });
}

export function useConnectionsList() {
  return useInfiniteQuery({
    queryKey: ['connections', 'list'],
    queryFn: ({ pageParam }) => getConnections(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
}

export function useMyConnectionPreferences() {
  return useQuery({
    queryKey: ['connections', 'me'],
    queryFn: getMyConnectionPreferences,
  });
}

export function useUpdateMyConnectionPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['connections', 'preferences'],
    meta: {
      analyticsAction: 'connection_preferences_update',
      progress: () => i18n.t('progress.connectionPreferencesUpdate'),
    },
    mutationFn: updateMyConnectionPreferences,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['connections', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['connections', 'discover'] });
    },
  });
}

export function useBlockStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'connection_block',
      progress: () => i18n.t('progress.connectionBlock'),
    },
    mutationFn: blockStudent,
    onSuccess: (_, peerId) => {
      const rows = [chatKeys.requests(), chatKeys.conversations()].flatMap(
        (key) =>
          queryClient
            .getQueryData<InfiniteData<ChatPage<ChatConversation>>>(key)
            ?.pages.flatMap((page) => page.items ?? []) ?? [],
      );
      const details = queryClient.getQueriesData<ChatConversation>({
        predicate: (q) =>
          q.queryKey[0] === 'chat' && q.queryKey[1] === 'conversation' && q.queryKey.length === 3,
      });
      const chat = [...rows, ...details.map(([, value]) => value)].find(
        (row) => row?.kind === 'direct' && row.peer?.id === peerId,
      );
      if (chat) {
        queryClient.setQueryData(chatKeys.knownBlock(chat.id), chat.peer);
        void forgetChatConversation(queryClient, chat.id);
      } else {
        void queryClient.invalidateQueries({ queryKey: chatKeys.all });
      }
      void queryClient.invalidateQueries({ queryKey: ['connections', 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['connections', 'discover'] });
      void queryClient.invalidateQueries({ queryKey: ['profiles'] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}

export function useUnblockStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'connection_unblock',
      progress: () => i18n.t('progress.connectionUnblock'),
    },
    mutationFn: unblockStudent,
    onSuccess: (_, peerId) => {
      // reset, not remove: an open blocked chat must see the block go away
      void queryClient.resetQueries({
        predicate: (q) =>
          q.queryKey[0] === 'chat' &&
          q.queryKey[1] === 'knownBlock' &&
          (q.state.data as { id?: string } | undefined)?.id === peerId,
      });
      void queryClient.invalidateQueries({ queryKey: chatKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['connections', 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['connections', 'discover'] });
      void queryClient.invalidateQueries({ queryKey: ['profiles'] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}

export function useDeleteConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'connection_delete',
      progress: () => i18n.t('progress.connectionDelete'),
    },
    mutationFn: deleteConnection,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['connections', 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['connections', 'discover'] });
    },
  });
}
