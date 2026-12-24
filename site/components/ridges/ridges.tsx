import { useId, type CSSProperties } from "react";
import type { SanityBeerColor } from "@/lib/sanity/sanity.types";
import { cn } from "@/lib/utils";
import { RIDGE_VIEW_BOX, ridgePaths, type RidgePath } from "./ridge_paths";
import { ridgePaint, type GradientStop } from "./ridge_paint";
import "./ridges.css";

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
  const { fill, mist } = ridgePaint(index, "hsl(var(--background))");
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
          <linearGradient
            id={`${id}-fill`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={fill.y1}
            x2="0"
            y2={fill.y2}
          >
            <Stops stops={fill.stops} />
          </linearGradient>
          {mist && (
            <>
              <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="0" y2="1">
                <Stops stops={mist.stops} />
              </linearGradient>
              <clipPath id={`${id}-clip`}>
                <path d={ridge.d} />
              </clipPath>
            </>
          )}
        </defs>
        <path d={ridge.d} fill={`url(#${id}-fill)`} />
        {mist && (
          <rect
            x={-24}
            y={mist.y}
            width={RIDGE_VIEW_BOX.width + 48}
            height={mist.height}
            fill={`url(#${id}-mist)`}
            clipPath={`url(#${id}-clip)`}
            opacity={mist.opacity}
          />
        )}
      </svg>
    </div>
  );
}

// Colours go in style, not stopColor: a CSS custom property works only there.
function Stops({ stops }: { stops: GradientStop[] }) {
  return stops.map((stop) => (
    <stop
      key={stop.offset}
      offset={stop.offset}
      style={{ stopColor: stop.color, stopOpacity: stop.opacity }}
    />
  ));
}
