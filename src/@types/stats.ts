import type { components } from './schema';

export type GrowthDay = components['schemas']['GrowthDay'];
export type StoreRating = components['schemas']['StoreRating'];

export type GrowthChartProps = { days: GrowthDay[] };
export type DayBarsProps = {
  /** What a bar counts, for screen readers. */
  label: string;
  days: { date: string; value: number }[];
  selected?: string;
  /** Makes every bar a button. */
  onSelect?: (date: string) => void;
};
