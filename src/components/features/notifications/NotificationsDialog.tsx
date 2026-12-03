import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChatConfirm } from '@/components/features/chat';
import {
  useClearNotifications,
  useEndReached,
  useGoBack,
  useMyNotifications,
  useScrolledPast,
} from '@/hooks';
import { UIEmpty, UIQueryError, UITopbar } from '@/ui/components';
import { HEADER_COMPACT_OFFSET, isKnownNotification, toast } from '@/utils';
import { NotificationRow } from './NotificationRow';

/** The student's notifications, newest first; Clear all empties the list. */
export function NotificationsScreen() {
  const { t } = useTranslation();
  const goBack = useGoBack();
  const isCompact = useScrolledPast(HEADER_COMPACT_OFFSET);
  const [isClearOpen, setIsClearOpen] = useState(false);
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useMyNotifications();
  const { mutate: clearAll, isPending: isClearing } = useClearNotifications();
  const endRef = useEndReached<HTMLDivElement>(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  });
  const notifications = (data?.pages.flatMap((page) => page.items ?? []) ?? []).filter(
    isKnownNotification,
  );

  const handleClear = () =>
    clearAll(undefined, {
      onSuccess: () => setIsClearOpen(false),
      onError: () => toast.error(t('apiState.error')),
    });

  return (
    <div className="flex flex-col gap-3">
      <UITopbar
        title={t('notifications.title')}
        compact={isCompact}
        onBack={() => goBack({ to: '/profile' })}
        actions={
          notifications.length > 0
            ? [
                {
                  label: t('notifications.clearAll'),
                  icon: Trash2,
                  onClick: () => setIsClearOpen(true),
                  danger: true,
                },
              ]
            : undefined
        }
      />
      {isError ? (
        <UIQueryError retry={() => void refetch()} />
      ) : isPending ? (
        <div role="status" aria-label={t('apiState.loading')} className="flex flex-col gap-1">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="flex items-center gap-3 p-2.5" aria-hidden="true">
              <span className="size-11 shrink-0 animate-pulse rounded-full bg-white-10" />
              <span className="h-4 flex-1 animate-pulse rounded-lg bg-white-10" />
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <UIEmpty isScreenCentred>
          <p>{t('notifications.empty')}</p>
        </UIEmpty>
      ) : (
        <ul className="flex flex-col gap-1 pb-10" aria-busy={isFetchingNextPage}>
          {notifications.map((notification) => (
            <li key={notification.id}>
              <NotificationRow notification={notification} />
            </li>
          ))}
        </ul>
      )}
      <div ref={endRef} aria-hidden="true" />
      <ChatConfirm
        open={isClearOpen}
        onOpenChange={setIsClearOpen}
        title={t('notifications.clearAllTitle')}
        confirmLabel={t('notifications.clearAll')}
        onConfirm={handleClear}
        isPending={isClearing}
      />
    </div>
  );
}
