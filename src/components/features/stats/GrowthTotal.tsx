import { useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { GrowthChartProps } from '@/@types';
import { UIPanel } from '@/ui/components';
import { dateFormatter, runningTotal, statsDate } from '@/utils';

/** How many students there are, all and verified, from the first one to today. */
export function GrowthTotal({ days }: GrowthChartProps) {
  const { t, i18n } = useTranslation();
  const [hovered, setHovered] = useState<number | null>(null);
  const formatDate = dateFormatter(i18n.resolvedLanguage, { day: 'numeric', month: 'short' });
  const joined = runningTotal(days.map((day) => day.joined));
  const verified = runningTotal(days.map((day) => day.verified));
  const last = days.length - 1;
  const max = Math.max(1, joined[last] ?? 0);
  const shown = hovered ?? last;

  const points = (values: number[]) =>
    values.map(
      (value, index) => `${(index / Math.max(1, last)) * 100},${100 - (value / max) * 100}`,
    );
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.round(((event.clientX - left) / width) * last);
    setHovered(Math.min(last, Math.max(0, index)));
  };

  return (
    <UIPanel className="space-y-3">
      <h2 className="text-section font-medium">{t('stats.total')}</h2>
      <p className="text-page-title font-bold">{joined[last] ?? 0}</p>
      <p className="flex flex-wrap gap-x-4 text-detail text-secondary">
        <span>{days[shown] && formatDate.format(statsDate(days[shown].date))}</span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-sm bg-blue" />
          {t('stats.all')}: <span className="font-medium text-white">{joined[shown] ?? 0}</span>
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-sm bg-sky" />
          {t('stats.verified')}:{' '}
          <span className="font-medium text-white">{verified[shown] ?? 0}</span>
        </span>
      </p>
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="h-44 w-full overflow-visible border-b border-border"
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHovered(null)}
      >
        {/* Catches the pointer above the lines too. */}
        <rect width="100" height="100" fill="transparent" />
        <polygon
          points={['0,100', ...points(joined), '100,100'].join(' ')}
          className="fill-blue opacity-15"
        />
        {hovered !== null && (
          <line
            x1={(hovered / Math.max(1, last)) * 100}
            x2={(hovered / Math.max(1, last)) * 100}
            y1="0"
            y2="100"
            className="stroke-white opacity-40"
            vectorEffect="non-scaling-stroke"
          />
        )}
        <polyline
          points={points(joined).join(' ')}
          className="fill-none stroke-blue"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <polyline
          points={points(verified).join(' ')}
          className="fill-none stroke-sky"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </UIPanel>
  );
}
