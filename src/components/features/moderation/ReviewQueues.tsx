import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UISegmented } from '@/ui/components';
import { ImageQueue } from './ImageQueue';
import { ReportQueue } from './ReportQueue';

/** What waits for a moderator: reports and unchecked images, one page with a switch between them. */
export function ReviewQueues() {
  const { t } = useTranslation();
  const [queue, setQueue] = useState<'reports' | 'images'>('reports');
  const labels = { reports: t('moderation.reports'), images: t('moderation.images') };
  return (
    <>
      <UISegmented
        options={[labels.reports, labels.images]}
        value={labels[queue]}
        onChange={(label) => setQueue(label === labels.images ? 'images' : 'reports')}
        label={t('moderation.title')}
      />
      <div className="mt-4 flex min-h-0 flex-1 flex-col">
        {queue === 'images' ? <ImageQueue /> : <ReportQueue />}
      </div>
    </>
  );
}
