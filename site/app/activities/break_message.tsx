import { cn } from "@/lib/utils";

/// What the club is probably up to when there is nothing to show. Picked by a
/// stable key, not at random: this renders on a prerendered page, so a random
/// pick would differ between server and browser (a hydration mismatch).
const breakMessages = [
  "Fermenting new ideas",
  "Cleaning our carboys",
  "Waiting for the yeast to wake up",
  "Stuck in a mash tun, send help!",
  "Gone grain shopping",
  "Testing samples... extensively",
  "Calculating IBUs in our sleep",
  "Debating hops vs. malt... again",
  "Calibrating our hydrometers... with beer",
  "Teaching our pets to brew (not going well)",
  "Organizing our hop collection alphabetically",
  "Writing tasting notes in beer-speak",
  "Converting recipes to metric... and back",
  "Explaining to visitors why we have so many buckets",
  "Naming our fermenters after famous brewers",
  "Practicing our pour technique",
  "Researching historical brewing methods",
  "Cleaning. Always cleaning. Forever cleaning.",
  "Trying to decode our old brewing notes",
  "Building the perfect brew station (v3.0)",
];

function breakMessageFor(key: string): string {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return breakMessages[hash % breakMessages.length];
}

/** A wry line about what the club is up to instead, for an empty spot. */
export function BreakMessage({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  return (
    <p className={cn("max-w-md text-lg text-muted-foreground", className)}>
      <span className="text-foreground/70">
        Meanwhile, we&apos;re probably:{" "}
      </span>
      <span className="italic text-foreground">{breakMessageFor(id)}.</span>
    </p>
  );
}
