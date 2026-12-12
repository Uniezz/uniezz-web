import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Images, MessageSquareText, Plus, RefreshCw } from 'lucide-react';
import { Virtuoso } from 'react-virtuoso';
import type { Dorm } from '@/@types';
import { useDorms, useImportDormFromGoogle } from '@/hooks';
import { UIButton, UIEmpty, UIQueryError, UISkeleton, UITooltip } from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import { AddDormPhotoButton } from './AddDormPhotoButton';
import { ConfirmActionButton } from './ConfirmActionButton';
import { DormFormDialog } from './DormFormDialog';
import { DormGoogleReviewsDialog } from './DormGoogleReviewsDialog';
import { DormPhotosDialog } from './DormPhotosDialog';

/** The dorm catalogue, with add, edit, photos, Google Maps import and its reviews. */
export function DormAdmin() {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useDorms();
  const { mutateAsync: importFromGoogle } = useImportDormFromGoogle();
  // `null`: the dialog adds a new dorm.
  const [editing, setEditing] = useState<Dorm | null | undefined>(undefined);
  const [reviewsOf, setReviewsOf] = useState<Dorm | null>(null);
  const [photosOf, setPhotosOf] = useState<Dorm | null>(null);
  const dorms = data?.pages.flatMap((page) => page.items ?? []) ?? [];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex justify-end">
        <UIButton size="sm" leftIcon={Plus} onClick={() => setEditing(null)}>
          {t('moderation.newDorm')}
        </UIButton>
      </div>
      {isPending ? (
        <div role="status" aria-label={t('apiState.loading')} className="space-y-2">
          {[0, 1, 2].map((index) => (
            <UISkeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : isError && dorms.length === 0 ? (
        <UIQueryError retry={() => void refetch()} />
      ) : dorms.length === 0 ? (
        <UIEmpty>
          <p>{t('moderation.noDorms')}</p>
        </UIEmpty>
      ) : (
        <Virtuoso
          data={dorms}
          computeItemKey={(_, dorm) => dorm.id}
          endReached={() => {
            if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
          }}
          components={listComponents}
          aria-label={t('moderation.dorms')}
          className="min-h-0 flex-1"
          itemContent={(_, dorm) => (
            <div
              role="listitem"
              className="flex items-center gap-4 border-b border-border px-1 py-3"
            >
              {dorm.coverUrl ? (
                <img
                  src={dorm.coverUrl}
                  alt=""
                  className="size-12 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white-5 text-secondary">
                  <Building2 className="size-5" aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-body font-medium">{dorm.name}</h3>
                <p className="truncate text-detail text-secondary">
                  {[
                    dorm.address,
                    dorm.priceMin !== null &&
                      t('moderation.dormPrices', {
                        min: dorm.priceMin,
                        max: dorm.priceMax ?? dorm.priceMin,
                      }),
                    t('moderation.dormRating', {
                      rating: dorm.ratingAverage.toFixed(1),
                      reviews: dorm.ratingCount,
                    }),
                    dorm.googleRating !== null &&
                      t('moderation.dormGoogleRating', {
                        rating: dorm.googleRating.toFixed(1),
                        reviews: dorm.googleReviewCount ?? 0,
                      }),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <AddDormPhotoButton dormId={dorm.id} />
                <UITooltip content={t('moderation.dormApprovedPhotos')}>
                  <UIButton
                    size="icon"
                    bg="plain"
                    aria-label={t('moderation.dormApprovedPhotos')}
                    onClick={() => setPhotosOf(dorm)}
                  >
                    <Images className="size-5" aria-hidden="true" />
                  </UIButton>
                </UITooltip>
                <UITooltip content={t('moderation.dormGoogleReviews')}>
                  <UIButton
                    size="icon"
                    bg="plain"
                    aria-label={t('moderation.dormGoogleReviews')}
                    onClick={() => setReviewsOf(dorm)}
                  >
                    <MessageSquareText className="size-5" aria-hidden="true" />
                  </UIButton>
                </UITooltip>
                <ConfirmActionButton
                  label={t('moderation.importDorm')}
                  description={t('moderation.importDormDescription')}
                  success={t('moderation.dormImportStarted')}
                  disabled={!dorm.googleMapsUrl}
                  onConfirm={() => importFromGoogle(dorm.id)}
                  icon={RefreshCw}
                />
                <UIButton size="sm" bg="secondary" onClick={() => setEditing(dorm)}>
                  {t('moderation.editDorm')}
                </UIButton>
              </div>
            </div>
          )}
        />
      )}
      <DormFormDialog
        open={editing !== undefined}
        dorm={editing ?? undefined}
        onClose={() => setEditing(undefined)}
      />
      <DormGoogleReviewsDialog dorm={reviewsOf} onClose={() => setReviewsOf(null)} />
      <DormPhotosDialog dorm={photosOf} onClose={() => setPhotosOf(null)} />
    </div>
  );
}
