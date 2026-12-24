/// Dates as the site prints them. The club meets in Abingdon, Virginia, so
/// every date and time is shown in Eastern time, whatever zone the server or
/// the reader's browser is in. The locale is pinned too, so the server and
/// the browser render the same text.

const TIME_ZONE = "America/New_York";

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
