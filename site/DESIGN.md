# Design

How the site looks, where each piece of it lives, and what is shared. Read
this before adding a page or a component.

## The idea

The Blue Ridge in beer colours. Layered ridgelines run from pale straw (far,
hazy) through gold, amber, copper and brown to stout (near), and the stout
runs into the page's near-black ground. Everything else stays quiet so the
ridges and the club's photos carry the colour.

## Where things live

Each of these lives in one place. Change it there.

| What                  | Where                                                                                                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colours (dark only)   | `app/globals.css`, `:root`. Read through Tailwind: `bg-background`, `text-muted-foreground`, `text-primary`, `border-border`, `bg-card`, `text-club-green-light`, `bg-beer-amber`. |
| The beer palette      | `lib/beer_colors.ts`. `globals.css` repeats it as `--beer-*`; `lib/beer_colors.test.ts` fails if they drift.                                                                       |
| Type scale            | `components/typography.tsx`: `displayStyle` (the homepage hero only), `h1Style` to `h4Style`, `pStyle`.                                                                            |
| Fonts                 | `app/layout.tsx`: Inter for text (`font-sans`), Big Shoulders for headings (`font-display`).                                                                                       |
| The page column       | `containerStyle` in `components/section.tsx`.                                                                                                                                      |
| Focus                 | One outline for every focusable thing, in `globals.css` (`:focus-visible`). Components don't add their own rings.                                                                  |
| Facts the site prints | `lib/club.ts`: the Discord invite and the meeting rule.                                                                                                                            |
| Dates                 | `lib/dates.ts`, always in America/New_York.                                                                                                                                        |
| The ridges            | `scripts/generate_ridges.mjs` draws them into `components/ridges/ridge_paths.ts`; `ridge_paint.ts` colours them; `ridges.tsx` puts them on the page and `ridges.css` moves them.   |

There is no light theme. `<html class="dark">` stays only so `dark:`
utilities from libraries (`dark:prose-invert`) keep working; don't write new
`dark:` classes.

## Colour and contrast

On the ground (`#100c0a`): text 16.9:1, muted text 8.5:1, the orange action
colour 7.0:1, and ground-coloured ink on an orange button 7.0:1. Keep text
off the ridges themselves: the hero sets its text in the dark sky above
them. The logo's own green is only 3:1 on the ground, so marks and text use
`club-green-light`.

## Type

One display face: **Big Shoulders**, for every heading. It is a condensed
American gothic made for Chicago and drawn after its signage: tall, plain and sturdy, like a
brewery's painted wall or a tap handle, not a craft-beer label pastiche. Being
condensed, it sets "Good beer starts at home." large on a phone without
breaking badly, and its variable weight and optical-size axes come in one
file. Inter does the reading. Headings use the display face through the
styles in `typography.tsx`; don't set `font-display` on text.

In those styles the line height comes after the font size: tailwind-merge
drops a `leading-*` that a later font-size class follows.

## Motion

CSS only. The static styles are the finished state: anything that moves does
so behind `@supports (animation-timeline: ...)` and
`prefers-reduced-motion: no-preference`, and the page reads the same without
it. The hero's ridges get one short settle on load and a parallax as the page
scrolls; the closing ridges rise as they come into view.

## Shared components: offers, not rules

These exist because several pages wanted the same thing. They are offers:
use one when the page wants exactly that, and design something else when it
doesn't. Don't add a variant prop to bend one to fit; build the other thing.

- **`PageHeader`** (`components/page_header.tsx`): an inner page's h1, an
  optional intro, and the near ridges as a horizon underneath. Used on
  /resources.
- **`Section`** (`components/section.tsx`): a band of the page in the page
  column, with the site's vertical rhythm. A section that needs to break the
  column uses `containerStyle` on its own (the hero and the close do).
- **`RowList`** (`components/row_list.tsx`): ruled rows of links, a title and
  one plain line each, the whole row the link. Used on the homepage and
  /resources.
- **`ArrowLink`** (`components/arrow_link.tsx`): a text link that leads
  somewhere else, such as "See all photos".
- **`Button`** (`components/ui/button.tsx`): the solid orange button for the
  main ask, `outline` beside it for the second.
- **`SanityImage`** (`components/ui/sanity-image.tsx`): every CMS photo, with
  blur-up and its hotspot. Crop by giving the image an aspect ratio and
  `object-cover`; the hotspot keeps the subject in frame.

## The gallery

- **Grouping and names** come from `lib/gallery/`: `toAlbums` groups photos
  by their Drive folder, newest event first, and `eventTitle` turns a folder
  name into what people read ("2012_03_17" is "March 17, 2012",
  "Thirsty Orange_2024" is "Thirsty Orange 2024"). The photo sync reads
  folder names with the same parser.
- **Addresses**: each event is `/gallery/<slug>`. When two events would share
  a slug, the older keeps it and the newer gets `-2`, so a new event never
  takes an old address. An open photo is `#photo-<document id>`, which stays
  right when the sync adds photos; "12 / 39" is display only.
- **Covers**: the photo marked "Use as the event's cover" (the newest, if
  several are), else the first marked "Show on the homepage", else the middle
  photo. Fix a weak cover in the CMS, not in code.
- **Justified rows** (`app/gallery/justified.ts`) keep every photo at its own
  proportions with CSS alone, so nothing moves as photos load. The index and
  the event pages both use them; on phones the index switches to one
  full-width cover per row.
- **The viewer** (`app/gallery/[event]/photo_viewer.tsx`) is a Radix Dialog:
  arrow keys, swipe, Escape, Back, and focus returned to the photo you ended
  on. Captions show only a title someone wrote, never a generated
  "2012_03_17 - Photo 4".

## Avoid

Card grids, gradient text, glassmorphism, small uppercase labels above
headings, pill badges, made-up numbers, stock phrases, invented facts, and em
dashes in copy.
