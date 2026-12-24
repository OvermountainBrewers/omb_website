import { beerColors } from "./beer_colors.ts";
import type { SanityBeerColor, SanityMember } from "./sanity/sanity.types";

/// How the club's members are ordered and drawn. Pure, so it is tested
/// without the CMS (members.test.ts).

/// Officer seats in the order the members page lists them. A seat nobody
/// holds is simply not shown.
const OFFICER_ORDER = [
  "president",
  "vice president",
  "treasurer",
  "secretary",
  "membership director",
  "technologist",
];

type Person = Pick<SanityMember, "name" | "officerPosition">;

function seatRank(position: string): number {
  const rank = OFFICER_ORDER.indexOf(position.trim().toLowerCase());
  // A seat the list doesn't know yet goes after the known ones.
  return rank === -1 ? OFFICER_ORDER.length : rank;
}

/// Splits members into officers, in seat order, and everyone else, by name.
export function groupMembers<T extends Person>(
  members: T[],
): { officers: T[]; others: T[] } {
  const byName = (a: T, b: T) => a.name.localeCompare(b.name, "en-US");
  const officers = members
    .filter((member) => member.officerPosition?.trim())
    .sort(
      (a, b) =>
        seatRank(a.officerPosition!) - seatRank(b.officerPosition!) ||
        byName(a, b),
    );
  const others = members
    .filter((member) => !member.officerPosition?.trim())
    .sort(byName);
  return { officers, others };
}

/// "Steve Paulson" -> "SP"; "Cher" -> "C".
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/// The beers a monogram can be poured in. Not pale: beside photos it glares.
/// Not black: it vanishes on the page's near-black ground.
const MONOGRAM_BEERS: SanityBeerColor[] = [
  "gold",
  "amber",
  "copper",
  "brown",
];

/// The lighter beers take stout ink, dark ones their own foam: AA either way.
const LIGHT_BEERS = new Set<SanityBeerColor>(["gold", "amber"]);

export interface Monogram {
  initials: string;
  background: string;
  ink: string;
}

/// A member without a photo: their initials on a beer colour picked from
/// their name, so the same person always gets the same colour.
export function monogram(name: string): Monogram {
  // FNV-1a: cheap, and spreads short strings like names well.
  let hash = 2166136261;
  for (const char of name.trim().toLowerCase()) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619) >>> 0;
  }
  const beer = MONOGRAM_BEERS[hash % MONOGRAM_BEERS.length];
  return {
    initials: initials(name),
    background: beerColors[beer].beer,
    ink: LIGHT_BEERS.has(beer) ? beerColors.black.beer : beerColors[beer].foam,
  };
}

export type MemberBadge = NonNullable<SanityMember["badges"]>[number];

export const BADGE_LABELS: Record<MemberBadge, string> = {
  bjcpCertified: "BJCP Certified",
  homebrewer: "Homebrewer",
  brewEnthusiast: "Brew Enthusiast",
};
