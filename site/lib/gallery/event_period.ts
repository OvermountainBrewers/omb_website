/// What an event folder's name says about when the event happened. The club
/// names folders like `2012_03_17` (one day) or `Collab_2022` (some time that
/// year). Pure, so both the photo sync and the gallery page can use it.

export type EventPeriod =
  | { kind: "day"; year: number; month: number; day: number }
  | { kind: "year"; year: number };

const DAY = /(?:^|\D)(\d{4})[_-](\d{2})[_-](\d{2})(?:\D|$)/;
const YEAR = /(?:^|\D)((?:19|20)\d{2})(?:\D|$)/;

/// The day or year a folder name gives, or undefined if it gives neither.
export function folderPeriod(name: string): EventPeriod | undefined {
  const day = DAY.exec(name);
  if (day) {
    const [year, month, date] = day.slice(1).map(Number);
    const check = new Date(Date.UTC(year, month - 1, date));
    if (
      year >= 1900 &&
      year <= 2099 &&
      check.getUTCMonth() === month - 1 &&
      check.getUTCDate() === date
    ) {
      return { kind: "day", year, month, day: date };
    }
  }
  const year = YEAR.exec(name);
  if (year) return { kind: "year", year: Number(year[1]) };
  return undefined;
}
