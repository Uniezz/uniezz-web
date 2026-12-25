import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StudentCard } from '@/components/features/connections';
import { useActivity } from '@/hooks';
import { UIPanel, UIQueryError, UISkeleton } from '@/ui/components';
import { dateFormatter, statsDate } from '@/utils';
import { DayBars } from './DayBars';

/** Who used uniezz on each of the last 14 days; a click on a day lists them. */
export function ActivityChart() {
  const { t, i18n } = useTranslation();
  const { data, isPending, isError, refetch } = useActivity();
  const [picked, setPicked] = useState<string>();
  const formatDate = dateFormatter(i18n.resolvedLanguage, { day: 'numeric', month: 'long' });
  const days = data?.items ?? [];
  const day = days.find(({ date }) => date === picked) ?? days.at(-1);
  const active = new Set(day?.studentIds);

  return (
    <UIPanel className="space-y-3">
      <h2 className="text-section font-medium">{t('stats.activity')}</h2>
      <p className="text-detail text-secondary">{t('stats.activityHint')}</p>
      {isPending ? (
        <UISkeleton className="h-44 w-full" />
      ) : isError && !data ? (
        <UIQueryError retry={() => void refetch()} />
      ) : (
        <>
          <DayBars
            label={t('stats.activity')}
            days={days.map(({ date, studentIds }) => ({ date, value: studentIds?.length ?? 0 }))}
            selected={day?.date}
            onSelect={setPicked}
          />
          {day && (
            <section aria-label={formatDate.format(statsDate(day.date))}>
              <h3 className="py-2 text-body font-medium">
                {formatDate.format(statsDate(day.date))} · {active.size}
              </h3>
              <ul className="-mx-4 max-h-96 overflow-y-auto">
                {data?.students
                  ?.filter(({ id }) => active.has(id))
                  .map((student) => (
                    <li key={student.id}>
                      <StudentCard student={student} search="" />
                    </li>
                  ))}
              </ul>
            </section>
          )}
        </>
      )}
    </UIPanel>
  );
}
