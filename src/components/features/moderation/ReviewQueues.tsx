import { getRouteApi } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { ReviewQueue, StaffPermission } from '@/@types';
import { FaqPending } from '@/components/features/faq';
import { DormPhotoQueue } from './DormPhotoQueue';
import { ImageQueue } from './ImageQueue';
import { ReportQueue } from './ReportQueue';
import { VerificationQueue } from './VerificationQueue';
import { useMyProfile } from '@/hooks';
import { UITabs, UITabsList, UITabsTrigger } from '@/ui/components';
import { can } from '@/utils';

const route = getRouteApi('/_app/moderation/');

/** What waits for a moderator: reports, student ID photos, unchecked images, proposed dorm photos and FAQ entries, as tabs. */
export function ReviewQueues() {
  const { t } = useTranslation();
  const { data: me } = useMyProfile();
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const tabs = (
    [
      { id: 'reports', label: t('moderation.reports'), permission: 'reports' },
      { id: 'verifications', label: t('moderation.verifications'), permission: 'verifications' },
      { id: 'images', label: t('moderation.images'), permission: 'images' },
      { id: 'dormPhotos', label: t('moderation.dormPhotos'), permission: 'housing' },
      { id: 'faq', label: t('faq.title'), permission: 'faq' },
    ] satisfies { id: ReviewQueue; label: string; permission: StaffPermission }[]
  ).filter(({ permission }) => can(me, permission));
  // A queue the role lacks, or none in the URL, opens the first one it has.
  const queue = tabs.find(({ id }) => id === (search.queue ?? 'reports'))?.id ?? tabs[0]?.id;
  const setQueue = (next: ReviewQueue) =>
    void navigate({ search: { queue: next === 'reports' ? undefined : next }, replace: true });
  return (
    <>
      <UITabs value={queue} onValueChange={setQueue} variant="underline">
        <UITabsList
          aria-label={t('moderation.title')}
          className="mb-4 scrollbar-hidden shrink-0 gap-4 overflow-x-auto"
        >
          {tabs.map((tab) => (
            <UITabsTrigger
              key={tab.id}
              value={tab.id}
              id={`review-tab-${tab.id}`}
              aria-controls="review-tab-panel"
              data-ph-capture-attribute-label={`View review ${tab.id}`}
            >
              {tab.label}
            </UITabsTrigger>
          ))}
        </UITabsList>
      </UITabs>
      <div
        id="review-tab-panel"
        role="tabpanel"
        aria-labelledby={`review-tab-${queue}`}
        className="flex min-h-0 flex-1 flex-col"
      >
        {queue === 'reports' ? (
          <ReportQueue />
        ) : queue === 'verifications' ? (
          <VerificationQueue />
        ) : queue === 'images' ? (
          <ImageQueue />
        ) : queue === 'dormPhotos' ? (
          <DormPhotoQueue />
        ) : queue === 'faq' ? (
          <FaqPending />
        ) : null}
      </div>
    </>
  );
}
