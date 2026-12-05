import posthog from 'posthog-js';
import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router';

import { usePhoneViewport } from '@/hooks';
import { ChatListScreen, ConversationList } from '@/components/features/chat';
import { optionalSearchStringSchema } from '@/schemas';
import { openChatId } from '@/utils';

export const Route = createFileRoute('/_app/chat')({
  // `userId`: a draft chat with a student who is not a connection, before the first message
  validateSearch: (search: Record<string, unknown>): { userId?: string } => {
    const userId = optionalSearchStringSchema.parse(search.userId);
    return userId ? { userId } : {};
  },
  beforeLoad: () => {
    if (posthog.isFeatureEnabled('chat') === false) {
      throw redirect({ to: '/moderation', replace: true });
    }
  },
  component: ChatPage,
});

function ChatPage() {
  const search = Route.useSearch();
  const { chatType = 'all' } = search;
  const conversationId = openChatId(search.conversationId, search.userId);
  const navigate = Route.useNavigate();
  const isPhone = usePhoneViewport();
  // the Connections filter is gone: an old link shows all chats
  const filter = chatType === 'connections' ? 'all' : chatType;
  // new group, group settings: pushed screens over the list
  const isSubPage = useRouterState({
    select: (state) => !['/chat', '/chat/'].includes(state.location.pathname),
  });
  // On a phone, the list shows until a chat is open, as in the app. A desktop always shows both.
  const showList = !conversationId && !isSubPage;
  function openConversation(id: string): void {
    void navigate({ search: (previous) => ({ ...previous, conversationId: id }) });
  }
  if (isPhone) {
    return (
      <>
        {showList ? (
          <ChatListScreen
            filter={filter}
            onFilterChange={(next) =>
              void navigate({
                search: { chatType: next === 'all' ? undefined : next },
                replace: true,
              })
            }
            onOpen={openConversation}
            onNewGroup={() => void navigate({ to: '/chat/new-group' })}
          />
        ) : (
          <Outlet />
        )}
      </>
    );
  }
  return (
    <div className="grid h-[calc(100svh-150px)] min-h-[540px] gap-5 md:h-[calc(100svh-120px)] lg:-ml-3 lg:h-[calc(100svh-56px)] lg:grid-cols-[340px_minmax(0,1fr)]">
      <ConversationList
        selected={conversationId}
        filter={filter}
        hidden={!showList}
        onFilterChange={(chatType) =>
          void navigate({
            search: (previous) => ({
              chatType: chatType === 'all' ? undefined : chatType,
              ...(previous.conversationId ? { conversationId: previous.conversationId } : {}),
            }),
            replace: true,
          })
        }
        onNewGroup={() => void navigate({ to: '/chat/new-group' })}
        onOpen={openConversation}
      />
      <div className={`${showList ? 'max-lg:hidden' : ''} min-h-0`}>
        <Outlet />
      </div>
    </div>
  );
}
