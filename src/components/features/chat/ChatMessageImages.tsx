import { useTranslation } from 'react-i18next';

import { cn } from '@/ui/cn';
import { imageCellLayout, imageFrameLayouts } from './variants';

// Telegram-style collage: the images fill the whole frame, with no empty space.

export function ChatMessageImages({
  images,
  onOpen,
  onError,
  className,
}: {
  images: { mediaId: string; url: string }[];
  onOpen: (index: number) => void;
  /** an expired URL fails to load; the message is fetched again for a fresh one */
  onError: () => void;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        'mb-1 grid w-72 max-w-full gap-0.5 overflow-hidden rounded-xl',
        className,
        imageFrameLayouts[Math.min(images.length, 5)],
      )}
    >
      {images.map((image, index) => (
        <button
          key={image.mediaId}
          type="button"
          aria-label={t('app.openImage')}
          data-ph-capture-attribute-label="Open chat image preview"
          className={cn(
            'relative min-h-0 min-w-0 cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-blue',
            imageCellLayout(images.length, index),
          )}
          onClick={() => onOpen(index)}
        >
          <img
            src={image.url}
            alt={t('app.attachedImage')}
            onError={onError}
            className="absolute inset-0 size-full object-cover"
          />
        </button>
      ))}
    </div>
  );
}
