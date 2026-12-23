import type { SanityBrewReading } from "@/lib/sanity/sanity.types";

/** A closed interval. `min === max` is a single value. */
export interface Span {
  min: number;
  max: number;
}

/** A reading with its required numbers present and its spans in order. */
export interface Reading {
  label: string;
  unit?: string;
  decimals: number;
  target: Span;
  actual: Span;
  estimated: boolean;
}

export type ReadingStatus = "on" | "below" | "above" | "partly";

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

function toSpan(min: unknown, max: unknown): Span | null {
  if (!isNumber(min)) return null;
  const upper = isNumber(max) ? max : min;
  // Studio rejects max < min, but drafts can still hold one: swap rather than draw a negative band.
  return { min: Math.min(min, upper), max: Math.max(min, upper) };
}

/**
 * Turns a CMS reading into a drawable one, or null when a draft lacks the
 * label or a required number.
 */
export function toReading(raw: SanityBrewReading | undefined): Reading | null {
  if (!raw?.label?.trim()) return null;
  const target = toSpan(raw.targetMin, raw.targetMax);
  const actual = toSpan(raw.actualMin, raw.actualMax);
  if (!target || !actual) return null;
  const decimals = isNumber(raw.decimals)
    ? Math.min(3, Math.max(0, Math.round(raw.decimals)))
    : 1;
  return {
    label: raw.label.trim(),
    unit: raw.unit?.trim() || undefined,
    decimals,
    target,
    actual,
    estimated: raw.estimated === true,
  };
}

/** Share of the span added on each side of the values, so no marker sits on the edge. */
export const DOMAIN_PADDING = 0.25;

/**
 * The scale a reading is drawn on: every target and actual value, padded on
 * both sides. A scale over non-negative values never starts below zero.
 */
export function readingDomain({ target, actual }: Reading): Span {
  const min = Math.min(target.min, actual.min);
  const max = Math.max(target.max, actual.max);
  const spread = max - min;
  const pad = spread > 0 ? spread * DOMAIN_PADDING : Math.abs(min) * 0.05 || 1;
  const lower = min >= 0 ? Math.max(0, min - pad) : min - pad;
  return { min: lower, max: max + pad };
}

/** Where `value` sits on `domain`, as a percentage from 0 to 100. */
export function toPercent(value: number, domain: Span): number {
  const width = domain.max - domain.min;
  if (width <= 0) return 50;
  return Math.min(100, Math.max(0, ((value - domain.min) / width) * 100));
}

/** How the actual compares to the target. */
export function readingStatus({ target, actual }: Reading): ReadingStatus {
  if (actual.max < target.min) return "below";
  if (actual.min > target.max) return "above";
  if (actual.min >= target.min && actual.max <= target.max) return "on";
  return "partly";
}

/** `1.050`, `1.050–1.055` for a span, `152 °F` or `5.2%` with a unit. */
export function formatSpan(
  span: Span,
  decimals: number,
  unit?: string,
): string {
  const min = span.min.toFixed(decimals);
  const max = span.max.toFixed(decimals);
  const value = min === max ? min : `${min}–${max}`;
  if (!unit) return value;
  // A percent sign sits against the number; other units take a space (152 °F).
  return unit === "%" ? `${value}%` : `${value} ${unit}`;
}
