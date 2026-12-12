import { useTranslation } from 'react-i18next';
import type { DormPhotosDialogProps } from '@/@types';
import { UIDialog } from '@/ui/components';
import { DormPhotoList } from './DormPhotoList';

/** A dorm's approved photos, which a moderator can open or delete. */
export function DormPhotosDialog({ dorm, onClose }: DormPhotosDialogProps) {
  const { t } = useTranslation();
  return (
    <UIDialog
      placement="right"
      open={dorm !== null}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={t('moderation.dormApprovedPhotos')}
      description={dorm?.name}
    >
      {dorm && <DormPhotoList dormId={dorm.id} />}
    </UIDialog>
  );
}
