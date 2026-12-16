import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  replaceEqualDeep,
} from '@tanstack/react-query';
import { useNavigate, useRouter } from '@tanstack/react-router';
import {
  acceptChatRequest,
  addChatMembers,
  answerChatEvent,
  cancelChatEvent,
  closeChatPoll,
  ApiRequestError,
  apiErrorCode,
  createChatGroup,
  createChatRequest,
  declineChatRequest,
  deleteChatConversation,
  deleteChatMessage,
  editChatMessage,
  getChatConversation,
  getChatConversations,
  getChatMembers,
  getChatMessage,
  getChatMessageChanges,
  getChatMessages,
  getChatRequests,
  getChatReactions,
  getMyChatSettings,
  leaveChatGroup,
  markChatRead,
  openDirectConversation,
  reactToChatMessage,
  removeChatMember,
  renameChatGroup,
  sendChatMessage,
  updateMyChatConversation,
  updateMyChatSettings,
  voteChatPoll,
} from '@/api';
import {
  answeredEvent,
  apiErrorKey,
  CHAT_CHOICE_KINDS,
  chatKeys,
  chatReturnPathMatchesConversation,
  createPendingMessage,
  DRAFT_CHAT_ID,
  getChatDraft,
  markMessageDeleted,
  keepLivePhotoUrls,
  mergeFetchedMessages,
  newestChangeSeq,
  patchCachedItem,
  patchMessage,
  reactedMessage,
  removeMessage,
  setChatDraft,
  toast,
  upsertMessage,
  votedPoll,
} from '@/utils';
import type {
  ChatConversation,
  ChatEventAnswer,
  ChatMessage,
  ChatPage,
  ChatShareContent,
  ChatReactionEmoji,
  SendMessageInput,
  UpdateMyChatConversationInput,
} from '@/@types';
import type { ChatMessagePages } from '@/utils';
import i18n from '@/i18n';
import { returnPathSchema } from '@/schemas/routeSearch';
import { useMyProfile } from './useMyProfile';

export function useConversations() {
  return useInfiniteQuery({
    queryKey: chatKeys.conversations(),
    queryFn: ({ pageParam }) => getChatConversations(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    structuralSharing: (previous, next) =>
      replaceEqualDeep(
        previous,
        keepLivePhotoUrls(previous as ChatMessagePages | undefined, next as ChatMessagePages),
      ),
  });
}

/** One chat by id, for a link to a chat that is not in the loaded list pages. */
export function useConversation(
  conversationId: string | undefined,
  options?: { enabled?: boolean },
) {
  const detailEnabled = options?.enabled ?? true;
  return useQuery({
    queryKey: chatKeys.conversation(conversationId ?? ''),
    queryFn: () => getChatConversation(conversationId!),
    enabled: Boolean(conversationId) && detailEnabled,
  });
}

/** Pages go from the newest messages to older ones; `fetchNextPage` loads older history. */
export function useMessages(conversationId: string | undefined, aroundId?: string) {
  return useInfiniteQuery({
    queryKey: aroundId
      ? [...chatKeys.messages(conversationId ?? ''), 'around', aroundId]
      : chatKeys.messages(conversationId ?? ''),
    queryFn: ({ pageParam }) =>
      getChatMessages(conversationId!, pageParam, pageParam ? undefined : aroundId),
    getPreviousPageParam: (page) => (aroundId ? (page.newerCursor ?? undefined) : undefined),
    enabled: Boolean(conversationId),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
}

/**
 * The message shows at once as "sending". When the send fails it is removed and a toast is shown;
 * the caller keeps or restores the typed text.
 */
export function useSendMessage() {
  const queryClient = useQueryClient();
  const { data: me } = useMyProfile();
  return useMutation({
    meta: { analyticsAction: 'message_send' },
    mutationFn: ({
      conversationId,
      body,
      attachmentIds,
      replyTo,
      poll,
      event,
      clientId,
    }: SendMessageInput) =>
      sendChatMessage(
        conversationId,
        { body, attachmentIds, replyToId: replyTo?.id, poll, event },
        clientId,
      ),
    onMutate: async (input) => {
      const queryKey = chatKeys.messages(input.conversationId);
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<ChatMessagePages>(queryKey, (data) =>
        upsertMessage(data, createPendingMessage(input, me)),
      );
    },
    onError: (error, { conversationId, clientId, body }) => {
      queryClient.setQueryData<ChatMessagePages>(chatKeys.messages(conversationId), (data) =>
        removeMessage(data, clientId),
      );
      // This runs even when the chat was closed during the send; the open composer also puts it back.
      if (body && !getChatDraft(conversationId)) setChatDraft(conversationId, body);
      if (error instanceof ApiRequestError && error.status === 404)
        void refetchChatConversation(queryClient, conversationId);
      toast.error(i18n.t(apiErrorKey(error, 'app.sendError')));
    },
    // The sent message comes with the catch-up, not from this response: merging it first would move the
    // changedAfter cursor past a message someone else sent a moment earlier, which is then skipped.
    onSuccess: (_message, { conversationId }) => syncChatThread(queryClient, conversationId),
  });
}

/** Deletes my message for everyone. The message changes only after the server accepts it. */
export function useDeleteMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'message_delete' },
    mutationFn: ({ id }: ChatMessage) => deleteChatMessage(id),
    onSuccess: (_, { id, conversationId }) => {
      queryClient.setQueriesData<ChatMessagePages>(
        { queryKey: chatKeys.messages(conversationId) },
        (data) => markMessageDeleted(data, id),
      );
      void queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    },
    onError: () => toast.error(i18n.t('apiState.error')),
  });
}

