/// Dates as the site prints them. The club meets in Abingdon, Virginia, so
/// every date and time is shown in Eastern time, whatever zone the server or
/// the reader's browser is in. The locale is pinned too, so the server and
/// the browser render the same text.

// The zone lives with the gallery's clock code; lib/gallery/format_date.ts
// still formats photo dates on its own and is due to fold into this module.
import { CLUB_TIME_ZONE as TIME_ZONE } from "./gallery/eastern_time.ts";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "long",
  day: "numeric",
});

const dateTimeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/// "November 21, 2026".
export function formatEasternDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}

/// "Thursday, January 14, 2027 at 6:30 PM".
export function formatEasternDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso));
}

const monthFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  month: "long",
});

const yearFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
});

/// "June": the month alone, as the meeting minutes archive leads with it.
export function formatEasternMonth(iso: string): string {
  return monthFormat.format(new Date(iso));
}

/// 2025: the year in Eastern time, for grouping by year.
export function easternYear(iso: string): number {
  return Number(yearFormat.format(new Date(iso)));
}

const monthDayFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  month: "long",
  day: "numeric",
});

/// "April 8": for lists already grouped under their year.
export function formatEasternMonthDay(iso: string): string {
  return monthDayFormat.format(new Date(iso));
}
