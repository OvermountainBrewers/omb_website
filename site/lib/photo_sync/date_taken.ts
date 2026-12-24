/// When each photo in an event folder was taken. Pure: no network, no clock.
///
/// Drive's upload time is not it. Old events were often uploaded years later,
/// and the converted JPEGs keep no EXIF. So each photo has three candidates, in
/// order: the camera's clock (Drive's `imageMediaMetadata.time`), a stamp in
/// the file name (`20240427_154315.jpg`), and when it was added to Drive. The
/// folder's name says when the event was (see `folderPeriod`), and the first
/// candidate that falls in that period wins.

import {
  easternDayNumber,
  easternToInstant,
  easternWallTime,
  isRealWallTime,
  type WallTime,
} from "../gallery/eastern_time.ts";
import { folderPeriod, type EventPeriod } from "../gallery/event_period.ts";
import type { DriveImage, EventFolder } from "./types.ts";

export type DateSource = "camera" | "filename" | "upload" | "folder";

export interface DateTaken {
  /// ISO timestamp in UTC.
  date: string;
  source: DateSource;
}

/// Camera clocks drift and events run late, so a day folder takes photos
/// from this many days either side.
const DAY_SLACK = 2;

function wall(fields: number[]): WallTime {
  const [year, month, day, hour, minute, second] = fields;
  return { year, month, day, hour, minute, second };
}

/// Google documents `imageMediaMetadata.time` only as "the date and time the
/// photo was taken (EXIF DateTime)", with no format and no zone. EXIF writes
/// `2012:03:17 14:05:09` in the camera's local time, so that form is read as
/// Eastern. An ISO-style value is accepted too, and its zone is honoured if it
/// has one. Anything else, such as `0000:00:00 00:00:00`, is no answer.
export function parseCameraTime(text: string | undefined): number | undefined {
  if (!text) return undefined;
  const match =
    /^(\d{4})[:-](\d{2})[:-](\d{2})[ T](\d{2}):(\d{2}):(\d{2})(?:\.\d+)?\s*(Z|[+-]\d{2}:?\d{2})?$/.exec(
      text.trim(),
    );
  if (!match) return undefined;
  const time = wall(match.slice(1, 7).map(Number));
  if (!isRealWallTime(time)) return undefined;
  const zone = match[7];
  if (!zone) return easternToInstant(time);
  const asUtc = Date.UTC(
    time.year,
    time.month - 1,
    time.day,
    time.hour,
    time.minute,
    time.second,
  );
  if (zone === "Z") return asUtc;
  const sign = zone[0] === "-" ? -1 : 1;
  const digits = zone.slice(1).replace(":", "");
  const offsetMinutes =
    Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2, 4));
  return asUtc - sign * offsetMinutes * 60_000;
}

/// Phones name photos like `20240427_154315.jpg`, `IMG_20240427_154315.jpg`
/// or `PXL_20240427_154315123.jpg`, in the phone's local time (Eastern).
export function fileNameTime(name: string): number | undefined {
  const match = /(?:^|\D)(\d{4})(\d{2})(\d{2})[_-](\d{2})(\d{2})(\d{2})/.exec(
    name,
  );
  if (!match) return undefined;
  const time = wall(match.slice(1, 7).map(Number));
  return isRealWallTime(time) ? easternToInstant(time) : undefined;
}

function uploadTime(createdTime: string): number | undefined {
  const time = Date.parse(createdTime);
  return Number.isNaN(time) ? undefined : time;
}

function candidates(image: DriveImage): { time: number; source: DateSource }[] {
  const found: { time: number | undefined; source: DateSource }[] = [
    { time: parseCameraTime(image.cameraTime), source: "camera" },
    { time: fileNameTime(image.name), source: "filename" },
    { time: uploadTime(image.createdTime), source: "upload" },
  ];
  return found.filter(
    (c): c is { time: number; source: DateSource } => c.time !== undefined,
  );
}

function noonEastern(year: number, month: number, day: number): number {
  return easternToInstant({ year, month, day, hour: 12, minute: 0, second: 0 });
}

function inPeriod(time: number, period: EventPeriod): boolean {
  if (period.kind === "year") return easternWallTime(time).year === period.year;
  const eventDay =
    Date.UTC(period.year, period.month - 1, period.day) / 86_400_000;
  return Math.abs(easternDayNumber(time) - eventDay) <= DAY_SLACK;
}

/// The date each image in `folder` was taken, by file ID. In a folder whose
/// name gives a day or a year, every image gets a date in that period: one
/// with no fitting candidate gets noon on the day, or for a year, the earliest
/// date found for the folder's other photos, else noon on January 1. In a
/// folder whose name gives no date, the first candidate is used, and an
/// image with none is left out.
export function datesTakenForFolder(
  folder: EventFolder,
): Map<string, DateTaken> {
  const period = folderPeriod(folder.name);
  const found = new Map<string, { time: number; source: DateSource }>();
  const unplaced: DriveImage[] = [];

  for (const image of folder.images) {
    const options = candidates(image);
    const pick = period
      ? options.find((c) => inPeriod(c.time, period))
      : options[0];
    if (pick) found.set(image.id, pick);
    else unplaced.push(image);
  }

  if (period && unplaced.length > 0) {
    const times = [...found.values()].map((c) => c.time);
    const fallback =
      period.kind === "day"
        ? noonEastern(period.year, period.month, period.day)
        : times.length > 0
          ? Math.min(...times)
          : noonEastern(period.year, 1, 1);
    for (const image of unplaced) {
      found.set(image.id, { time: fallback, source: "folder" });
    }
  }

  const dates = new Map<string, DateTaken>();
  for (const [id, { time, source }] of found) {
    dates.set(id, { date: new Date(time).toISOString(), source });
  }
  return dates;
}