/**
 * Sets or takes back my reaction at once. Taps on one message queue up, and only the last one settled
 * catches the thread up, so a quick second tap is not undone by the first answer.
 */
export function useReactToMessage({ id, conversationId }: ChatMessage) {
  const queryClient = useQueryClient();
  const mutationKey = [...chatKeys.messages(conversationId), 'reaction', id];
  return useMutation({
    meta: { analyticsAction: 'chat_reaction' },
    mutationKey,
    scope: { id: `chat-reaction-${id}` },
    mutationFn: (emoji: ChatReactionEmoji | null) => reactToChatMessage(id, emoji),
    onMutate: async (emoji) => {
      const queryKey = chatKeys.messages(conversationId);
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueriesData<ChatMessagePages>({ queryKey }, (data) =>
        patchMessage(data, id, (message) => reactedMessage(message, emoji)),
      );
    },
    onError: () => toast.error(i18n.t('apiState.error')),
    onSettled: () =>
      queryClient.isMutating({ mutationKey }) === 1
        ? catchUpChatThread(queryClient, conversationId, id)
        : undefined,
  });
}

/**
 * Votes, changes the vote or takes it back at once. Votes on one poll queue up like reactions, and only
 * the last one settled catches the thread up.
 */
export function useVoteChatPoll({ id, conversationId }: ChatMessage) {
  const queryClient = useQueryClient();
  const mutationKey = [...chatKeys.messages(conversationId), 'poll-vote', id];
  return useMutation({
    meta: { analyticsAction: 'chat_poll_vote' },
    mutationKey,
    scope: { id: `chat-poll-vote-${id}` },
    mutationFn: (optionIds: number[]) => voteChatPoll(id, optionIds),
    onMutate: async (optionIds) => {
      const queryKey = chatKeys.messages(conversationId);
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueriesData<ChatMessagePages>({ queryKey }, (data) =>
        patchMessage(data, id, (message) =>
          message.poll ? { ...message, poll: votedPoll(message.poll, optionIds) } : message,
        ),
      );
    },
    onError: (error) => toast.error(i18n.t(apiErrorKey(error))),
    onSettled: () =>
      queryClient.isMutating({ mutationKey }) === 1
        ? catchUpChatThread(queryClient, conversationId, id)
        : undefined,
  });
}

/** Answers an event at once; null takes the answer back. Answers queue up like votes. */
export function useAnswerChatEvent({ id, conversationId }: ChatMessage) {
  const queryClient = useQueryClient();
  const mutationKey = [...chatKeys.messages(conversationId), 'event-answer', id];
  return useMutation({
    meta: { analyticsAction: 'chat_event_answer' },
    mutationKey,
    scope: { id: `chat-event-answer-${id}` },
    mutationFn: (answer: ChatEventAnswer | null) => answerChatEvent(id, answer),
    onMutate: async (answer) => {
      const queryKey = chatKeys.messages(conversationId);
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueriesData<ChatMessagePages>({ queryKey }, (data) =>
        patchMessage(data, id, (message) =>
          message.event ? { ...message, event: answeredEvent(message.event, answer) } : message,
        ),
      );
    },
    onError: (error) => toast.error(i18n.t(apiErrorKey(error))),
    onSettled: () =>
      queryClient.isMutating({ mutationKey }) === 1
        ? catchUpChatThread(queryClient, conversationId, id)
        : undefined,
  });
}

