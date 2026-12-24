/// How the meeting minutes are arranged: an archive by year, and a meeting's
/// neighbors for reading on. Pure, so it is tested without the CMS.

import { easternYear, formatEasternMonth } from "./dates.ts";

interface Minutes {
  slug: string;
  title?: string;
  meetingDate?: string;
}

export interface ArchiveYear<T> {
  /** The year in Eastern time; null for minutes with no meeting date. */
  year: number | null;
  minutes: T[];
}

/**
 * Groups minutes by the year of their meeting, keeping the order they came
 * in (the query sorts newest first). Undated minutes go last, on their own.
 */
export function archiveByYear<T extends Minutes>(
  minutes: readonly T[],
): ArchiveYear<T>[] {
  const years: ArchiveYear<T>[] = [];
  const undated: T[] = [];
  for (const entry of minutes) {
    if (!entry.meetingDate) {
      undated.push(entry);
      continue;
    }
    const year = easternYear(entry.meetingDate);
    const last = years.at(-1);
    if (last?.year === year) last.minutes.push(entry);
    else years.push({ year, minutes: [entry] });
  }
  if (undated.length) years.push({ year: null, minutes: undated });
  return years;
}

/**
 * Whether a title only restates the date ("June 2025 Meeting"), so the
 * archive, which already shows the month and year, can leave it out.
 */
export function titleRepeatsDate(title: string | undefined, iso: string) {
  if (!title) return true;
  const expected = `${formatEasternMonth(iso)} ${easternYear(iso)} meeting`;
  return (
    title.trim().replace(/\s+/g, " ").toLowerCase() === expected.toLowerCase()
  );
}

/**
 * The meetings either side of this one, in a list sorted newest first:
 * `older` is the meeting before, `newer` the one after.
 */
export function neighbors<T extends Minutes>(
  minutes: readonly T[],
  slug: string,
): { older?: T; newer?: T } {
  const index = minutes.findIndex((entry) => entry.slug === slug);
  if (index === -1) return {};
  return { newer: minutes[index - 1], older: minutes[index + 1] };
}
