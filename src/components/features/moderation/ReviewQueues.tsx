import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaqPending } from '@/components/features/faq';
import { UISubTabs } from '@/ui/components';
import { ImageQueue } from './ImageQueue';
import { ReportQueue } from './ReportQueue';

type Queue = 'reports' | 'images' | 'faq';

/** What waits for a moderator: reports, unchecked images and proposed FAQ entries, as tabs. */
export function ReviewQueues() {
  const { t } = useTranslation();
  const [queue, setQueue] = useState<Queue>('reports');
  const tabs: { id: Queue; label: string }[] = [
    { id: 'reports', label: t('moderation.reports') },
    { id: 'images', label: t('moderation.images') },
    { id: 'faq', label: t('faq.title') },
  ];
  return (
    <>
      <UISubTabs
        tabs={tabs}
        value={queue}
        onChange={setQueue}
        label={t('moderation.title')}
        idPrefix="review"
        className="mb-4 scrollbar-hidden shrink-0 gap-4 overflow-x-auto [&>button]:whitespace-nowrap"
      />
      <div
        id="review-tab-panel"
        role="tabpanel"
        aria-labelledby={`review-tab-${queue}`}
        className="flex min-h-0 flex-1 flex-col"
      >
        {queue === 'reports' ? (
          <ReportQueue />
        ) : queue === 'images' ? (
          <ImageQueue />
        ) : (
          <FaqPending />
        )}
      </div>
    </>
  );
}
