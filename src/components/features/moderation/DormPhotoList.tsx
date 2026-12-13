import { useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { VirtuosoGrid } from 'react-virtuoso';
import type { DormPhotoListProps } from '@/@types';
import {
  useDeleteDormPhoto,
  useDormPhotos,
  useSetDormPhotoCover,
  useUnsetDormPhotoCover,
} from '@/hooks';
import {
  UIButton,
  UIEmpty,
  UIImagePreview,
  UIQueryError,
  UISkeleton,
  UITooltip,
  type UIImagePreviewState,
} from '@/ui/components';
import { gridComponents } from '@/ui/virtuoso';
import { cn } from '@/ui/cn';
import { moderationErrorMessage, toast } from '@/utils';

const gridClass = 'grid grid-cols-2 gap-3';

/** A dorm's approved photos: the chosen cover first, then newest first. Deleting needs no confirmation. */
export function DormPhotoList({ dormId }: DormPhotoListProps) {
  const { t } = useTranslation();
  const [preview, setPreview] = useState<UIImagePreviewState | null>(null);
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useDormPhotos(dormId);
  const {
    mutateAsync: deletePhoto,
    isPending: isDeleting,
    variables: deletingId,
  } = useDeleteDormPhoto();
  const { mutateAsync: setCover, isPending: isSetting } = useSetDormPhotoCover();
  const { mutateAsync: unsetCover, isPending: isUnsetting } = useUnsetDormPhotoCover();
  const photos = data?.pages.flatMap((page) => page.items ?? []) ?? [];

  async function remove(id: string) {
    try {
      await deletePhoto(id);
      toast.success(t('moderation.dormPhotoDeleted'));
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('moderation.deleteDormPhoto'), t));
    }
  }

  async function toggleCover(id: string, isCover: boolean) {
    const action = t(isCover ? 'moderation.unsetDormCover' : 'moderation.setDormCover');
    try {
      await (isCover ? unsetCover(id) : setCover(id));
      toast.success(t(isCover ? 'moderation.dormCoverUnset' : 'moderation.dormCoverSet'));
    } catch (error) {
      toast.error(moderationErrorMessage(error, action, t));
    }
  }

  if (isPending) {
    return (
      <div role="status" aria-label={t('apiState.loading')} className={gridClass}>
        {[0, 1, 2, 3].map((index) => (
          <UISkeleton key={index} className="aspect-square w-full" />
        ))}
      </div>
    );
  }
  if (isError && photos.length === 0) return <UIQueryError retry={() => void refetch()} />;
  if (photos.length === 0) {
    return (
      <UIEmpty>
        <p>{t('moderation.noDormApprovedPhotos')}</p>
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
        aria-label={t('moderation.dormApprovedPhotos')}
        className="min-h-0 flex-1"
        itemContent={(index, photo) => (
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setPreview({
                  images: photos.map(({ url }) => ({ url, name: t('moderation.openImage') })),
                  index,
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
            {/* Filled while a moderator's choice; without one the newest photo is the cover. */}
            <UITooltip
              content={t(photo.isCover ? 'moderation.unsetDormCover' : 'moderation.setDormCover')}
            >
              <UIButton
                size="icon"
                bg="secondary"
                aria-label={t(
                  photo.isCover ? 'moderation.unsetDormCover' : 'moderation.setDormCover',
                )}
                aria-pressed={photo.isCover}
                className="absolute top-2 left-2 bg-surface"
                disabled={isSetting || isUnsetting}
                onClick={() => void toggleCover(photo.id, photo.isCover)}
              >
                <Star
                  className={cn('size-4', photo.isCover && 'fill-amber text-amber')}
                  aria-hidden="true"
                />
              </UIButton>
            </UITooltip>
            <UITooltip content={t('moderation.deleteDormPhoto')}>
              <UIButton
                size="icon"
                bg="secondary"
                aria-label={t('moderation.deleteDormPhoto')}
                className="absolute top-2 right-2 bg-surface text-destructive enabled:hover:text-destructive/80"
                disabled={isDeleting && deletingId === photo.id}
                onClick={() => void remove(photo.id)}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </UIButton>
            </UITooltip>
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
