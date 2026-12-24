import { useId, type CSSProperties } from "react";
import { beerColors } from "@/lib/beer_colors";
import type { SanityBeerColor } from "@/lib/sanity/sanity.types";
import { cn } from "@/lib/utils";
import { RIDGE_VIEW_BOX, ridgePaths, type RidgePath } from "./ridge_paths";
import "./ridges.css";

/** The haze behind the farthest ridge: pale straw, lifted towards cream. */
const FAR_HAZE = "#f8edc4";
/** The mist that pools in the valleys in front of each ridge. */
const MIST = "#fbeed0";
/**
 * Last light behind the farthest ridge. Its crest is mixed towards this, so
 * it sits back in the haze instead of standing out against the sky.
 */
const LAST_LIGHT = "#c98f55";

/**
 * How the ridges move, if the browser supports scroll-driven animation and the
 * reader has not asked for less motion. Without either, they stand still in
 * their final place: nothing depends on the animation.
 * - `scroll`: parallax as the page scrolls away from the top (the hero),
 *   with a short settle on load.
 * - `view`: the layers rise into place as the ridges scroll into view.
 * - `none`: no motion.
 */
export type RidgeMotion = "scroll" | "view" | "none";

interface RidgesProps {
  /** The farthest ridge to draw. Nearer ones are always drawn. */
  from?: SanityBeerColor;
  motion?: RidgeMotion;
  /** Size and place the ridges here: they fill this box, bottom-aligned. */
  className?: string;
}

/**
 * The Blue Ridge in beer colours: layered ridgelines from pale straw (far,
 * hazy) to stout (near), which fades into the page's ground at the bottom.
 * Decorative, so hidden from assistive technology.
 */
export function Ridges({
  from = "pale",
  motion = "none",
  className,
}: RidgesProps) {
  const first = Math.max(
    0,
    ridgePaths.findIndex((ridge) => ridge.name === from),
  );
  const drawn = ridgePaths.slice(first);
  return (
    <div
      aria-hidden="true"
      data-motion={motion}
      className={cn("ridges pointer-events-none overflow-hidden", className)}
    >
      {drawn.map((ridge, i) => (
        <RidgeLayer
          key={ridge.name}
          ridge={ridge}
          index={first + i}
          // 1 for the farthest drawn ridge, 0 for the nearest: how far it moves.
          depth={
            drawn.length > 1 ? (drawn.length - 1 - i) / (drawn.length - 1) : 0
          }
        />
      ))}
    </div>
  );
}

function RidgeLayer({
  ridge,
  index,
  depth,
}: {
  ridge: RidgePath;
  index: number;
  depth: number;
}) {
  const id = useId();
  const color = beerColors[ridge.name].beer;
  const farther =
    index === 0 ? FAR_HAZE : beerColors[ridgePaths[index - 1].name].beer;
  const nearer = ridgePaths[index + 1];
  const isNearest = nearer === undefined;
  return (
    <div
      className="ridge-layer absolute inset-0"
      style={{ "--ridge-depth": depth } as CSSProperties}
    >
      <svg
        viewBox={`0 0 ${RIDGE_VIEW_BOX.width} ${RIDGE_VIEW_BOX.height}`}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full"
        focusable="false"
      >
        <defs>
          {isNearest ? (
            // The nearest ridge fades into the ground below it.
            <linearGradient
              id={`${id}-fill`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={ridge.crest + 60}
              x2="0"
              y2={RIDGE_VIEW_BOX.height}
            >
              <stop offset="0" stopColor={color} />
              <stop
                offset="1"
                style={{ stopColor: "hsl(var(--background))" }}
              />
            </linearGradient>
          ) : (
            // Lower slopes catch the haze of the ridge behind.
            <linearGradient
              id={`${id}-fill`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={ridge.crest}
              x2="0"
              y2={ridge.base + 40}
            >
              <stop
                offset="0.25"
                stopColor={index === 0 ? mix(color, LAST_LIGHT, 0.4) : color}
              />
              <stop offset="1" stopColor={mix(color, farther, 0.55)} />
            </linearGradient>
          )}
          {nearer && (
            <>
              <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={MIST} stopOpacity="0" />
                <stop offset="1" stopColor={MIST} stopOpacity="1" />
              </linearGradient>
              <clipPath id={`${id}-clip`}>
                <path d={ridge.d} />
              </clipPath>
            </>
          )}
        </defs>
        <path d={ridge.d} fill={`url(#${id}-fill)`} />
        {nearer && (
          // Mist in the valleys between this ridge and the next one forward,
          // thinner for nearer ridges, kept inside this ridge's outline.
          <rect
            x={-24}
            y={nearer.crest + (nearer.base - nearer.crest) * 0.05}
            width={RIDGE_VIEW_BOX.width + 48}
            height={(nearer.base - nearer.crest) * 0.95}
            fill={`url(#${id}-mist)`}
            clipPath={`url(#${id}-clip)`}
            opacity={MIST_OPACITY[index] ?? 0}
          />
        )}
      </svg>
    </div>
  );
}

/** Mist strength in front of each ridge, far to near. */
const MIST_OPACITY = [0.42, 0.34, 0.26, 0.18, 0.12];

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
