import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { DayBarsProps } from '@/@types';
import { cn } from '@/ui/cn';
import { dateFormatter, statsDate } from '@/utils';

/** One bar per day; the day under the pointer, or else the selected one, is named above the bars. */
export function DayBars({ label, days, selected, onSelect }: DayBarsProps) {
  const { i18n } = useTranslation();
  const [hovered, setHovered] = useState<string | null>(null);
  const formatDate = dateFormatter(i18n.resolvedLanguage, { day: 'numeric', month: 'short' });
  const max = Math.max(1, ...days.map(({ value }) => value));
  const shown = days.find(({ date }) => date === (hovered ?? selected)) ?? days.at(-1);

  return (
    <div>
      <p aria-hidden className="mb-3 text-detail text-secondary">
        {shown && (
          <>
            {formatDate.format(statsDate(shown.date))}:{' '}
            <span className="font-medium text-white">{shown.value}</span>
          </>
        )}
      </p>
      <ul
        aria-label={label}
        className="flex h-44 border-b border-border"
        onPointerLeave={() => setHovered(null)}
      >
        {days.map(({ date, value }) => {
          const name = `${formatDate.format(statsDate(date))}: ${value}`;
          const bar = (
            <span
              className={cn(
                'block w-full rounded-t bg-blue transition-opacity',
                date !== shown?.date && 'opacity-60',
              )}
              style={{ height: `${(value / max) * 100}%` }}
            />
          );
          return (
            <li
              key={date}
              className="h-full min-w-0 flex-1"
              onPointerEnter={() => setHovered(date)}
            >
              {onSelect ? (
                <button
                  type="button"
                  aria-label={name}
                  aria-pressed={date === selected}
                  data-ph-capture-attribute-label="Show who was active that day"
                  className="flex size-full cursor-pointer items-end px-px focus-visible:outline-2 focus-visible:outline-ring"
                  onClick={() => onSelect(date)}
                >
                  {bar}
                </button>
              ) : (
                <span role="img" aria-label={name} className="flex size-full items-end px-px">
                  {bar}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p aria-hidden className="mt-2 flex justify-between text-detail text-secondary">
        {[days[0], days.at(-1)].map(
          (day, index) => day && <span key={index}>{formatDate.format(statsDate(day.date))}</span>,
        )}
      </p>
    </div>
  );
}
