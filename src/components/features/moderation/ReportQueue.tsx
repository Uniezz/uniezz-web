import { useTranslation } from 'react-i18next';
import { Virtuoso } from 'react-virtuoso';
import { usePendingReports } from '@/hooks';
import { UIEmpty, UIQueryError, UISkeleton } from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import { ReportItem } from './ReportItem';

/** Pending reports, newest first; settling one removes it and its duplicates from the queue. */
export function ReportQueue() {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    usePendingReports();
  const reports = data?.pages.flatMap((page) => page.items ?? []) ?? [];

  if (isPending) {
    return (
      <div role="status" aria-label={t('apiState.loading')} className="space-y-3">
        {[0, 1, 2].map((index) => (
          <UISkeleton key={index} className="h-40 w-full" />
        ))}
      </div>
    );
  }
  if (isError && reports.length === 0) return <UIQueryError retry={() => void refetch()} />;
  if (reports.length === 0) {
    return (
      <UIEmpty>
        <p>{t('moderation.noReports')}</p>
      </UIEmpty>
    );
  }

  return (
    <>
      <p className="mb-3 shrink-0 text-detail text-secondary">{t('moderation.shortcutsHint')}</p>
      <Virtuoso
        data={reports}
        computeItemKey={(_, report) => report.id}
        endReached={() => {
          if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
        }}
        components={listComponents}
        aria-label={t('moderation.reports')}
        className="min-h-0 flex-1"
        itemContent={(_, report) => (
          <div role="listitem" className="pb-3">
            <ReportItem report={report} />
          </div>
        )}
      />
    </>
  );
}
