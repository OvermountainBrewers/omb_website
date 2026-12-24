import { easternWallTime } from "./gallery/eastern_time.ts";
import type { SanityBrew, SanityEvent } from "./sanity/sanity.types";

/// One thing on the club's calendar: a meeting or other event, or a brew.
/// `at` is the moment that places it on the calendar: an event's date, a
/// brew's end date (a brew is "upcoming" until it is finished).
export type Activity =
  | { kind: "event"; id: string; at: string; event: SanityEvent }
  | { kind: "brew"; id: string; at: string; brew: SanityBrew };

export type ActivityKind = Activity["kind"];

export interface ActivityPlan {
  /// The soonest event that has not happened yet. Brews are never "next".
  next?: SanityEvent;
  /// Everything still to come, soonest first.
  upcoming: Activity[];
  /// Everything already over, newest first.
  past: Activity[];
}

/// Events without a date are left out: there is nowhere to put them on a
/// calendar, and a draft without one should not show up as "coming soon".
function toActivities(
  events: readonly SanityEvent[],
  brews: readonly SanityBrew[],
): Activity[] {
  const fromEvents = events.flatMap((event): Activity[] =>
    event.date ? [{ kind: "event", id: event._id, at: event.date, event }] : [],
  );
  const fromBrews = brews.flatMap((brew): Activity[] =>
    brew.brewDates?.endDate
      ? [{ kind: "brew", id: brew._id, at: brew.brewDates.endDate, brew }]
      : [],
  );
  return [...fromEvents, ...fromBrews];
}

/// Splits the calendar at `now` (milliseconds since 1970). Something at
/// exactly `now` counts as upcoming.
export function planActivities(
  {
    events = [],
    brews = [],
  }: {
    events?: readonly SanityEvent[];
    brews?: readonly SanityBrew[];
  },
  now: number,
): ActivityPlan {
  const all = toActivities(events, brews).sort(
    (a, b) => Date.parse(a.at) - Date.parse(b.at),
  );
  const upcoming = all.filter((activity) => Date.parse(activity.at) >= now);
  const past = all
    .filter((activity) => Date.parse(activity.at) < now)
    .reverse();
  const nextActivity = upcoming.find((activity) => activity.kind === "event");
  return {
    next: nextActivity?.kind === "event" ? nextActivity.event : undefined,
    upcoming,
    past,
  };
}

export interface ActivityYear {
  year: number;
  activities: Activity[];
}

/// Groups activities by their year in Eastern time, keeping their order.
export function groupByYear(activities: readonly Activity[]): ActivityYear[] {
  const years: ActivityYear[] = [];
  for (const activity of activities) {
    const year = easternWallTime(Date.parse(activity.at)).year;
    const last = years.at(-1);
    if (last?.year === year) last.activities.push(activity);
    else years.push({ year, activities: [activity] });
  }
  return years;
}