/** Closes a poll or cancels an event; the card changes with the catch-up. */
export function useEndChatChoice() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_choice_end' },
    mutationFn: ({ id, poll }: ChatMessage) => (poll ? closeChatPoll(id) : cancelChatEvent(id)),
    onSuccess: (_, { conversationId }) => syncChatThread(queryClient, conversationId),
    onError: (error) => toast.error(i18n.t(apiErrorKey(error))),
  });
}

/** Who reacted to a message, latest first; `emoji` keeps one emoji. */
export function useChatReactions(messageId: string, emoji?: ChatReactionEmoji) {
  return useInfiniteQuery({
    queryKey: [...chatKeys.all, 'reactions', messageId, emoji ?? 'all'],
    queryFn: ({ pageParam }) => getChatReactions(messageId, emoji, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
}

/** Changes my message's text; the thread shows it with the catch-up, as a sent message. */
export function useEditMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_message_edit' },
    mutationFn: ({ id, body }: { id: string; conversationId: string; body: string }) =>
      editChatMessage(id, body),
    onSuccess: (_message, { conversationId }) => syncChatThread(queryClient, conversationId),
    onError: (error) => toast.error(i18n.t(apiErrorKey(error))),
  });
}

/** Forwards a message, or sends a card of a post, course or notes, to a chat; it shows there once the server has it. */
export function useShareToChat() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'chat_share',
      progress: () => i18n.t('progress.chatShare'),
    },
    mutationFn: ({
      conversationId,
      content,
    }: {
      conversationId: string;
      content: ChatShareContent;
    }) => sendChatMessage(conversationId, content, crypto.randomUUID()),
    onSuccess: (_message, { conversationId }) => syncChatThread(queryClient, conversationId),
    onError: (error) => toast.error(i18n.t(apiErrorKey(error))),
  });
}

export function useCreateChatGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'group_create', progress: () => i18n.t('progress.groupCreate') },
    mutationFn: ({ name, memberIds }: { name: string; memberIds: string[] }) =>
      createChatGroup(name, memberIds, crypto.randomUUID()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.conversations() }),
  });
}

/** Tells the server how far the student has read, and clears the unread count in the cached chats. */
export function useMarkChatRead() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_mark_read' },
    mutationFn: ({ conversationId, seq }: { conversationId: string; seq: number }) =>
      markChatRead(conversationId, seq),
    onSuccess: (read, { conversationId }) => {
      patchCachedItem(queryClient, chatKeys.conversations(), conversationId, read);
      patchCachedItem(queryClient, chatKeys.requests(), conversationId, read);
      patchCachedItem(queryClient, chatKeys.conversation(conversationId), conversationId, read);
      // the sidebar and tab bar totals
      void queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
    },
  });
}

/**
 * A thread asks only for what changed since its newest change (changedAfter) instead of reloading its
 * pages. A failed catch-up falls back to a reload. This is the only place a thread's cursor moves.
 */
export async function catchUpChatThread(
  queryClient: QueryClient,
  conversationId: string,
  /** a message whose last queued reaction, vote or answer just settled: the server's state applies to it */
  settledId?: string,
) {
  const queryKey = chatKeys.messages(conversationId);
  const isChoosing = (messageId: string) =>
    messageId !== settledId &&
    CHAT_CHOICE_KINDS.some(
      (kind) => queryClient.isMutating({ mutationKey: [...queryKey, kind, messageId] }) > 0,
    );
  const data = queryClient.getQueryData<ChatMessagePages>(queryKey);
  if (!data) return queryClient.invalidateQueries({ queryKey });
  try {
    const changedAfter = newestChangeSeq(data);
    const fetched: ChatMessage[] = [];
    let cursor: string | undefined;
    // shortcut: at most 10 pages of changes; more than that reloads the thread instead
    for (let page = 0; page < 10; page += 1) {
      const changes = await getChatMessageChanges(conversationId, changedAfter, cursor);
      fetched.push(...(changes.items ?? []));
      cursor = changes.nextCursor ?? undefined;
      if (!cursor) break;
    }
    if (cursor) return queryClient.invalidateQueries({ queryKey });
    queryClient.setQueryData<ChatMessagePages>(queryKey, (current) =>
      mergeFetchedMessages(current, fetched, isChoosing),
    );
    // the pages around an older match take only changes to messages they hold: their first page is not the newest
    queryClient.setQueriesData<ChatMessagePages>(
      { queryKey: [...queryKey, 'around'] },
      (current) => {
        const ids = new Set(current?.pages.flatMap((page) => page.items ?? []).map(({ id }) => id));
        return mergeFetchedMessages(
          current,
          fetched.filter(({ id }) => ids.has(id)),
          isChoosing,
        );
      },
    );
  } catch {
    return queryClient.invalidateQueries({ queryKey });
  }
}

