/// The club's own clock. The club meets in Abingdon, Virginia, so a time
/// written without a zone (a camera's clock, an event folder's name) means
/// Eastern time. The zone itself lives in lib/dates.ts, with the site's date
/// formatting.

import { CLUB_TIME_ZONE } from "../dates.ts";

/// A date and time on a wall clock, with no zone. Months count from 1.
export interface WallTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const wallFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: CLUB_TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});

/// What an Eastern wall clock read at `instant` (milliseconds since 1970).
export function easternWallTime(instant: number): WallTime {
  const parts: Record<string, number> = {};
  for (const part of wallFormatter.formatToParts(instant)) {
    if (part.type !== "literal") parts[part.type] = Number(part.value);
  }
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
  };
}

function asUtc(wall: WallTime): number {
  return Date.UTC(
    wall.year,
    wall.month - 1,
    wall.day,
    wall.hour,
    wall.minute,
    wall.second,
  );
}

/// True if every field is in range and the day exists in its month.
export function isRealWallTime(wall: WallTime): boolean {
  if (wall.year < 1900 || wall.year > 2099) return false;
  if (wall.hour > 23 || wall.minute > 59 || wall.second > 59) return false;
  const date = new Date(asUtc(wall));
  return (
    date.getUTCFullYear() === wall.year &&
    date.getUTCMonth() === wall.month - 1 &&
    date.getUTCDate() === wall.day
  );
}

/// The instant an Eastern wall clock read `wall`, daylight saving included.
/// In the hour the clocks go back, the earlier of the two is returned.
export function easternToInstant(wall: WallTime): number {
  const guess = asUtc(wall);
  const offsetAt = (instant: number) =>
    asUtc(easternWallTime(instant)) - instant;
  const first = guess - offsetAt(guess);
  const second = guess - offsetAt(first);
  return Math.min(first, second);
}

/// The Eastern calendar day of `instant`, as whole days since 1970-01-01, so
/// two days can be compared by subtraction.
export function easternDayNumber(instant: number): number {
  const { year, month, day } = easternWallTime(instant);
  return Date.UTC(year, month - 1, day) / 86_400_000;
}
