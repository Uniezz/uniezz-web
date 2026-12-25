import { useTranslation } from 'react-i18next';
import { useGrowth } from '@/hooks';
import { UIPanel, UIQueryError, UISkeleton } from '@/ui/components';
import { STATS_DAYS } from '@/utils';
import { ActivityChart } from './ActivityChart';
import { DayBars } from './DayBars';
import { GrowthCalendar } from './GrowthCalendar';
import { GrowthTotal } from './GrowthTotal';
import { StoreRatings } from './StoreRatings';

/** How uniezz is doing: ratings, students who joined and who comes back. */
export function StatsAdmin() {
  const { t } = useTranslation();
  const { data: days = [], isPending, isError, refetch } = useGrowth();
  const recent = days.slice(-STATS_DAYS);

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pb-6">
      <StoreRatings />
      {isPending ? (
        <div role="status" aria-label={t('apiState.loading')}>
          <UISkeleton className="h-80 w-full" />
        </div>
      ) : isError && days.length === 0 ? (
        <UIQueryError retry={() => void refetch()} />
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <GrowthTotal days={days} />
          <UIPanel className="space-y-3">
            <h2 className="text-section font-medium">{t('stats.new')}</h2>
            <p className="text-page-title font-bold">+{days.at(-1)?.joined ?? 0}</p>
            <DayBars
              label={t('stats.new')}
              days={recent.map(({ date, joined }) => ({ date, value: joined }))}
            />
          </UIPanel>
          <GrowthCalendar days={recent} />
          <ActivityChart />
        </div>
      )}
    </div>
  );
}
