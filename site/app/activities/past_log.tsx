"use client";

import { useState } from "react";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { H2 } from "@/components/typography";
import {
  groupByYear,
  type Activity,
  type ActivityKind,
} from "@/lib/activities";
import { BreakMessage } from "./break_message";
import { Timeline } from "./timeline";

type Filter = "all" | ActivityKind;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "event", label: "Events" },
  { value: "brew", label: "Recipes" },
];

/** Everything the club has done, newest first, filtered by kind. */
export function PastLog({ past }: { past: Activity[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = past.filter(
    (activity) => filter === "all" || activity.kind === filter,
  );

  return (
    <section aria-labelledby="past">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 md:mb-16">
        <H2 id="past">Past activities</H2>
        <ToggleGroup.Root
          type="single"
          value={filter}
          onValueChange={(value) => value && setFilter(value as Filter)}
          aria-label="Show"
          className="inline-flex rounded-md border border-border bg-card p-1"
        >
          {filters.map((option) => (
            <ToggleGroup.Item
              key={option.value}
              value={option.value}
              className="min-h-10 rounded-[5px] px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              {option.label}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>
      {shown.length > 0 ? (
        <Timeline years={groupByYear(shown)} />
      ) : (
        <BreakMessage id={`past-${filter}`} />
      )}
    </section>
  );
}
