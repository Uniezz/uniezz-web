import { skipToken, useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { LockKeyhole } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatStudent } from '@/@types';
import { ApiRequestError } from '@/api';
import { ChatDraftThread, ChatThread, ConversationScreen } from '@/components/features/chat';
import {
  useConversation,
  useConversations,
  useGoBack,
  usePhoneViewport,
  useUnblockStudent,
} from '@/hooks';
import { UIButton, UIEmpty, UIPanel, UIQueryError } from '@/ui/components';
import {
  authorName,
  chatKeys,
  DRAFT_CHAT_ID,
  isChatListed,
  openChatId,
  selectedConversationId,
} from '@/utils';

export const Route = createFileRoute('/_app/chat/')({ component: ChatPage });

function ChatPage() {
  const { t } = useTranslation();
  const search = Route.useSearch();
  const { userId } = search;
  const conversationId = openChatId(search.conversationId, userId);
  const navigate = Route.useNavigate();
  const goBack = useGoBack();
  const isPhone = usePhoneViewport();
  const isDraft = conversationId === DRAFT_CHAT_ID;
  const { data, isPending } = useConversations();
  const conversations = (data?.pages.flatMap((page) => page.items ?? []) ?? []).filter(
    (conversation) => isChatListed(conversation, conversationId),
  );
  const id = isDraft ? undefined : selectedConversationId(conversations, conversationId);
  const { data: knownBlock } = useQuery<ChatStudent>({
    queryKey: chatKeys.knownBlock(id ?? ''),
    queryFn: skipToken,
  });
  const listed = conversations.find((conversation) => conversation.id === id);
  // A link can point at a chat that is not in the pages loaded so far.
  const {
    data: fetched,
    error,
    isError: fetchFailed,
    refetch,
  } = useConversation(id, {
    enabled: Boolean(id) && !listed,
  });
  const conversation = fetched ?? listed;
  // a chat from the list still renders; the detail fetch matters here only for a 404
  const isError = fetchFailed && !listed;
  const { mutate: unblock, isPending: isUnblocking } = useUnblockStudent();
  function handleUnblock() {
    if (knownBlock?.id) unblock(knownBlock.id);
  }
  // as the app: a chat always sits over the chat list, which Back returns to
  const handleBack = () =>
    goBack({
      to: '/chat',
      search: (previous) => ({ ...previous, conversationId: undefined, userId: undefined }),
    });

  if (knownBlock || (error instanceof ApiRequestError && error.status === 404))
    return (
      <UIPanel className="flex h-full flex-col items-start gap-4 p-4">
        <UIButton bg="secondary" onClick={handleBack}>
          {t('app.back')}
        </UIButton>
        <div
          role="status"
          className="mt-auto flex w-full items-center gap-3 rounded-2xl bg-white-5 p-4 text-secondary"
        >
          <LockKeyhole size={18} className="shrink-0" />
          <p className="flex-1">
            {knownBlock
              ? t('chat.youBlocked', { name: authorName(knownBlock) || t('apiState.student') })
              : t('chat.unavailable')}
          </p>
          {knownBlock?.id && (
            <UIButton
              className="shrink-0"
              bg="glass"
              disabled={isUnblocking}
              onClick={handleUnblock}
            >
              {t('chat.unblock')}
            </UIButton>
          )}
        </div>
      </UIPanel>
    );
  const handleCreated = (createdId: string) =>
    void navigate({
      search: (previous) => ({ ...previous, conversationId: createdId, userId: undefined }),
      replace: true,
    });
  if (isPhone) {
    return (
      <ConversationScreen
        // a new chat starts with its own draft
        key={conversation?.id ?? userId}
        conversation={conversation}
        userId={isDraft ? userId : undefined}
        isError={isError}
        onRetry={() => void refetch()}
        onBack={handleBack}
        // the same screen turns into the conversation, without a transition
        onCreated={handleCreated}
      />
    );
  }
  // as the app, a first message looks like any chat: it becomes one once sent
  if (isDraft && userId)
    return (
      <ChatDraftThread key={userId} userId={userId} onBack={handleBack} onCreated={handleCreated} />
    );
  if (!conversation) {
    return (
      <UIPanel className="h-full">
        {isError ? <UIQueryError retry={() => void refetch()} /> : !isPending && !id && <UIEmpty />}
      </UIPanel>
    );
  }
  return (
    <ChatThread
      key={conversation.id}
      conversation={conversation}
      onBack={() =>
        void navigate({
          to: '/chat',
          search: (previous) => ({ ...previous, conversationId: undefined }),
        })
      }
    />
  );
}
