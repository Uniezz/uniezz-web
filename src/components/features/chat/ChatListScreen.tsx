import { Search, Settings, SquarePen } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Virtuoso } from 'react-virtuoso';

import { useChatRequests, useConversations } from '@/hooks';
import {
  UIButton,
  UIEmpty,
  UIQueryError,
  UISearchOverlay,
  UISubTabs,
  UITopbar,
} from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import { CHAT_LIST_TABS, chatRequestsLabel, chatTitle, isChatListed } from '@/utils';
import { ChatListEmpty } from './ChatListEmpty';
import { ChatRowSkeletons } from './ChatRowSkeletons';
import { ChatSettingsSheet } from './ChatSettingsSheet';
import { ConnectionAvatarList } from './ConnectionAvatarList';
import { ConversationRow } from './ConversationRow';

export type ChatListTab = (typeof CHAT_LIST_TABS)[number];

// keeps the last row clear of the floating tab bar, as the app's 110px list padding
const chatListComponents = { ...listComponents, Footer: () => <div className="h-27.5" /> };

/** Phone-only: the mobile app's Chat tab, with search, settings, new group, tabs and the matches strip. */
export function ChatListScreen({
  filter,
  onFilterChange,
  onOpen,
  onNewGroup,
}: {
  filter: ChatListTab;
  onFilterChange: (filter: ChatListTab) => void;
  onOpen: (id: string) => void;
  onNewGroup: () => void;
}) {
  const { t } = useTranslation();
  const conversationsQuery = useConversations();
  const requestsQuery = useChatRequests();
  const [isSearching, setIsSearching] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const isRequests = filter === 'requests';
  const active = isRequests ? requestsQuery : conversationsQuery;
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    active;
  const requestCount =
    requestsQuery.data?.pages.reduce((sum, page) => sum + (page.items?.length ?? 0), 0) ?? 0;
  const requestsLabel = chatRequestsLabel(
    t('chat.requestsTab'),
    requestCount,
    requestsQuery.hasNextPage,
  );
  // shortcut: search filters only the loaded pages; the API has no conversation search yet
  const visible = (data?.pages.flatMap((page) => page.items ?? []) ?? []).filter(
    (item) =>
      isChatListed(item, undefined) &&
      chatTitle(item, t('app.accountDeleted')).toLowerCase().includes(query.toLowerCase()) &&
      (filter !== 'groups' || item.kind === 'group'),
  );

  const handleSearchOpen = () => setIsSearching(true);
  const handleSearchSubmit = () => setQuery(search.trim());
  // blurring closes the overlay but keeps the filter
  const handleSearchClose = () => setIsSearching(false);
  const handleSettingsOpen = () => setIsSettingsOpen(true);
  const handleEndReached = () => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  };
  const handleRetry = () => void refetch();

  return (
    <div className="fixed inset-0 flex flex-col gap-4 px-4 pt-[calc(4px+env(safe-area-inset-top))]">
      <UITopbar
        title={t('tabs.chat')}
        phoneActions={
          <>
            <UIButton
              size="square"
              bg="glass"
              aria-label={t('topbar.search')}
              onClick={handleSearchOpen}
            >
              <Search size={18} aria-hidden="true" />
            </UIButton>
            <UIButton
              size="square"
              bg="glass"
              aria-label={t('chat.whoCanMessage')}
              onClick={handleSettingsOpen}
            >
              <Settings size={18} aria-hidden="true" />
            </UIButton>
            <UIButton
              size="square"
              bg="glass"
              aria-label={t('app.createGroup')}
              onClick={onNewGroup}
            >
              <SquarePen size={18} aria-hidden="true" />
            </UIButton>
          </>
        }
      />
      <UISubTabs
        tabs={CHAT_LIST_TABS.map((id) => ({
          id,
          label: id === 'requests' ? requestsLabel : t(id === 'all' ? 'app.all' : 'app.groups'),
        }))}
        value={filter}
        onChange={onFilterChange}
        label={t('tabs.chat')}
        idPrefix="chat"
        className="-mx-4 -mt-4 shrink-0 gap-0 border-b-0 px-4 pb-1.5"
      />
      {/* new chats start from All, so Groups and Requests show only their own items */}
      {filter === 'all' ? <ConnectionAvatarList /> : null}
      <div id="chat-tab-panel" role="tabpanel" className="min-h-0 flex-1">
        {isPending ? (
          <ChatRowSkeletons />
        ) : isError ? (
          <UIQueryError retry={handleRetry} />
        ) : (
          <Virtuoso
            data={visible}
            computeItemKey={(_, item) => item.id}
            endReached={handleEndReached}
            components={chatListComponents}
            aria-label={t('tabs.chat')}
            className="scrollbar-hidden h-full"
            itemContent={(_, item) => (
              <div role="listitem">
                <ConversationRow conversation={item} onOpen={onOpen} />
              </div>
            )}
          />
        )}
      </div>
      {/* beside the list, so the cat centres on the screen as every empty state in the app */}
      {!isPending && !isError && visible.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {isRequests && !query ? (
            <UIEmpty>
              <p>{t('chat.noRequests')}</p>
            </UIEmpty>
          ) : filter === 'groups' && !query ? (
            <UIEmpty>
              <p>{t('chat.noGroups')}</p>
            </UIEmpty>
          ) : (
            <ChatListEmpty isSearching={query !== ''} />
          )}
        </div>
      )}
      <ChatSettingsSheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
      <UISearchOverlay
        isOpen={isSearching}
        value={search}
        onChangeText={setSearch}
        onSubmit={handleSearchSubmit}
        onClose={handleSearchClose}
        placeholder={t('app.searchConversations')}
        submitLabel={t('topbar.search')}
      />
    </div>
  );
}
