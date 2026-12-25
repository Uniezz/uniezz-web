/** Days shown on the daily charts: about three months, so that a bar stays wide enough to hover. */
export const STATS_DAYS = 91;

/** A `YYYY-MM-DD` from the API as a local date; plain `new Date` would read it as UTC midnight. */
export const statsDate = (date: string) => new Date(`${date}T12:00`);

/** The sum of all values up to and including each one. */
export function runningTotal(values: number[]) {
  let total = 0;
  return values.map((value) => (total += value));
}

/** Empty cells before the first day, so that a calendar's rows start on Monday. */
export const mondayOffset = (date: string) => (statsDate(date).getDay() + 6) % 7;
