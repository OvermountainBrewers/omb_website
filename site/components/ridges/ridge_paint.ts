import { beerColors } from "@/lib/beer_colors";
import { RIDGE_VIEW_BOX, ridgePaths } from "./ridge_paths";

// How each ridge is painted, apart from how it is drawn: the page's <Ridges>
// and the social card (app/opengraph-image.tsx) both paint from here.

/** The haze behind the farthest ridge: pale straw, lifted towards cream. */
const FAR_HAZE = "#f8edc4";
/** The mist that pools in the valleys in front of each ridge. */
const MIST = "#fbeed0";
/**
 * Last light behind the farthest ridge. Its crest is mixed towards this, so
 * it sits back in the haze instead of standing out against the sky.
 */
const LAST_LIGHT = "#c98f55";
/** Mist strength in front of each ridge, far to near. */
const MIST_OPACITY = [0.42, 0.34, 0.26, 0.18, 0.12];

export interface GradientStop {
  offset: number;
  color: string;
  opacity?: number;
}

export interface RidgePaint {
  /** A vertical gradient in view-box units, from y1 to y2. */
  fill: { y1: number; y2: number; stops: GradientStop[] };
  /**
   * Mist in the valleys between this ridge and the next one forward, kept
   * inside this ridge's outline. None in front of the nearest ridge.
   */
  mist?: { y: number; height: number; opacity: number; stops: GradientStop[] };
}

/**
 * The paint for the ridge at `index` in ridgePaths. The nearest ridge fades
 * into `ground`, the page colour: a CSS colour, so the page can pass its
 * custom property and an image a hex value.
 */
export function ridgePaint(index: number, ground: string): RidgePaint {
  const ridge = ridgePaths[index];
  const color = beerColors[ridge.name].beer;
  const nearer = ridgePaths[index + 1];

  if (!nearer) {
    return {
      fill: {
        y1: ridge.crest + 60,
        y2: RIDGE_VIEW_BOX.height,
        stops: [
          { offset: 0, color },
          { offset: 1, color: ground },
        ],
      },
    };
  }

  // Lower slopes catch the haze of the ridge behind.
  const farther =
    index === 0 ? FAR_HAZE : beerColors[ridgePaths[index - 1].name].beer;
  const band = nearer.base - nearer.crest;
  return {
    fill: {
      y1: ridge.crest,
      y2: ridge.base + 40,
      stops: [
        {
          offset: 0.25,
          color: index === 0 ? mix(color, LAST_LIGHT, 0.4) : color,
        },
        { offset: 1, color: mix(color, farther, 0.55) },
      ],
    },
    mist: {
      y: nearer.crest + band * 0.05,
      height: band * 0.95,
      opacity: MIST_OPACITY[index] ?? 0,
      stops: [
        { offset: 0, color: MIST, opacity: 0 },
        { offset: 1, color: MIST, opacity: 1 },
      ],
    },
  };
}

/** Mix two #rrggbb colours: t = 0 gives `a`, 1 gives `b`. */
function mix(a: string, b: string, t: number): string {
  const channels = (hex: string) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [ca, cb] = [channels(a), channels(b)];
  return `#${ca
    .map((v, i) =>
      Math.round(v + (cb[i] - v) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}
