import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChatConfirm } from '@/components/features/chat';
import { useClearNotifications, useEndReached, useMyNotifications } from '@/hooks';
import { UIButton, UIDialog, UIEmpty, UIQueryError } from '@/ui/components';
import { isKnownNotification, toast } from '@/utils';
import { NotificationRow } from './NotificationRow';

/** The student's notifications, newest first, in a panel on the right; Clear all empties the list. */
export function NotificationsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <UIDialog
      open={open}
      onOpenChange={onOpenChange}
      placement="right"
      title={t('notifications.title')}
    >
      {open && <NotificationList onNavigate={() => onOpenChange(false)} />}
    </UIDialog>
  );
}

function NotificationList({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useTranslation();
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
    <div className="flex flex-1 flex-col gap-3">
      {notifications.length > 0 && (
        <UIButton
          bg="secondary"
          size="sm"
          onClick={() => setIsClearOpen(true)}
          className="gap-1.5 self-end text-red"
        >
          <Trash2 size={14} aria-hidden="true" />
          {t('notifications.clearAll')}
        </UIButton>
      )}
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
        // the cat sits in the middle of the panel, as on a screen
        <div className="flex flex-1 flex-col justify-center">
          <UIEmpty>
            <p>{t('notifications.empty')}</p>
          </UIEmpty>
        </div>
      ) : (
        <ul className="flex flex-col gap-1 pb-10" aria-busy={isFetchingNextPage}>
          {notifications.map((notification) => (
            <li key={notification.id}>
              <NotificationRow notification={notification} onNavigate={onNavigate} />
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
