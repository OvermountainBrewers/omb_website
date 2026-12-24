import type { CSSProperties } from "react";
import type { SanityBrewReadings } from "@/lib/sanity/sanity.types";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./block_frame";
import {
  formatSpan,
  readingDomain,
  readingStatus,
  toPercent,
  toReading,
  type Reading,
  type ReadingStatus,
  type Span,
} from "./readings_scale";

const statusLabels: Record<ReadingStatus, string> = {
  on: "On target",
  partly: "Partly on target",
  below: "Below target",
  above: "Above target",
};

/** Each status in its own colour, always beside its label. */
const statusStyles: Record<ReadingStatus, string> = {
  on: "text-club-green-light",
  partly: "text-beer-gold",
  below: "text-primary",
  above: "text-primary",
};

/** Left edge and width of a span on the scale, as CSS custom properties. */
function spanStyle(span: Span, domain: Span): CSSProperties {
  const left = toPercent(span.min, domain);
  const right = toPercent(span.max, domain);
  return {
    "--from": `${left}%`,
    "--size": `${right - left}%`,
  } as CSSProperties;
}

/** The scale itself: decorative, since the numbers are printed above it. */
function Gauge({ reading }: { reading: Reading }) {
  const domain = readingDomain(reading);
  const targetIsPoint = reading.target.min === reading.target.max;
  const actualIsPoint = reading.actual.min === reading.actual.max;
  return (
    <div aria-hidden="true" className="pt-2">
      <div className="relative h-3 rounded-full bg-border">
        {targetIsPoint ? (
          <span
            className="absolute -top-1.5 -bottom-1.5 left-(--from) w-1 -translate-x-1/2 rounded-full bg-beer-pale"
            style={spanStyle(reading.target, domain)}
          />
        ) : (
          <span
            className="absolute inset-y-0 left-(--from) w-(--size) rounded-full border-2 border-beer-pale bg-beer-pale/25"
            style={spanStyle(reading.target, domain)}
          />
        )}
        {actualIsPoint ? (
          <span
            className="story-reading-marker absolute top-1/2 left-(--from) size-5 -translate-1/2 rounded-full border-[3px] border-card bg-primary shadow-md"
            style={spanStyle(reading.actual, domain)}
          />
        ) : (
          <span
            className="story-reading-band absolute top-1/2 left-(--from) h-2 w-(--size) origin-left -translate-y-1/2 rounded-full bg-primary"
            style={spanStyle(reading.actual, domain)}
          />
        )}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>
          {formatSpan({ min: domain.min, max: domain.min }, reading.decimals)}
        </span>
        <span>
          {formatSpan({ min: domain.max, max: domain.max }, reading.decimals)}
        </span>
      </div>
    </div>
  );
}

function ReadingItem({ reading }: { reading: Reading }) {
  const status = readingStatus(reading);
  return (
    <li className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-semibold text-foreground">{reading.label}</p>
        <p
          className={cn(
            "flex items-center gap-2 text-sm font-medium",
            statusStyles[status],
          )}
        >
          <span aria-hidden="true" className="size-2 rounded-full bg-current" />
          {statusLabels[status]}
        </p>
      </div>
      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums">
        <div className="flex items-center gap-2">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <span
              aria-hidden="true"
              className="h-3 w-4 rounded-full border-2 border-beer-pale bg-beer-pale/25"
            />
            Target
          </dt>
          <dd className="font-semibold text-foreground">
            {formatSpan(reading.target, reading.decimals, reading.unit)}
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-3 rounded-full bg-primary"
            />
            {reading.estimated ? "Likely" : "Actual"}
          </dt>
          <dd className="font-semibold text-foreground">
            {formatSpan(reading.actual, reading.decimals, reading.unit)}
          </dd>
        </div>
      </dl>
      <Gauge reading={reading} />
    </li>
  );
}

/** Target vs actual: what the recipe asked for and what brew day delivered. */
export function BrewReadings({ value }: { value: SanityBrewReadings }) {
  // Drafts can hold readings without a label or a number: skip those.
  const readings = (value.readings ?? []).flatMap((raw, index) => {
    const reading = toReading(raw);
    return reading ? [{ key: raw?._key ?? String(index), reading }] : [];
  });
  if (readings.length === 0) return null;
  return (
    <BlockFrame kind="Target vs actual" title={value.title}>
      <ul role="list" className="story-readings flex flex-col gap-8">
        {readings.map(({ key, reading }) => (
          <ReadingItem key={key} reading={reading} />
        ))}
      </ul>
      {value.note?.trim() && (
        <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/80">
          {value.note}
        </p>
      )}
    </BlockFrame>
  );
}
