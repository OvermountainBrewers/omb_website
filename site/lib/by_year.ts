/// Grouping by year, for the site's archives (activities, meeting minutes).

import { easternYear } from "./dates.ts";

export interface YearGroup<T> {
  /** The year in Eastern time. */
  year: number;
  items: T[];
}

/**
 * Groups items by the Eastern-time year of `dateOf(item)`, an ISO string,
 * keeping the order they came in: a list sorted by date comes back as one
 * group per year, in the same order.
 */
export function groupByEasternYear<T>(
  items: readonly T[],
  dateOf: (item: T) => string,
): YearGroup<T>[] {
  const years: YearGroup<T>[] = [];
  for (const item of items) {
    const year = easternYear(dateOf(item));
    const last = years.at(-1);
    if (last?.year === year) last.items.push(item);
    else years.push({ year, items: [item] });
  }
  return years;
}
