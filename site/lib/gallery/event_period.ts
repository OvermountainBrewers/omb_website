/// What an event folder's name says about when the event happened. The club
/// names folders like `2012_03_17` (one day) or `Collab_2022` (some time that
/// year). Pure, so both the photo sync and the gallery page can use it.

export type EventPeriod =
  | { kind: "day"; year: number; month: number; day: number }
  | { kind: "year"; year: number };

const DAY = /(?:^|\D)(\d{4})[_-](\d{2})[_-](\d{2})(?:\D|$)/;
const YEAR = /(?:^|\D)((?:19|20)\d{2})(?:\D|$)/;

/// What a folder's name says: the day or year it gives, if any, and the rest
/// of the name without that date ("Thirsty Orange_2024" -> "Thirsty Orange",
/// "2012_03_17" -> ""). The label is trimmed of spaces, underscores and
/// dashes left around the date.
export interface FolderName {
  period?: EventPeriod;
  label: string;
}

function realDay(year: number, month: number, day: number): boolean {
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    year >= 1900 &&
    year <= 2099 &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

function without(name: string, match: RegExpExecArray, digits: string): string {
  const start = match.index + match[0].indexOf(digits);
  return (name.slice(0, start) + " " + name.slice(start + digits.length))
    .replace(/^[\s_-]+|[\s_-]+$/g, "")
    .replace(/\s+/g, " ");
}

/// Reads a folder's name. See FolderName.
export function readFolderName(name: string): FolderName {
  const day = DAY.exec(name);
  if (day) {
    const [year, month, date] = day.slice(1).map(Number);
    if (realDay(year, month, date)) {
      const digits = day[0].replace(/^\D|\D$/g, "");
      return {
        period: { kind: "day", year, month, day: date },
        label: without(name, day, digits),
      };
    }
  }
  const year = YEAR.exec(name);
  if (year) {
    return {
      period: { kind: "year", year: Number(year[1]) },
      label: without(name, year, year[1]),
    };
  }
  return { label: name.trim() };
}

/// The day or year a folder name gives, or undefined if it gives neither.
export function folderPeriod(name: string): EventPeriod | undefined {
  return readFolderName(name).period;
}
