import { SquarePen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useForm, useWatch } from 'react-hook-form';
import { Virtuoso } from 'react-virtuoso';
import { useConversations } from '@/hooks';
import {
  UIButton,
  UIEmpty,
  UIPanel,
  UIQueryError,
  UISearch,
  UISegmented,
  UITopbar,
} from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import { chatPreview, chatTitle, matchesSearch, selectedConversationId } from '@/utils';
import { ConnectionsList } from './ConnectionsList';
import { ConversationRow } from './ConversationRow';

export function ConversationList({
  selected,
  filter,
  hidden,
  onOpen,
  onOpenConnection,
  onFilterChange,
  onNewGroup,
}: {
  /** The open chat from the URL. Without one, the newest chat counts as open. */
  selected: string | undefined;
  filter: 'all' | 'groups' | 'connections';
  hidden: boolean;
  onOpen: (id: string) => void;
  onOpenConnection: (userId: string) => void;
  onFilterChange: (filter: 'all' | 'groups' | 'connections') => void;
  onNewGroup: () => void;
}) {
  const { t } = useTranslation();
  const { data, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useConversations();
  const form = useForm<{ search: string }>({ defaultValues: { search: '' } });
  const { search = '' } = useWatch({ control: form.control });
  const changeSearch = (value: string) => form.setValue('search', value);
  const conversations = (data?.pages.flatMap((page) => page.items ?? []) ?? []).map((c) => ({
    ...c,
    title: chatTitle(c, t('app.accountDeleted')),
    preview: chatPreview(c, t('app.attachedImage'), t('chat.messageDeleted')),
  }));
  const selectedId = selectedConversationId(conversations, selected);
  const visible = conversations.filter(
    ({ title, preview, kind }) =>
      matchesSearch(search, title, preview) && (filter !== 'groups' || kind === 'group'),
  );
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
        <UIButton size="icon" bg="secondary" aria-label={t('chat.action')} onClick={onNewGroup}>
          <SquarePen size={17} />
        </UIButton>
      </div>
      <div className="px-2 max-lg:px-0">
        <UISearch value={search} onChange={changeSearch} label={t('app.searchConversations')} />
      </div>
      <div className="my-3.5 px-2 max-lg:px-0 [&_button]:min-h-8 [&_button]:px-3.5 [&_button]:py-1.5 [&_button]:text-detail">
        <UISegmented
          label={t('chat.title')}
          options={[t('app.all'), t('app.groups'), t('connections.title')]}
          value={t(
            filter === 'all' ? 'app.all' : filter === 'groups' ? 'app.groups' : 'connections.title',
          )}
          onChange={(value) =>
            onFilterChange(
              value === t('app.all') ? 'all' : value === t('app.groups') ? 'groups' : 'connections',
            )
          }
        />
      </div>
      {filter === 'connections' ? (
        <ConnectionsList
          selected={conversations.find((c) => c.id === selectedId)?.peer?.id ?? ''}
          onOpen={onOpenConnection}
        />
      ) : isError ? (
        <UIQueryError retry={() => void refetch()} />
      ) : visible.length === 0 ? (
        <UIEmpty />
      ) : (
        <Virtuoso
          data={visible}
          computeItemKey={(_, c) => c.id}
          endReached={() => {
            if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
          }}
          components={listComponents}
          aria-label={t('chat.title')}
          className="min-h-0 flex-1"
          itemContent={(_, c) => (
            <div role="listitem" className="pb-0.5">
              <ConversationRow conversation={c} isSelected={selectedId === c.id} onOpen={onOpen} />
            </div>
          )}
        />
      )}
    </UIPanel>
  );
}
