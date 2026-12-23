import { useId, type CSSProperties } from "react";
import type {
  SanityBeer,
  SanityBeerColor,
  SanityBeerFlight,
} from "@/lib/sanity/sanity.types";
import { BlockFrame } from "./block_frame";

/** Beer and foam colours, roughly by SRM, light to dark. */
const beerColors: Record<SanityBeerColor, { beer: string; foam: string }> = {
  pale: { beer: "#f2dc6b", foam: "#fbf7ea" },
  gold: { beer: "#e5ad21", foam: "#fbf5e4" },
  amber: { beer: "#c26a16", foam: "#f6ead3" },
  copper: { beer: "#9a3f17", foam: "#f1e1c6" },
  brown: { beer: "#5b2c12", foam: "#e8d3b3" },
  black: { beer: "#1f0f08", foam: "#dcc29c" },
};

const fallbackColor: SanityBeerColor = "amber";

/** The glass outline: a tapered pint, wider at the rim. */
const glassPath = "M6 8 H54 L48 108 Q47.6 112 44 112 H16 Q12.4 112 12 108 Z";

/** One decorative glass. The beer and foam rise into it when scrolled into view. */
function Glass({ color, empty }: { color: SanityBeerColor; empty: boolean }) {
  const clipId = useId();
  const { beer, foam } = beerColors[color];
  return (
    <svg
      viewBox="0 0 60 120"
      className="story-glass h-28 w-auto overflow-visible md:h-32"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={glassPath} />
        </clipPath>
      </defs>
      {!empty && (
        <g clipPath={`url(#${clipId})`}>
          <g className="story-glass-beer">
            <rect x="0" y="26" width="60" height="94" fill={beer} />
            {/* A soft highlight down the left side of the glass. */}
            <rect
              x="14"
              y="26"
              width="5"
              height="94"
              fill="#fff"
              opacity="0.18"
            />
            {/* A few rising bubbles. */}
            <g fill="#fff" opacity="0.35">
              <circle cx="30" cy="96" r="1.6" />
              <circle cx="36" cy="74" r="1.2" />
              <circle cx="27" cy="58" r="1" />
              <circle cx="40" cy="44" r="1.4" />
            </g>
          </g>
          {/* The head: solid to the rim, with a soft line where it meets the beer. */}
          <g className="story-glass-foam">
            <rect x="0" y="8" width="60" height="20" fill={foam} />
            <rect
              x="0"
              y="25"
              width="60"
              height="3"
              fill={beer}
              opacity="0.35"
            />
          </g>
        </g>
      )}
      <path
        d={glassPath}
        fill={empty ? "rgb(148 163 184 / 0.08)" : "none"}
        stroke="rgb(203 213 225 / 0.7)"
        strokeWidth="2"
        strokeDasharray={empty ? "5 4" : undefined}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BeerItem({ beer, index }: { beer: SanityBeer; index: number }) {
  const name = beer.name?.trim();
  if (!name) return null;
  const color =
    beer.color && Object.hasOwn(beerColors, beer.color)
      ? beer.color
      : fallbackColor;
  const upNext = beer.upNext === true;
  return (
    <li
      style={{ "--story-index": index } as CSSProperties}
      className="flex min-w-0 basis-[calc(50%-0.5rem)] flex-col items-center gap-3 text-center sm:basis-36"
    >
      <Glass color={color} empty={upNext} />
      <div className="flex min-w-0 max-w-full flex-col items-center gap-1">
        {upNext && (
          <span className="rounded-full border border-paleBlue/60 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-paleBlue">
            Up next
          </span>
        )}
        <p className="max-w-full font-semibold leading-snug break-words text-foreground">
          {name}
        </p>
        {beer.note?.trim() && (
          <p className="max-w-full text-sm leading-snug break-words text-slate-400">
            {beer.note}
          </p>
        )}
      </div>
    </li>
  );
}

/** A row of glasses: what was poured, and what is still to come. */
export function BeerFlight({ value }: { value: SanityBeerFlight }) {
  const beers = (value.beers ?? []).filter((beer) => beer?.name?.trim());
  if (beers.length === 0) return null;
  return (
    <BlockFrame kind="Beer flight" title={value.title}>
      <ul className="story-flight flex flex-wrap justify-center gap-x-4 gap-y-8">
        {beers.map((beer, index) => (
          <BeerItem key={beer._key ?? index} beer={beer} index={index} />
        ))}
      </ul>
    </BlockFrame>
  );
}
