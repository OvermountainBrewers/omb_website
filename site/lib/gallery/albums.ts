/// The gallery's events as the pages show them: grouped and ordered by
/// `groupIntoEvents`, each with its title, address, year and cover. Pure.

import { easternWallTime } from "./eastern_time.ts";
import { folderPeriod } from "./event_period.ts";
import { eventCover, eventTitle, uniqueSlugs } from "./event_names.ts";
import { groupIntoEvents, type Groupable } from "./events.ts";

export interface Album<T> {
  /// The event's name as stored, trimmed.
  name: string;
  /// What the page calls it: "March 17, 2012".
  title: string;
  /// Its address under /gallery.
  slug: string;
  /// The year it happened, or undefined if neither its name nor any photo
  /// says.
  year?: number;
  /// In the order taken.
  images: T[];
  cover: T;
}

export interface Albumable extends Groupable {
  cover?: boolean | null;
  featured?: boolean | null;
}

function yearOf(
  name: string,
  images: readonly Groupable[],
): number | undefined {
  const named = folderPeriod(name)?.year;
  if (named) return named;
  const times = images
    .map((image) => (image.date ? Date.parse(image.date) : NaN))
    .filter((time) => !Number.isNaN(time));
  return times.length ? easternWallTime(Math.max(...times)).year : undefined;
}

/// Every event, newest first.
export function toAlbums<T extends Albumable>(
  images: readonly T[],
): Album<T>[] {
  const groups = groupIntoEvents(images);
  const slugs = uniqueSlugs(groups.map((group) => group.name));
  return groups.map((group, index) => ({
    name: group.name,
    title: eventTitle(group.name),
    slug: slugs[index],
    year: yearOf(group.name, group.images),
    images: group.images,
    // A group always has at least one image.
    cover: eventCover(group.images)!,
  }));
}

/// "1 photo", "39 photos".
export function photoCount(count: number): string {
  return `${count} ${count === 1 ? "photo" : "photos"}`;
}
