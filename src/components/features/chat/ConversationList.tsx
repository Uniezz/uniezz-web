import { ChatSettingsMenu } from './ChatSettingsMenu';
import { SquarePen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useForm, useWatch } from 'react-hook-form';
import { Virtuoso } from 'react-virtuoso';
import { useChatRequests, useConversations } from '@/hooks';
import {
  UIButton,
  UIEmpty,
  UIPanel,
  UIQueryError,
  UISearch,
  UISubTabs,
  UITopbar,
} from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import {
  CHAT_LIST_TABS,
  chatMessageText,
  chatRequestsLabel,
  chatTitle,
  isChatListed,
  matchesSearch,
  selectedConversationId,
} from '@/utils';
import { ChatListEmpty } from './ChatListEmpty';
import type { ChatListTab } from './ChatListScreen';
import { ChatRowSkeletons } from './ChatRowSkeletons';
import { ConnectionAvatarList } from './ConnectionAvatarList';
import { ConversationRow } from './ConversationRow';

export function ConversationList({
  selected,
  filter,
  hidden,
  onOpen,
  onFilterChange,
  onNewGroup,
}: {
  /** The open chat from the URL. Without one, the newest chat counts as open. */
  selected: string | undefined;
  filter: ChatListTab;
  hidden: boolean;
  onOpen: (id: string) => void;
  onFilterChange: (filter: ChatListTab) => void;
  onNewGroup: () => void;
}) {
  const { t } = useTranslation();
  const conversationsQuery = useConversations();
  const requestsQuery = useChatRequests();
  const isRequests = filter === 'requests';
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    isRequests ? requestsQuery : conversationsQuery;
  const form = useForm<{ search: string }>({ defaultValues: { search: '' } });
  const { search = '' } = useWatch({ control: form.control });
  const changeSearch = (value: string) => form.setValue('search', value);
  const requestCount =
    requestsQuery.data?.pages.reduce((sum, page) => sum + (page.items?.length ?? 0), 0) ?? 0;
  const tabs = CHAT_LIST_TABS.map((id) => ({
    id,
    label:
      id === 'requests'
        ? chatRequestsLabel(t('chat.requestsTab'), requestCount, requestsQuery.hasNextPage)
        : t(id === 'all' ? 'app.all' : 'app.groups'),
  }));
  const conversations = (data?.pages.flatMap((page) => page.items ?? []) ?? []).filter((c) =>
    isChatListed(c, selected),
  );
  const selectedId = selectedConversationId(
    (conversationsQuery.data?.pages.flatMap((page) => page.items ?? []) ?? []).filter((c) =>
      isChatListed(c, selected),
    ),
    selected,
  );
  const visible = conversations.filter(
    (c) =>
      matchesSearch(
        search,
        chatTitle(c, t('app.accountDeleted')),
        c.lastMessage ? chatMessageText(c.lastMessage, t) : '',
      ) &&
      (filter !== 'groups' || c.kind === 'group'),
  );

  const handleEndReached = () => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  };
  const handleRetry = () => void refetch();

  return (
    <UIPanel
      className={`${hidden ? 'hidden lg:flex' : 'flex'} min-h-0 flex-col px-3 py-5 max-lg:rounded-none max-lg:border-0 max-lg:bg-transparent max-lg:p-0 max-lg:before:hidden`}
    >
      {/* on a phone, the app's header: the title, the new-group button and the profile avatar */}
      <div className="lg:hidden">
        <UITopbar
          title={t('chat.title')}
          action={{ label: t('chat.action'), icon: SquarePen, onClick: onNewGroup }}
        />
      </div>
      <div className="mb-3.5 flex items-center justify-between px-2 max-lg:hidden">
        <h1 className="text-panel-title font-bold tracking-[-0.8px]">{t('chat.title')}</h1>
        <ChatSettingsMenu />
        <UIButton size="icon" bg="secondary" aria-label={t('chat.action')} onClick={onNewGroup}>
          <SquarePen size={17} />
        </UIButton>
      </div>
      <div className="px-2 max-lg:px-0">
        <UISearch value={search} onChange={changeSearch} label={t('app.searchConversations')} />
      </div>
      <UISubTabs
        tabs={tabs}
        value={filter}
        onChange={onFilterChange}
        label={t('chat.title')}
        idPrefix="chat"
        className="mt-3.5 mb-1.5 shrink-0 gap-0 border-b-0 px-2 max-lg:px-0"
      />
      {/* the phone's connections strip, on All only: a chat with a connection one click away */}
      {filter === 'all' ? (
        <div className="mb-3 overflow-hidden px-2 empty:hidden">
          <ConnectionAvatarList />
        </div>
      ) : null}
      <div id="chat-tab-panel" role="tabpanel" className="flex min-h-0 flex-1 flex-col">
        {isPending ? (
          <div className="px-2.5 max-lg:px-0">
            <ChatRowSkeletons />
          </div>
        ) : isError ? (
          <UIQueryError retry={handleRetry} />
        ) : visible.length === 0 ? (
          isRequests && !search.trim() ? (
            <UIEmpty>
              <p>{t('chat.noRequests')}</p>
            </UIEmpty>
          ) : filter === 'groups' && !search.trim() ? (
            <UIEmpty>
              <p>{t('chat.noGroups')}</p>
            </UIEmpty>
          ) : (
            <ChatListEmpty isSearching={search.trim() !== ''} />
          )
        ) : (
          <Virtuoso
            data={visible}
            computeItemKey={(_, c) => c.id}
            endReached={handleEndReached}
            components={listComponents}
            aria-label={t('chat.title')}
            className="min-h-0 flex-1"
            itemContent={(_, c) => (
              <div role="listitem" className="pb-0.5">
                <ConversationRow
                  conversation={c}
                  isSelected={selectedId === c.id}
                  onOpen={onOpen}
                />
              </div>
            )}
          />
        )}
      </div>
    </UIPanel>
  );
}
