/// The one way the gallery shows a photo's date. Pinned to Eastern time and to
/// US English, so the page the server renders and the page the browser
/// hydrates say the same thing wherever the viewer is.

import { CLUB_TIME_ZONE } from "./eastern_time.ts";

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: CLUB_TIME_ZONE,
  year: "numeric",
  month: "long",
  day: "numeric",
});

/// "March 17, 2012", or an empty string if `date` is missing or not a date.
export function formatPhotoDate(date: string | null | undefined): string {
  const time = date ? Date.parse(date) : NaN;
  return Number.isNaN(time) ? "" : formatter.format(time);
}
