import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useStoreRatings } from '@/hooks';
import { UIPanel, UIQueryError, UISkeleton } from '@/ui/components';

/** The app's public rating in each store, as people in Poland see it. */
export function StoreRatings() {
  const { t, i18n } = useTranslation();
  const { data: ratings = [], isPending, isError, refetch } = useStoreRatings();
  const formatAverage = new Intl.NumberFormat(i18n.resolvedLanguage, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <UIPanel className="space-y-3">
      <h2 className="text-section font-medium">{t('stats.ratings')}</h2>
      {isPending ? (
        <UISkeleton className="h-12 w-full" />
      ) : isError && ratings.length === 0 ? (
        <UIQueryError retry={() => void refetch()} />
      ) : (
        <ul className="flex flex-wrap gap-x-12 gap-y-4">
          {(['app_store', 'google_play'] as const).map((store) => {
            const rating = ratings.find((item) => item.store === store);
            return (
              <li key={store}>
                <p className="text-detail text-secondary">
                  {store === 'app_store' ? 'App Store' : 'Google Play'}
                </p>
                {rating && rating.average !== null ? (
                  <p className="flex items-center gap-2 text-card-title font-bold">
                    {formatAverage.format(rating.average)}
                    <Star aria-hidden className="size-5 fill-amber text-amber" />
                    <span className="text-detail font-normal text-secondary">
                      {t('stats.ratingCount', { total: rating.count })}
                    </span>
                  </p>
                ) : (
                  <p className="text-body text-secondary">
                    {t(rating ? 'stats.noRating' : 'stats.ratingFailed')}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </UIPanel>
  );
}
