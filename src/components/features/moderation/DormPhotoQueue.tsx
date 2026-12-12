import { useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { VirtuosoGrid } from 'react-virtuoso';
import { useApproveDormPhoto, useDeleteDormPhoto, usePendingDormPhotos } from '@/hooks';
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
import { dateFormatter, moderationErrorMessage, toast } from '@/utils';

const gridClass = 'grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4';

/** Dorm photos students proposed or the Google Maps import found, waiting to be approved. */
export function DormPhotoQueue() {
  const { t, i18n } = useTranslation();
  const [preview, setPreview] = useState<UIImagePreviewState | null>(null);
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    usePendingDormPhotos();
  const {
    mutateAsync: approve,
    isPending: isApproving,
    variables: approvingId,
  } = useApproveDormPhoto();
  const {
    mutateAsync: deletePhoto,
    isPending: isDeleting,
    variables: deletingId,
  } = useDeleteDormPhoto();
  const photos = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const sourceLabels = {
    staff: t('moderation.dormPhotoStaff'),
    student: t('moderation.dormPhotoStudent'),
    google: t('moderation.dormPhotoGoogle'),
  };

  // No confirmation: moderators clear many photos in a row.
  async function rejectPhoto(id: string) {
    try {
      await deletePhoto(id);
      toast.success(t('moderation.dormPhotoRejected'));
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('moderation.rejectDormPhoto'), t));
    }
  }

  async function approvePhoto(id: string) {
    try {
      await approve(id);
      toast.success(t('moderation.dormPhotoApproved'));
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('moderation.approveDormPhoto'), t));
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
  if (isError && photos.length === 0) return <UIQueryError retry={() => void refetch()} />;
  if (photos.length === 0) {
    return (
      <UIEmpty>
        <p>{t('moderation.noDormPhotos')}</p>
      </UIEmpty>
    );
  }

  return (
    <>
      <VirtuosoGrid
        data={photos}
        computeItemKey={(_, photo) => photo.id}
        endReached={() => {
          if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
        }}
        components={gridComponents}
        listClassName={gridClass}
        aria-label={t('moderation.dormPhotos')}
        className="min-h-0 flex-1"
        itemContent={(_, photo) => (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() =>
                setPreview({
                  images: [{ url: photo.url, name: t('moderation.openImage') }],
                  index: 0,
                })
              }
              className="block w-full cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={t('moderation.openImage')}
              data-ph-capture-attribute-label="Open dorm photo"
            >
              <img
                src={photo.url}
                alt=""
                className="aspect-square w-full bg-white-5 object-cover"
              />
            </button>
            <div className="flex items-start gap-2">
              <p className="min-w-0 flex-1 truncate text-label font-medium">
                {sourceLabels[photo.source]} · {formatDate.format(new Date(photo.createdAt))}
              </p>
              <UITooltip content={t('moderation.approveDormPhoto')}>
                <UIButton
                  size="icon"
                  bg="plain"
                  aria-label={t('moderation.approveDormPhoto')}
                  disabled={isApproving && approvingId === photo.id}
                  onClick={() => void approvePhoto(photo.id)}
                >
                  <Check className="size-5" aria-hidden="true" />
                </UIButton>
              </UITooltip>
              <UITooltip content={t('moderation.rejectDormPhoto')}>
                <UIButton
                  size="icon"
                  bg="plain"
                  aria-label={t('moderation.rejectDormPhoto')}
                  className="text-destructive enabled:hover:text-destructive/80"
                  disabled={isDeleting && deletingId === photo.id}
                  onClick={() => void rejectPhoto(photo.id)}
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </UIButton>
              </UITooltip>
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
