// Draws the site's Blue Ridge silhouettes and writes them to
// components/ridges/ridge_paths.ts as plain SVG path data.
//
//   node scripts/generate_ridges.mjs
//
// The output is committed, so the site never runs this. Run it again only to
// redraw the mountains: change a layer's seed, height or knobs below, look at
// the result in the browser, and commit both files.
//
// Each ridge line is fractal noise (a few octaves, with a little domain warp
// so slopes are uneven) plus one or two broad knobs, which gives the long,
// rounded, overlapping ridges of the Appalachians rather than zigzag peaks or
// a sine wave. Far layers are sampled coarsely, so they come out smoother; the
// nearest layer gets a tree line along its crest.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const WIDTH = 1600;
const HEIGHT = 700;

const layers = [
  // Far to near. `top`: the ridge's base line; `amp`: how far it can rise.
  // `massif`: big mountains in view-box units (c and w as fractions of the
  // width, h in units), so the far ridges fill the sky beside the hero text
  // while staying low under it (crests left of x = 960 stay below y = 300:
  // see LOW_ZONE). The ridge's own relief grows with them.
  {
    name: "pale",
    seed: 101,
    top: 420,
    amp: 120,
    freq: 2.4,
    step: 24,
    knobs: [{ c: 0.36, w: 0.12, h: 0.3 }],
    massif: [
      { c: 0.76, w: 0.1, h: 150 },
      { c: 0.92, w: 0.13, h: 205 },
    ],
  },
  {
    name: "gold",
    seed: 202,
    top: 470,
    amp: 150,
    freq: 2.0,
    step: 20,
    knobs: [{ c: 0.18, w: 0.14, h: 0.3 }],
    massif: [{ c: 0.9, w: 0.1, h: 85 }],
  },
  {
    name: "amber",
    seed: 303,
    top: 530,
    amp: 190,
    freq: 1.8,
    step: 18,
    knobs: [{ c: 0.5, w: 0.2, h: 0.3 }],
  },
  {
    name: "copper",
    seed: 404,
    top: 590,
    amp: 200,
    freq: 1.6,
    step: 16,
    knobs: [{ c: 0.88, w: 0.18, h: 0.4 }],
  },
  {
    name: "brown",
    seed: 505,
    top: 650,
    amp: 210,
    freq: 1.5,
    step: 14,
    knobs: [{ c: 0.3, w: 0.22, h: 0.35 }],
  },
  {
    name: "black",
    seed: 606,
    top: 700,
    amp: 230,
    freq: 1.3,
    step: 12,
    knobs: [{ c: 0.62, w: 0.25, h: 0.3 }],
    trees: true,
  },
];

/** Left of `x`, every crest stays below `y`: the hero text sits above it. */
const LOW_ZONE = { x: 960, y: 300 };

/** A small seeded PRNG (mulberry32), so every run draws the same mountains. */
function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 1D value noise over x in roughly [0, 1], with `n` control points. */
function noise(next, n) {
  const points = Array.from({ length: n + 3 }, () => next() * 2 - 1);
  return (x) => {
    const f = (Math.min(Math.max(x, -0.05), 1.05) + 0.05) * n * 0.9;
    const i = Math.floor(f);
    const t = f - i;
    const s = t * t * (3 - 2 * t);
    return points[i] * (1 - s) + points[i + 1] * s;
  };
}

/** The ridge's height at x (0..1), as a fraction of its `amp`. */
function ridgeLine({ seed, freq, knobs, amp, massif = [] }) {
  const next = random(seed);
  const octaves = Array.from({ length: 5 }, (_, i) =>
    noise(next, Math.round(freq * Math.pow(2.1, i)) + 2),
  );
  const warp = noise(next, 3);
  return (x) => {
    const xw = x + 0.06 * warp(x);
    let value = 0;
    let weight = 1;
    let total = 0;
    for (const octave of octaves) {
      value += weight * octave(xw);
      total += weight;
      weight *= 0.5;
    }
    const relief = value / total;
    // Knobs have broad shoulders: an exponent under 2 keeps them rounded.
    let knob = 0;
    for (const k of knobs) {
      const d = Math.abs((x - k.c) / k.w);
      knob = Math.max(knob, k.h * Math.exp(-Math.pow(d, 1.6)));
    }
    let lift = 0;
    for (const m of massif) {
      const d = Math.abs((x - m.c) / m.w);
      // Exponent 2: old, rounded mountains, not alpine peaks.
      lift = Math.max(lift, (m.h / amp) * Math.exp(-d * d));
    }
    // Bigger mountains, rougher slopes.
    value = 0.5 + 0.8 * relief * (1 + 0.5 * lift);
    return value * 0.75 + knob + lift;
  };
}

const round = (n) => Math.round(n);