/** Updates list previews from the newest message already in the thread cache. */
export function patchConversationPreviewFromThread(
  queryClient: QueryClient,
  conversationId: string,
): void {
  const data = queryClient.getQueryData<ChatMessagePages>(chatKeys.messages(conversationId));
  if (!data) return;
  let newest: ChatMessage | undefined;
  for (const page of data.pages) {
    for (const message of page.items ?? []) {
      if (!newest || message.seq > newest.seq) newest = message;
    }
  }
  if (!newest) return;
  patchConversationPreview(queryClient, conversationId, {
    lastMessage: newest,
    lastSeq: newest.seq,
    changeSeq: newest.changeSeq,
  });
}

export function patchConversationPreview(
  queryClient: QueryClient,
  conversationId: string,
  patch: Partial<ChatConversation>,
): void {
  patchCachedItem(queryClient, chatKeys.conversations(), conversationId, patch);
  patchCachedItem(queryClient, chatKeys.conversation(conversationId), conversationId, patch);
  patchCachedItem(queryClient, chatKeys.requests(), conversationId, patch);
}

/** Pulls message changes and refreshes the sidebar preview without refetching every chat query. */
export async function syncChatThread(
  queryClient: QueryClient,
  conversationId: string,
  settledId?: string,
) {
  await catchUpChatThread(queryClient, conversationId, settledId);
  patchConversationPreviewFromThread(queryClient, conversationId);
}

/** Conversation ids whose message lists are on screen right now. */
export function activeChatThreadIds(queryClient: QueryClient) {
  return [
    ...new Set(
      queryClient
        .getQueryCache()
        .findAll({ queryKey: [...chatKeys.all, 'messages'], type: 'active' })
        .map(({ queryKey }) => String(queryKey[2])),
    ),
  ].filter(Boolean);
}

/** One conversation record from the server, written into list and detail caches. */
export async function refreshChatConversationRecord(
  queryClient: QueryClient,
  conversationId: string,
) {
  const conversation = await getChatConversation(conversationId);
  queryClient.setQueryData(chatKeys.conversation(conversationId), conversation);
  patchCachedItem(queryClient, chatKeys.conversations(), conversationId, conversation);
  patchCachedItem(queryClient, chatKeys.requests(), conversationId, conversation);
  return conversation;
}

/** Something in a chat changed: its thread catches up, and the rest cached about it refetches. */
export const refetchChatConversation = (queryClient: QueryClient, conversationId: string) =>
  Promise.all([
    catchUpChatThread(queryClient, conversationId),
    ...[
      chatKeys.conversation(conversationId),
      chatKeys.members(conversationId),
      chatKeys.conversations(),
      chatKeys.unread(),
      chatKeys.requests(),
    ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  ]);

/** A left, removed or declined chat: its cache goes, and the lists refetch. */
export function forgetChatConversation(queryClient: QueryClient, conversationId: string) {
  for (const queryKey of [
    chatKeys.conversation(conversationId),
    chatKeys.messages(conversationId),
    chatKeys.search(conversationId),
    chatKeys.members(conversationId),
  ]) {
    queryClient.removeQueries({ queryKey });
  }
  return Promise.all(
    [chatKeys.conversations(), chatKeys.unread(), chatKeys.requests()].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  );
}

/** A chat the loaded list already holds. */
export const findCachedConversation = (
  queryClient: QueryClient,
  isMatch: (conversation: ChatConversation) => boolean,
) =>
  queryClient
    .getQueryData<InfiniteData<ChatPage<ChatConversation>>>(chatKeys.conversations())
    ?.pages.flatMap((page) => page.items ?? [])
    .find(isMatch);

/** Who may send the student a message request. */
export function useMyChatSettings() {
  return useQuery({ queryKey: chatKeys.settings(), queryFn: getMyChatSettings });
}

export function useUpdateMyChatSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_settings_update' },
    mutationFn: updateMyChatSettings,
    onSuccess: (settings) => queryClient.setQueryData(chatKeys.settings(), settings),
  });
}

