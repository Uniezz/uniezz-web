import posthog from 'posthog-js';
import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router';

import { usePhoneViewport } from '@/hooks';
import { ChatListScreen, ConversationList } from '@/components/features/chat';
import { optionalSearchStringSchema } from '@/schemas';

export const Route = createFileRoute('/_app/chat')({
  // `userId`: a draft chat with a student who is not a connection, before the first message
  validateSearch: (search: Record<string, unknown>): { userId?: string } => {
    const userId = optionalSearchStringSchema.parse(search.userId);
    return userId ? { userId } : {};
  },
  beforeLoad: () => {
    if (posthog.isFeatureEnabled('chat') === false) {
      throw redirect({ to: '/feed', replace: true });
    }
  },
  component: ChatPage,
});

function ChatPage() {
  const { conversationId, chatType = 'all' } = Route.useSearch();
  const navigate = Route.useNavigate();
  const isPhone = usePhoneViewport();
  // the Connections filter is gone: an old link shows all chats
  const filter = chatType === 'connections' ? 'all' : chatType;
  // new group, group settings: pushed screens over the list
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isSubPage = !['/chat', '/chat/'].includes(pathname);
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
  if (pathname.startsWith('/chat/group/'))
    return (
      <div className="h-[calc(100svh-56px)] min-h-[540px]">
        <Outlet />
      </div>
    );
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
