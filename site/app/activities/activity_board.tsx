"use client";

import Link from "next/link";
import { useState } from "react";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { StandingSchedule } from "@/components/standing_schedule";
import { H2 } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { containerStyle } from "@/components/section";
import {
  groupByYear,
  type Activity,
  type ActivityKind,
  type ActivityPlan,
} from "@/lib/activities";
import { DISCORD_INVITE_URL } from "@/lib/club";
import { formatEasternDateTime } from "@/lib/dates";
import type { SanityEvent } from "@/lib/sanity/sanity.types";
import { cn } from "@/lib/utils";
import { breakMessageFor } from "./break_message";
import { Linkified } from "./linkified";
import { Timeline } from "./timeline";

type Filter = "all" | ActivityKind;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "event", label: "Events" },
  { value: "brew", label: "Recipes" },
];

function keep(filter: Filter) {
  return (activity: Activity) => filter === "all" || activity.kind === filter;
}

/**
 * Everything on the club's calendar, coming up and gone by, with one filter
 * over both.
 */
export function ActivityBoard({ plan }: { plan: ActivityPlan }) {
  const [filter, setFilter] = useState<Filter>("all");

  const next = filter === "brew" ? undefined : plan.next;
  const upcoming = plan.upcoming
    .filter(keep(filter))
    .filter(
      (activity) => activity.kind !== "event" || activity.id !== next?._id,
    );
  const past = plan.past.filter(keep(filter));

  return (
    <div className={cn(containerStyle, "pb-24 md:pb-32")}>
      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 border-b border-border pb-6">
        <p id="activity-filter-label" className="text-sm text-muted-foreground">
          Show
        </p>
        <ToggleGroup.Root
          type="single"
          value={filter}
          onValueChange={(value) => value && setFilter(value as Filter)}
          aria-labelledby="activity-filter-label"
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

      <section aria-labelledby="coming-up" className="pt-14 md:pt-20">
        <H2 id="coming-up">Coming up</H2>
        {plan.upcoming.length === 0 ? (
          <NothingScheduled />
        ) : (
          <>
            {next && <NextEvent event={next} />}
            {upcoming.length > 0 && (
              <div className="mt-12">
                <Timeline years={groupByYear(upcoming)} />
              </div>
            )}
            {!next && upcoming.length === 0 && (
              <Aside>{breakMessageFor(`upcoming-${filter}`)}</Aside>
            )}
          </>
        )}
      </section>

      <section aria-labelledby="past" className="pt-20 md:pt-28">
        <H2 id="past" className="mb-12 md:mb-16">
          Past activities
        </H2>
        {past.length > 0 ? (
          <Timeline years={groupByYear(past)} />
        ) : (
          <Aside>{breakMessageFor(`past-${filter}`)}</Aside>
        )}
      </section>
    </div>
  );
}

function NextEvent({ event }: { event: SanityEvent }) {
  return (
    <article className="mt-8 border-l-2 border-primary pl-6 md:pl-10">
      <p className="text-muted-foreground">Next up</p>
      <h3 className="mt-1 max-w-3xl text-balance font-display text-4xl font-extrabold leading-[0.95] text-foreground md:text-6xl">
        {event.name}
      </h3>
      {event.date && (
        <p className="mt-4 text-xl text-foreground/90">
          <time dateTime={event.date}>{formatEasternDateTime(event.date)}</time>
        </p>
      )}
      {event.location && (
        <p className="mt-1 text-lg text-muted-foreground">{event.location}</p>
      )}
      {event.description && (
        <p className="mt-5 max-w-prose whitespace-pre-line text-pretty text-lg text-foreground/85">
          <Linkified text={event.description} />
        </p>
      )}
    </article>
  );
}

/** Said once, whatever the filter: nothing is on the calendar yet. */
function NothingScheduled() {
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-16">
      <div>
        <p className="text-xl text-foreground/90">
          Nothing on the calendar right now. We still meet every month:
        </p>
        <StandingSchedule className="mt-6" />
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button asChild size="lg">
            <Link href={DISCORD_INVITE_URL}>Ask on Discord</Link>
          </Button>
          <Link
            href="/contact"
            className="font-medium text-foreground underline decoration-primary/70 underline-offset-4 hover:text-primary"
          >
            Or contact us
          </Link>
        </div>
      </div>
      <Aside>{breakMessageFor("upcoming")}</Aside>
    </div>
  );
}

/** A wry line about what the club is up to instead. */
function Aside({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-8 max-w-md text-lg text-muted-foreground">
      <span className="text-foreground/70">
        Meanwhile, we&apos;re probably:{" "}
      </span>
      <span className="italic text-foreground">{children}.</span>
    </p>
  );
}