/** A closed path: a Catmull-Rom curve through the points, down to the bottom. */
function smoothPath(points) {
  const [x0, y0] = points[0];
  let d = `M${round(x0)} ${HEIGHT}L${round(x0)} ${round(y0)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1.map(round).join(" ")} ${c2.map(round).join(" ")} ${p2.map(round).join(" ")}`;
  }
  d += `L${round(points.at(-1)[0])} ${HEIGHT}Z`;
  return d;
}

/**
 * A closed path whose crest is a tree line: mostly rounded hardwood crowns,
 * thick in some stretches and thin in others, with a few taller pointed
 * conifers and the odd bare gap, so it never reads as a saw blade.
 */
function treePath(line, layer) {
  const next = random(layer.seed + 1);
  // Slow noise: where the woods are thick (1) or thin (0).
  const density = noise(random(layer.seed + 2), 14);
  const y = (x) => layer.top - line(x / WIDTH) * layer.amp;
  const f = (n) => n.toFixed(1);
  let x = -20;
  let d = `M${x} ${HEIGHT}L${x} ${f(y(x) + 1)}`;
  while (x < WIDTH + 20) {
    const thick = 0.5 + 0.5 * density(x / WIDTH);
    const roll = next();
    if (roll < 0.05 * (1 - thick) + 0.01) {
      // A gap: bare ridge, with low scrub along it.
      const end = x + 14 + next() * 36;
      while (x < end) {
        const w = 4 + next() * 6;
        const tip = x + w / 2;
        x += w;
        d += `Q${f(tip)} ${f(y(tip) - 0.5 - next() * 1.5)} ${f(x)} ${f(y(x) + 0.5)}`;
      }
    } else if (roll > 0.965 - 0.03 * thick) {
      // A stand of one to three conifers: pointed, a little taller than the
      // canopy, their sides drawn in slightly like spruce seen from afar.
      const count = 1 + Math.floor(next() * 3);
      for (let i = 0; i < count; i++) {
        const w = 6 + next() * 5;
        const h = 7 + next() * 7 * (0.6 + thick);
        const tip = x + w / 2;
        const base = Math.max(y(x), y(x + w)) - 1;
        d += `Q${f(x + w * 0.3)} ${f(base - h * 0.45)} ${f(tip)} ${f(base - h)}`;
        x += w;
        d += `Q${f(x - w * 0.3)} ${f(base - h * 0.45)} ${f(x)} ${f(y(x) + 1)}`;
      }
    } else {
      // A hardwood crown: rounded, its size following how thick the woods are.
      const w = 3 + next() * (3 + 10 * thick);
      const h = 1.5 + next() * (2 + 6 * thick);
      const tip = x + w / 2;
      x += w;
      d += `Q${f(tip)} ${f(y(tip) - h * 1.6)} ${f(x)} ${f(y(x) + 1)}`;
    }
  }
  return `${d}L${f(x)} ${HEIGHT}Z`;
}

const drawn = layers.map((layer) => {
  const line = ridgeLine(layer);
  const points = [];
  for (let x = -24; x <= WIDTH + 24; x += layer.step) {
    points.push([x, layer.top - line(x / WIDTH) * layer.amp]);
  }
  return {
    name: layer.name,
    d: layer.trees ? treePath(line, layer) : smoothPath(points),
    // How high this ridge reaches, for its colour gradient and for the haze
    // that pools in the valleys behind the next ridge.
    crest: round(Math.min(...points.map(([, y]) => y))),
    base: layer.top,
  };
});

for (const layer of layers) {
  const line = ridgeLine(layer);
  for (let x = 0; x < LOW_ZONE.x; x += 4) {
    const crest = layer.top - line(x / WIDTH) * layer.amp;
    if (crest < LOW_ZONE.y) {
      throw new Error(
        `${layer.name} rises to y ${Math.round(crest)} at x ${x}, into the hero text`,
      );
    }
  }
}

const source = `// Generated by scripts/generate_ridges.mjs. Do not edit by hand: change the
// layers there and run it again.
import type { SanityBeerColor } from "@/lib/sanity/sanity.types";

export interface RidgePath {
  /** The beer colour this ridge is painted in. */
  name: SanityBeerColor;
  /** The silhouette, closed down to the bottom of the view box. */
  d: string;
  /** The ridge's highest point, as a y (the view box's y grows downwards). */
  crest: number;
  /** The ridge's base line. */
  base: number;
}

export const RIDGE_VIEW_BOX = { width: ${WIDTH}, height: ${HEIGHT} } as const;

/** Far (pale) to near (black). */
export const ridgePaths: readonly RidgePath[] = ${JSON.stringify(drawn, null, 2)};
`;

const out = fileURLToPath(
  new URL("../components/ridges/ridge_paths.ts", import.meta.url),
);
writeFileSync(out, source);
console.log(`wrote ${out} (${source.length} bytes)`);
