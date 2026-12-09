import { ImagePlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AddDormPhotoButtonProps } from '@/@types';
import { useAddDormPhoto, useUploadImage } from '@/hooks';
import { cn } from '@/ui/cn';
import { UITooltip } from '@/ui/components';
import { moderationErrorMessage, toast } from '@/utils';

/** Uploads a photo to a dorm; a moderator's photo is approved at once. */
export function AddDormPhotoButton({ dormId }: AddDormPhotoButtonProps) {
  const { t } = useTranslation();
  const { mutateAsync: upload, isPending: isUploading } = useUploadImage('dorm');
  const { mutateAsync: addPhoto, isPending: isAdding } = useAddDormPhoto();
  const busy = isUploading || isAdding;

  async function add(file: File | undefined) {
    if (!file) return;
    try {
      const { mediaId } = await upload(file);
      await addPhoto({ dormId, mediaId });
      toast.success(t('moderation.dormPhotoAdded'));
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('moderation.addDormPhoto'), t));
    }
  }

  return (
    <UITooltip content={t('moderation.addDormPhoto')}>
      <label
        data-ph-capture-attribute-label="Add dorm photo"
        className={cn(
          'flex size-9 items-center justify-center rounded-full text-secondary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring',
          busy
            ? 'cursor-not-allowed opacity-40'
            : 'cursor-pointer hover:bg-white-5 hover:text-white',
        )}
      >
        <ImagePlus className="size-5" aria-hidden="true" />
        <span className="sr-only">{t('moderation.addDormPhoto')}</span>
        <input
          type="file"
          disabled={busy}
          className="sr-only"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => {
            void add(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </label>
    </UITooltip>
  );
}
