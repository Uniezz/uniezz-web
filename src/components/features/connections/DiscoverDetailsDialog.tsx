import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { DiscoveryCard } from '@/@types';
import { PhotoViewer } from '@/components/features/profile/PhotoViewer';
import { UIDialog } from '@/ui/components';
import { studyLevelLabels, UNIVERSITY_SHORT_NAMES } from '@/utils';
import { DiscoverCardDetails } from './DiscoverCardDetails';

type DiscoverDetailsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: DiscoveryCard;
};

/** Everything on the discovery card in one place, as the mobile details sheet. */
export function DiscoverDetailsDialog({ open, onOpenChange, card }: DiscoverDetailsDialogProps) {
  const { t } = useTranslation();
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const photos = card.photos ?? [];
  const facts = [
    card.age === null ? null : String(card.age),
    card.level && t(studyLevelLabels[card.level]),
    UNIVERSITY_SHORT_NAMES[card.universityId] ?? card.universityId,
  ].filter(Boolean);

  return (
    <>
      <UIDialog
        open={open}
        onOpenChange={onOpenChange}
        placement="right"
        sheet
        title={card.student.firstName ?? t('apiState.student')}
      >
        <div className="flex flex-col gap-4">
          <p className="text-label font-medium text-white-80">{facts.join(' · ')}</p>
          {photos.length > 0 ? (
            <div className="-mx-1 scrollbar-hidden flex gap-2 overflow-x-auto px-1">
              {photos.map((url, index) => (
                <button
                  key={url}
                  type="button"
                  aria-label={t('app.openImage')}
                  data-ph-capture-attribute-label="Open discovery photo"
                  className="h-40 w-30 shrink-0 overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-blue"
                  onClick={() => setViewerIndex(index)}
                >
                  <img src={url} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
          <DiscoverCardDetails card={card} />
        </div>
      </UIDialog>
      {viewerIndex !== null ? (
        <PhotoViewer urls={photos} index={viewerIndex} onClose={() => setViewerIndex(null)} />
      ) : null}
    </>
  );
}
