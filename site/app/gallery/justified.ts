import type { CSSProperties } from "react";

/**
 * Justified rows in CSS alone, so the server can render them and nothing
 * moves when the photos load. The list is a wrapping flex row whose items
 * each grow in proportion to their photo's aspect ratio from a basis of that
 * ratio times the row height (`--row`, set on the list). Every photo in a
 * row then ends up the same height and the row exactly full, with no crop.
 * The list's `::after` soaks up the last row's spare room so it isn't
 * stretched. See /gallery and /gallery/[event].
 */
export const justifiedListStyle =
  "flex flex-wrap after:grow-[999999] after:content-['']";

/** Width over height, or 3:2 when the CMS doesn't know the size. */
export function aspectOf(dimensions?: {
  width?: number;
  height?: number;
}): number {
  const { width, height } = dimensions ?? {};
  return width && height ? width / height : 3 / 2;
}

/** The style for one item of a justified list. */
export function justifiedItem(aspect: number): CSSProperties {
  return { flexGrow: aspect, flexBasis: `calc(${aspect} * var(--row))` };
}

/** The style for the box that holds the photo at its own proportions. */
export function ratioBox(aspect: number): CSSProperties {
  return { paddingBottom: `${100 / aspect}%` };
}

/**
 * `sizes` for a photo in a justified row: about its basis width at each row
 * height, with room for the row to stretch it. Row heights in px; a phone
 * row of "full" means one photo across the screen.
 */
export function justifiedSizes(
  aspect: number,
  rows: { phone: number | "full"; tablet: number; desktop: number },
): string {
  const width = (row: number) => `${Math.round(aspect * row * 1.4)}px`;
  const phone = rows.phone === "full" ? "100vw" : width(rows.phone);
  return `(min-width: 1024px) ${width(rows.desktop)}, (min-width: 640px) ${width(rows.tablet)}, ${phone}`;
}
