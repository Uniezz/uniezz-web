import { useState } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { Check, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { VirtuosoGrid } from 'react-virtuoso';
import { useMarkImageReviewed, useRemoveImage, useUnreviewedImages } from '@/hooks';
import {
  UIButton,
  UIEmpty,
  UIQueryError,
  UISkeleton,
  UITooltip,
  UIImagePreview,
  type UIImagePreviewState,
} from '@/ui/components';
import { gridComponents } from '@/ui/virtuoso';
import { moderationErrorMessage, toast, dateFormatter } from '@/utils';
import { ConfirmActionButton } from './ConfirmActionButton';

const gridClass = 'grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4';

/** Uploaded avatars, banners, feed and group photos no moderator has checked yet, oldest first, blurred until hovered. */
export function ImageQueue() {
  const { t, i18n } = useTranslation();
  const [preview, setPreview] = useState<UIImagePreviewState | null>(null);
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useUnreviewedImages();
  const {
    mutateAsync: markReviewed,
    isPending: isMarking,
    variables: markingId,
  } = useMarkImageReviewed();
  const { mutateAsync: removeImage } = useRemoveImage();
  const href = useLocation({ select: (location) => location.href });
  const images = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  // The backend types kind as a string, so a kind added later shows as its raw name.
  const kindLabels: Record<string, string> = {
    avatar: t('moderation.imageAvatar'),
    banner: t('moderation.imageBanner'),
    feed: t('moderation.imageFeed'),
    group_avatar: t('moderation.imageGroupAvatar'),
  };

  async function markChecked(id: string) {
    try {
      await markReviewed(id);
      toast.success(t('moderation.imageChecked'));
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('moderation.markImageChecked'), t));
    }
  }

  if (isPending) {
    return (
      <div role="status" aria-label={t('apiState.loading')} className={gridClass}>
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <UISkeleton key={index} className="aspect-square w-full" />
        ))}
      </div>
    );
  }
  if (isError && images.length === 0) return <UIQueryError retry={() => void refetch()} />;
  if (images.length === 0) {
    return (
      <UIEmpty>
        <p>{t('moderation.noImages')}</p>
      </UIEmpty>
    );
  }

  return (
    <>
      <VirtuosoGrid
        data={images}
        computeItemKey={(_, image) => image.id}
        endReached={() => {
          if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
        }}
        components={gridComponents}
        listClassName={gridClass}
        aria-label={t('moderation.images')}
        className="min-h-0 flex-1"
        itemContent={(_, image) => (
          <div className="space-y-2">
            {/* Blurred until hovered or focused, so a moderator isn't shown every upload at full strength. */}
            <button
              type="button"
              onClick={() =>
                setPreview({
                  images: [{ url: image.url, name: t('moderation.openImage') }],
                  index: 0,
                })
              }
              className="group block w-full cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={t('moderation.openImage')}
              data-ph-capture-attribute-label="Open image"
            >
              <img
                src={image.url}
                alt=""
                className="aspect-square w-full bg-white-5 object-cover blur-xl transition-[filter] duration-150 group-hover:blur-none group-focus-visible:blur-none"
              />
            </button>
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-label font-medium">
                  {kindLabels[image.kind] ?? image.kind} ·{' '}
                  {formatDate.format(new Date(image.createdAt))}
                </p>
                <Link
                  to="/connections/students/$profileId"
                  params={{ profileId: image.ownerId }}
                  search={{ studentSearch: undefined, from: href }}
                  className="text-detail text-secondary hover:text-white hover:underline"
                  data-ph-capture-attribute-label="Open image owner profile"
                >
                  {t('moderation.openOwner')}
                </Link>
              </div>
              <UITooltip content={t('moderation.markImageChecked')}>
                <UIButton
                  size="icon"
                  bg="plain"
                  aria-label={t('moderation.markImageChecked')}
                  disabled={isMarking && markingId === image.id}
                  onClick={() => void markChecked(image.id)}
                >
                  <Check className="size-5" aria-hidden="true" />
                </UIButton>
              </UITooltip>
              <ConfirmActionButton
                label={t('moderation.removeImage')}
                description={t('moderation.removeImageDescription')}
                success={t('moderation.imageRemoved')}
                onConfirm={() => removeImage(image.id)}
                subject={
                  <img
                    src={image.url}
                    alt=""
                    className="size-24 rounded-xl bg-white-5 object-cover"
                  />
                }
                icon={Trash2}
                danger
              />
            </div>
          </div>
        )}
      />
      <UIImagePreview
        preview={preview}
        onIndexChange={(index) => setPreview((current) => current && { ...current, index })}
        onClose={() => setPreview(null)}
      />
    </>
  );
}
