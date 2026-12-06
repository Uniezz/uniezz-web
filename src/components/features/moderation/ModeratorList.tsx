import { useTranslation } from 'react-i18next';
import { UserMinus } from 'lucide-react';
import { useModerators, useRevokeModerator } from '@/hooks';
import { UIEmpty, UIQueryError, UITable } from '@/ui/components';
import { authorName, dateFormatter } from '@/utils';
import { ConfirmActionButton } from './ConfirmActionButton';
import { ModeratorSearch } from './ModeratorSearch';

/** Current moderators on the left, the all-students search to add new ones on the right. */
export function ModeratorList() {
  const { t, i18n } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useModerators();
  const { mutateAsync: revoke } = useRevokeModerator();
  const moderators = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const formatDate = dateFormatter(i18n.resolvedLanguage, { dateStyle: 'medium' });

  return (
    <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
      <section className="flex min-h-0 flex-col gap-4">
        <h2 className="shrink-0 text-section font-semibold">{t('moderation.moderators')}</h2>
        {isError && moderators.length === 0 ? (
          <UIQueryError retry={() => void refetch()} />
        ) : (
          <UITable
            data={moderators}
            getRowId={(moderator) => moderator.userId}
            loading={isPending || isFetchingNextPage}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
            }}
            emptyState={
              <UIEmpty>
                <p>{t('moderation.noModerators')}</p>
              </UIEmpty>
            }
            className="max-h-none min-h-0 flex-1 rounded-card"
            columns={[
              {
                key: 'name',
                header: t('moderation.moderatorColumn'),
                cell: (moderator) => (
                  <span className="block truncate">
                    {authorName(moderator) || t('apiState.student')}
                  </span>
                ),
              },
              {
                key: 'grantedAt',
                header: t('moderation.grantedColumn'),
                width: '140px',
                cell: (moderator) => (
                  <span className="text-detail text-secondary">
                    {formatDate.format(new Date(moderator.grantedAt))}
                  </span>
                ),
              },
              {
                key: 'revoke',
                header: '',
                width: '64px',
                align: 'right',
                cell: (moderator) => (
                  <ConfirmActionButton
                    label={t('moderation.revoke')}
                    description={t('moderation.revokeDescription')}
                    success={t('moderation.revoked')}
                    onConfirm={() => revoke(moderator.userId)}
                    subject={authorName(moderator) || t('apiState.student')}
                    icon={UserMinus}
                    danger
                  />
                ),
              },
            ]}
          />
        )}
      </section>
      <section className="flex min-h-0 flex-col gap-4">
        <h2 className="shrink-0 text-section font-semibold">{t('moderation.addModerator')}</h2>
        <ModeratorSearch />
      </section>
    </div>
  );
}