/** Message requests sent to the student; they stay out of the chat list until accepted or answered. */
export function useChatRequests() {
  return useInfiniteQuery({
    queryKey: chatKeys.requests(),
    queryFn: ({ pageParam }) => getChatRequests(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
}

/** A message request is created with its first message. */
export function useCreateChatRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_request_create' },
    mutationFn: async ({ userId, body, key }: { userId: string; body: string; key: string }) => {
      try {
        return await createChatRequest(userId, body, key);
      } catch (error) {
        if (apiErrorCode(error) === 'conversation_exists') {
          const existing = await openDirectConversation(userId);
          if (!getChatDraft(existing.id)) setChatDraft(existing.id, body);
          return existing;
        }
        throw error;
      }
    },
    // the new chat opens with its header and first message at once, without a blank frame
    onSuccess: async (conversation) => {
      queryClient.setQueryData(chatKeys.conversation(conversation.id), conversation);
      await queryClient.prefetchInfiniteQuery({
        queryKey: chatKeys.messages(conversation.id),
        queryFn: () => getChatMessages(conversation.id),
        initialPageParam: undefined as string | undefined,
      });
      void Promise.all(
        [chatKeys.conversations(), chatKeys.requests(), chatKeys.unread()].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
  });
}

/** The request becomes a normal chat and moves into the list. */
export function useAcceptChatRequest(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_request_accept' },
    mutationFn: () => acceptChatRequest(conversationId),
    onSuccess: () => refetchChatConversation(queryClient, conversationId),
  });
}

/** Silent: the sender still sees it pending. */
export function useDeclineChatRequest(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_request_decline' },
    mutationFn: () => declineChatRequest(conversationId),
    onSuccess: () => forgetChatConversation(queryClient, conversationId),
  });
}

export function useChatMembers(conversationId: string, isEnabled = true) {
  return useQuery({
    queryKey: chatKeys.members(conversationId),
    queryFn: () => getChatMembers(conversationId),
    enabled: isEnabled,
  });
}

/** Only the owner may rename. */
export function useRenameChatGroup(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_group_rename' },
    mutationFn: (name: string) => renameChatGroup(conversationId, name),
    onSuccess: () => refetchChatConversation(queryClient, conversationId),
  });
}

/** Any member may add their own connections. */
export function useAddChatMembers(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_members_add' },
    mutationFn: (userIds: string[]) => addChatMembers(conversationId, userIds),
    onSuccess: () => refetchChatConversation(queryClient, conversationId),
  });
}

/** Only the owner may remove a member. */
export function useRemoveChatMember(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_member_remove' },
    mutationFn: (userId: string) => removeChatMember(conversationId, userId),
    onSuccess: () => refetchChatConversation(queryClient, conversationId),
  });
}

/**
 * Pins or mutes a chat for me at once. Changes queue up, and the list refetches after the last one,
 * so a refused pin (at most 3) goes back there.
 */
export function useUpdateMyChatConversation(conversationId: string) {
  const queryClient = useQueryClient();
  const mutationKey = [...chatKeys.conversation(conversationId), 'me'];
  return useMutation({
    meta: { analyticsAction: 'chat_conversation_me_update' },
    mutationKey,
    scope: { id: `chat-me-${conversationId}` },
    mutationFn: (body: UpdateMyChatConversationInput) =>
      updateMyChatConversation(conversationId, body),
    onMutate: async (body) => {
      await queryClient.cancelQueries({ queryKey: chatKeys.conversations() });
      const patch = 'muted' in body ? { ...body, mutedUntil: body.mutedUntil ?? null } : body;
      patchCachedItem(queryClient, chatKeys.conversations(), conversationId, patch);
      patchCachedItem(queryClient, chatKeys.conversation(conversationId), conversationId, patch);
    },
    onError: (error) =>
      toast.error(
        i18n.t(apiErrorCode(error) === 'pin_limit_reached' ? 'chat.pinLimit' : 'apiState.error'),
      ),
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey }) > 1) return;
      void queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
      void queryClient.invalidateQueries({ queryKey: chatKeys.conversation(conversationId) });
    },
  });
}

