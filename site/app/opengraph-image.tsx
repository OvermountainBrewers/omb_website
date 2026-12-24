import { ImageResponse } from "next/og";
import { ridgePaint, type GradientStop } from "@/components/ridges/ridge_paint";
import { RIDGE_VIEW_BOX, ridgePaths } from "@/components/ridges/ridge_paths";
import { SOCIAL_CARD } from "@/lib/metadata";

export const alt = SOCIAL_CARD.alt;
export const size = { width: SOCIAL_CARD.width, height: SOCIAL_CARD.height };
export const contentType = "image/png";

/** The page's ground and text colours (app/globals.css). */
const GROUND = "#100c0a";
const TEXT = "#f5eee5";

/**
 * The social card: the homepage's ridges at dusk, with the club's name in the
 * sky above them. The ridges are painted as the page paints them
 * (ridge_paint.ts), into one SVG.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        position: "relative",
      }}
    >
      <img
        src={`data:image/svg+xml;utf8,${encodeURIComponent(ridgesSvg())}`}
        width={size.width}
        height={size.height}
        alt=""
        style={{ position: "absolute", inset: 0 }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          padding: "64px 72px",
          color: TEXT,
        }}
      >
        <div style={{ fontSize: 84, lineHeight: 1, letterSpacing: "-0.02em" }}>
          Overmountain Brewers
        </div>
        <div style={{ marginTop: 20, fontSize: 36, opacity: 0.85 }}>
          Homebrew club in Abingdon, Virginia
        </div>
      </div>
    </div>,
    size,
  );
}

/** The ridges under a dusk sky, cropped to the card's shape from the bottom. */
function ridgesSvg(): string {
  const width = RIDGE_VIEW_BOX.width;
  const height = Math.round((width * size.height) / size.width);
  const top = height - RIDGE_VIEW_BOX.height;

  const layers = ridgePaths.map((ridge, i) => {
    const { fill, mist } = ridgePaint(i, GROUND);
    return `
      <defs>
        <linearGradient id="f${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${fill.y1}" x2="0" y2="${fill.y2}">${stops(fill.stops)}</linearGradient>
        ${mist ? `<linearGradient id="m${i}" x1="0" y1="0" x2="0" y2="1">${stops(mist.stops)}</linearGradient><clipPath id="c${i}"><path d="${ridge.d}"/></clipPath>` : ""}
      </defs>
      <path d="${ridge.d}" fill="url(#f${i})"/>
      ${mist ? `<rect x="-24" y="${mist.y}" width="${width + 48}" height="${mist.height}" fill="url(#m${i})" clip-path="url(#c${i})" opacity="${mist.opacity}"/>` : ""}`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${size.width}" height="${size.height}">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${GROUND}"/>
        <stop offset="0.45" stop-color="#17100c"/>
        <stop offset="0.75" stop-color="#2e1d10"/>
        <stop offset="1" stop-color="#5a3916"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#sky)"/>
    <g transform="translate(0 ${top})">${layers.join("")}</g>
  </svg>`;
}

function stops(list: GradientStop[]): string {
  return list
    .map(
      (s) =>
        `<stop offset="${s.offset}" stop-color="${s.color}"${s.opacity === undefined ? "" : ` stop-opacity="${s.opacity}"`}/>`,
    )
    .join("");
}
