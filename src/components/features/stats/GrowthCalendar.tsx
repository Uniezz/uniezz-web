import { useTranslation } from 'react-i18next';
import type { GrowthChartProps } from '@/@types';
import { UIPanel } from '@/ui/components';
import { dateFormatter, mondayOffset, statsDate } from '@/utils';

/** New students per day in rows of weeks: the more came, the brighter the day. */
export function GrowthCalendar({ days }: GrowthChartProps) {
  const { t, i18n } = useTranslation();
  const formatDate = dateFormatter(i18n.resolvedLanguage, { day: 'numeric', month: 'short' });
  const formatWeekday = dateFormatter(i18n.resolvedLanguage, { weekday: 'short' });
  const max = Math.max(1, ...days.map(({ joined }) => joined));

  return (
    <UIPanel className="space-y-3">
      <h2 className="text-section font-medium">{t('stats.calendar')}</h2>
      <div className="grid grid-cols-7 gap-1 text-center text-detail">
        {/* Any Monday to Sunday will do for the names. */}
        {[1, 2, 3, 4, 5, 6, 7].map((day) => (
          <span key={day} aria-hidden className="text-secondary">
            {formatWeekday.format(new Date(2024, 0, day))}
          </span>
        ))}
        {days.map(({ date, joined }, index) => {
          const name = `${formatDate.format(statsDate(date))}: ${joined}`;
          return (
            <span
              key={date}
              role="img"
              aria-label={name}
              title={name}
              className="grid h-9 place-items-center rounded-lg font-medium"
              style={{
                gridColumnStart: index === 0 ? mondayOffset(date) + 1 : undefined,
                backgroundColor: joined
                  ? `color-mix(in srgb, var(--color-blue) ${20 + (joined / max) * 70}%, transparent)`
                  : 'var(--color-white-5)',
              }}
            >
              {joined || ''}
            </span>
          );
        })}
      </div>
    </UIPanel>
  );
}
