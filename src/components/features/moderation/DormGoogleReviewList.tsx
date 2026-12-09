import { Star, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Virtuoso } from 'react-virtuoso';
import type { DormGoogleReviewListProps } from '@/@types';
import { useDeleteGoogleReview, useDormGoogleReviews } from '@/hooks';
import { UIEmpty, UIQueryError, UISkeleton } from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import { dateFormatter } from '@/utils';
import { ConfirmActionButton } from './ConfirmActionButton';

/** A dorm's imported Google Maps reviews, newest first, each with a delete action. */
export function DormGoogleReviewList({ dormId }: DormGoogleReviewListProps) {
  const { t, i18n } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useDormGoogleReviews(dormId);
  const { mutateAsync: deleteReview } = useDeleteGoogleReview();
  const reviews = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const formatDate = dateFormatter(i18n.resolvedLanguage, { dateStyle: 'medium' });

  if (isPending) {
    return (
      <div role="status" aria-label={t('apiState.loading')} className="space-y-2">
        {[0, 1, 2].map((index) => (
          <UISkeleton key={index} className="h-20 w-full" />
        ))}
      </div>
    );
  }
  if (isError && reviews.length === 0) return <UIQueryError retry={() => void refetch()} />;
  if (reviews.length === 0) {
    return (
      <UIEmpty>
        <p>{t('moderation.noDormGoogleReviews')}</p>
      </UIEmpty>
    );
  }

  return (
    <Virtuoso
      data={reviews}
      computeItemKey={(_, review) => review.id}
      endReached={() => {
        if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
      }}
      components={listComponents}
      aria-label={t('moderation.dormGoogleReviews')}
      className="min-h-0 flex-1"
      itemContent={(_, review) => (
        <div role="listitem" className="flex items-start gap-3 border-b border-border px-1 py-3">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="flex items-center gap-1 text-detail text-secondary">
              <Star className="size-3.5" aria-hidden="true" />
              {review.rating} · {formatDate.format(new Date(review.publishedAt))}
            </p>
            <p className="text-body whitespace-pre-line">{review.content}</p>
          </div>
          <ConfirmActionButton
            label={t('moderation.deleteGoogleReview')}
            description={t('moderation.deleteGoogleReviewDescription')}
            success={t('moderation.googleReviewDeleted')}
            onConfirm={() => deleteReview(review.id)}
            icon={Trash2}
            danger
          />
        </div>
      )}
    />
  );
}
