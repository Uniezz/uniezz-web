import { useTranslation } from 'react-i18next';
import type { DormGoogleReviewsDialogProps } from '@/@types';
import { UIDialog } from '@/ui/components';
import { DormGoogleReviewList } from './DormGoogleReviewList';

/** The Google Maps reviews imported for a dorm; a deleted one stays hidden after later imports. */
export function DormGoogleReviewsDialog({ dorm, onClose }: DormGoogleReviewsDialogProps) {
  const { t } = useTranslation();
  return (
    <UIDialog
      placement="right"
      open={dorm !== null}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={t('moderation.dormGoogleReviews')}
      description={dorm?.name}
    >
      {dorm && <DormGoogleReviewList dormId={dorm.id} />}
    </UIDialog>
  );
}
