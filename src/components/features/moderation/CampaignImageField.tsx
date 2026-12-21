import { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { CampaignImageFieldProps } from '@/@types';
import { useUploadImage } from '@/hooks';
import { cn } from '@/ui/cn';
import { UIButton, UIField } from '@/ui/components';
import { moderationErrorMessage, toast } from '@/utils';

/** One optional picture, uploaded as soon as it is picked. */
export function CampaignImageField({ mediaId, savedUrl, onChange }: CampaignImageFieldProps) {
  const { t } = useTranslation();
  const { mutateAsync: upload, isPending } = useUploadImage('campaign');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const src = savedUrl ?? previewUrl;
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  async function pick(file: File | undefined) {
    if (!file) return;
    try {
      const uploaded = await upload(file);
      setPreviewUrl(URL.createObjectURL(file));
      onChange(uploaded.mediaId);
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('campaigns.addImage'), t));
    }
  }

  return (
    <UIField labelAs="div" label={t('campaigns.image')}>
      {mediaId && src && (
        <img src={src} alt="" className="max-h-48 w-full rounded-xl object-contain" />
      )}
      <div className="flex gap-2">
        <label
          data-ph-capture-attribute-label="Add campaign picture"
          className={cn(
            'flex items-center gap-2 rounded-full border border-border px-4 py-2 text-label has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring',
            isPending ? 'cursor-not-allowed opacity-40' : 'cursor-pointer hover:bg-white-5',
          )}
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          {t(mediaId ? 'campaigns.changeImage' : 'campaigns.addImage')}
          <input
            type="file"
            disabled={isPending}
            className="sr-only"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => {
              void pick(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
        {mediaId && (
          <UIButton size="sm" bg="secondary" disabled={isPending} onClick={() => onChange(null)}>
            {t('campaigns.removeImage')}
          </UIButton>
        )}
      </div>
    </UIField>
  );
}
