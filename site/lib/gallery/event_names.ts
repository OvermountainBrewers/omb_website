/// What the gallery calls an event and its photos. The CMS stores events by
/// their Drive folder's name ("2012_03_17", "Thirsty Orange_2024"); these
/// turn that into what a reader sees and into the event's web address. Pure.

import { formatEasternDate } from "../dates.ts";
import { readFolderName } from "./event_period.ts";

/// What an event is called on the site. A name that is only a day reads as
/// that day ("2012_03_17" -> "March 17, 2012"), a name and a year joined by
/// an underscore lose the underscore ("Thirsty Orange_2024" -> "Thirsty
/// Orange 2024"), and anything else is shown as typed.
export function eventTitle(name: string): string {
  const typed = name.trim();
  if (!typed) return "Other photos";
  const { period, label } = readFolderName(typed);
  if (period?.kind === "day" && !label) {
    // Noon UTC is the same calendar day in Eastern time.
    return formatEasternDate(
      new Date(
        Date.UTC(period.year, period.month - 1, period.day, 12),
      ).toISOString(),
    );
  }
  if (period?.kind === "year" && label && typed === `${label}_${period.year}`) {
    return `${label} ${period.year}`;
  }
  return typed;
}

/// The event's part of its address: "2012-03-17", "thirsty-orange-2024".
/// Made from the folder name, which doesn't change when the title rules do.
export function eventSlug(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "other";
}

/// A slug for each name, given newest event first as `groupIntoEvents`
/// orders them. When two names would share a slug, the older event keeps it
/// and the newer gets "-2", "-3", so a new event never takes an old one's
/// address.
export function uniqueSlugs(newestFirst: readonly string[]): string[] {
  const taken = new Set<string>();
  const slugs: string[] = [];
  for (let i = newestFirst.length - 1; i >= 0; i--) {
    const base = eventSlug(newestFirst[i]);
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    taken.add(slug);
    slugs[i] = slug;
  }
  return slugs;
}

const GENERATED = / - Photo \d+$/;

/// True for the text the photo sync writes as a title and alt text:
/// "2012_03_17 - Photo 4".
function isGenerated(text: string | null | undefined): boolean {
  return !text?.trim() || GENERATED.test(text.trim());
}

/// The photo's title if someone wrote one, or undefined for the sync's own.
export function handWrittenTitle(photo: {
  title?: string | null;
}): string | undefined {
  return isGenerated(photo.title) ? undefined : photo.title!.trim();
}

/// The photo's description for a screen reader: the one someone wrote, or
/// the event and the photo's place in it ("March 17, 2012, photo 4").
export function photoAlt(
  photo: { alt?: string | null },
  eventTitle: string,
  position: number,
): string {
  return isGenerated(photo.alt)
    ? `${eventTitle}, photo ${position}`
    : photo.alt!.trim();
}

/// The photo that stands for an event: the one an editor chose as its cover
/// (the newest, if several are), else the first one shown on the homepage,
/// else the one halfway through. `images` are in the order taken.
export function eventCover<
  T extends {
    _id: string;
    cover?: boolean | null;
    featured?: boolean | null;
  },
>(images: readonly T[]): T | undefined {
  return (
    images.findLast((image) => image.cover) ??
    images.find((image) => image.featured) ??
    images[Math.floor((images.length - 1) / 2)]
  );
}
