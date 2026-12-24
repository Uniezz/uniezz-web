import { useTranslation } from 'react-i18next';
import { useModerationActions } from '@/hooks';
import { UIEmpty, UIQueryError, UITable } from '@/ui/components';
import { moderationActionLabel, moderationGroundLabel, dateFormatter } from '@/utils';
import { ModerationStudent } from './ModerationStudent';

// Log actions whose target is a student; the others target a report or a piece of content.
const studentActions = new Set([
  'grant_moderator',
  'revoke_moderator',
  'ban',
  'unban',
  'reset_username',
]);

/** What moderators and admins did, newest first; the backend keeps a year. */
export function ModerationLog() {
  const { t, i18n } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useModerationActions();
  const actions = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  if (isError && actions.length === 0) return <UIQueryError retry={() => void refetch()} />;

  return (
    <UITable
      data={actions}
      getRowId={(action) => action.id}
      loading={isPending || isFetchingNextPage}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
      }}
      emptyState={
        <UIEmpty>
          <p>{t('moderation.noActions')}</p>
        </UIEmpty>
      }
      className="min-h-0 flex-1 rounded-card"
      columns={[
        {
          key: 'type',
          header: t('moderation.logAction'),
          cell: (action) => t(moderationActionLabel(action.type)),
        },
        {
          key: 'reason',
          header: t('moderation.logReason'),
          cell: (action) => {
            const ground = moderationGroundLabel(action.reason);
            const reason = [ground && t(ground), action.note].filter(Boolean).join(' · ');
            return (
              <span title={reason} className="block truncate text-secondary">
                {reason}
              </span>
            );
          },
        },
        {
          key: 'actorId',
          header: t('moderation.logActor'),
          width: '18%',
          cell: (action) =>
            action.actorId ? (
              <ModerationStudent userId={action.actorId} />
            ) : (
              <span className="text-secondary">—</span>
            ),
        },
        {
          key: 'targetId',
          header: t('moderation.logTarget'),
          width: '18%',
          cell: (action) =>
            studentActions.has(action.type) ? (
              <ModerationStudent userId={action.targetId} />
            ) : (
              <span
                title={action.targetId}
                className="block truncate font-mono text-detail text-secondary"
              >
                {action.targetId}
              </span>
            ),
        },
        {
          key: 'createdAt',
          header: t('moderation.logDate'),
          width: '180px',
          align: 'right',
          cell: (action) => (
            <span className="text-detail text-secondary">
              {formatDate.format(new Date(action.createdAt))}
            </span>
          ),
        },
      ]}
    />
  );
}