/** Deletes a chat for me, or a direct one for both of us; its cache goes and the list refetches. */
export function useDeleteChatConversation(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_delete' },
    mutationFn: (forEveryone: boolean) => deleteChatConversation(conversationId, forEveryone),
    onSuccess: () => forgetChatConversation(queryClient, conversationId),
    onError: () => toast.error(i18n.t('apiState.error')),
  });
}

export function useLeaveChatGroup(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_leave' },
    mutationFn: () => leaveChatGroup(conversationId),
    onSuccess: () => forgetChatConversation(queryClient, conversationId),
  });
}

/** A deleted message stays as a tombstone, so positions keep. */
export function useDeleteChatMessage(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'chat_message_delete' },
    mutationFn: deleteChatMessage,
    onSuccess: () => syncChatThread(queryClient, conversationId),
  });
}

/** A photo failed to load: when its link expired, the message comes again with fresh links. */
export function useRefreshChatPhotos() {
  const queryClient = useQueryClient();
  // A photo failed to load. Its link may have expired by the server's clock, which the browser's may
  // not match, so the message is fetched again whatever its expiresAt says; once a minute at most,
  // so a photo that keeps failing does not loop.
  return async (message: ChatMessage) => {
    const fresh = await queryClient.fetchQuery({
      queryKey: [...chatKeys.all, 'message', message.id],
      queryFn: () => getChatMessage(message.id),
      staleTime: 60_000,
    });
    // the fresh links replace the cached ones directly: a merge would keep a cached link still in date
    queryClient.setQueriesData<ChatMessagePages>(
      { queryKey: chatKeys.messages(message.conversationId) },
      (data) =>
        data && {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            items:
              page.items?.map((item) =>
                item.id === fresh.id ? { ...item, attachments: fresh.attachments } : item,
              ) ?? page.items,
          })),
        },
    );
    return fresh;
  };
}

/**
 * Opens the direct chat with a student. One the loaded list holds opens at once; with no connection and
 * no chat yet (409), a draft opens, and the first message goes out as a request.
 */
export function useOpenDirectChat() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const router = useRouter();
  const { mutateAsync, isPending } = useMutation({
    meta: { analyticsAction: 'chat_direct_open' },
    mutationFn: openDirectConversation,
  });
  const returnToOpenChat = (conversationId: string, userId: string) => {
    const { pathname, search } = router.state.location;
    const from = returnPathSchema.parse(search.from);
    if (!from || !pathname.endsWith(`/connections/students/${userId}`)) return false;
    if (!chatReturnPathMatchesConversation(from, conversationId, userId)) return false;
    void router.navigate({ href: from, replace: true });
    return true;
  };
  // as the app's dismissTo + push: from elsewhere the chat list goes under the chat, so Back lands there
  const openConversation = async (conversationId: string, userId?: string) => {
    if (userId && returnToOpenChat(conversationId, userId)) return;
    const { pathname, search } = router.state.location;
    const isOnChatList =
      ['/chat', '/chat/'].includes(pathname) &&
      !('conversationId' in search && search.conversationId);
    if (!isOnChatList) await navigate({ to: '/chat', search: {} });
    return navigate({ to: '/chat', search: { conversationId, ...(userId ? { userId } : {}) } });
  };
  const openChat = async (userId: string) => {
    const cached = findCachedConversation(
      queryClient,
      (row) => row.kind === 'direct' && row.peer?.id === userId,
    );
    if (cached && returnToOpenChat(cached.id, userId)) return;
    if (cached) return openConversation(cached.id, userId);
    try {
      const { id } = await mutateAsync(userId);
      if (returnToOpenChat(id, userId)) return refetchChatConversation(queryClient, id);
      await openConversation(id, userId);
      return refetchChatConversation(queryClient, id);
    } catch (error) {
      if (apiErrorCode(error) === 'request_required') {
        return openConversation(DRAFT_CHAT_ID, userId);
      }
      toast.error(
        i18n.t(
          error instanceof ApiRequestError && error.status === 404
            ? 'chat.unavailable'
            : apiErrorKey(error),
        ),
      );
    }
  };
  return { openChat, isPending };
}
