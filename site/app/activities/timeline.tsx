import { formatEasternMonthDay } from "@/lib/dates";
import type { Activity, ActivityYear } from "@/lib/activities";
import { BrewSheet } from "./brew_sheet";
import { Linkified } from "./linkified";

/**
 * Activities by year: the year large in a left column (it stays in view while
 * its entries scroll past, from lg), the entries on a rule beside it.
 */
export function Timeline({ years }: { years: ActivityYear[] }) {
  return (
    <div className="space-y-16 md:space-y-20">
      {years.map(({ year, items: activities }) => (
        <section
          key={year}
          aria-labelledby={`year-${year}`}
          className="grid gap-6 lg:grid-cols-[13rem_1fr] lg:gap-12"
        >
          <div>
            <h3
              id={`year-${year}`}
              className="font-display text-7xl font-extrabold leading-none tabular-nums text-primary md:text-8xl lg:sticky lg:top-28"
            >
              {year}
            </h3>
          </div>
          <ol className="border-l border-border">
            {activities.map((activity) => (
              <li
                key={`${activity.kind}-${activity.id}`}
                className="relative pb-12 pl-5 last:pb-0 md:pl-10"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[7px] top-1 size-[13px] rounded-full border-[3px] border-background bg-primary"
                />
                <Entry activity={activity} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Entry({ activity }: { activity: Activity }) {
  const date = (
    <p className="text-sm font-medium tabular-nums text-muted-foreground">
      <time dateTime={activity.at}>{formatEasternMonthDay(activity.at)}</time>
    </p>
  );

  if (activity.kind === "brew") {
    return (
      <>
        {date}
        <div className="mt-3">
          <BrewSheet brew={activity.brew} />
        </div>
      </>
    );
  }

  const { event } = activity;
  return (
    <>
      {date}
      {event.name && (
        <h4 className="mt-1 text-balance font-display text-2xl font-bold leading-tight text-foreground md:text-3xl">
          {event.name}
        </h4>
      )}
      {event.location && (
        <p className="mt-1 text-muted-foreground">{event.location}</p>
      )}
      {event.description && (
        <p className="mt-3 max-w-prose whitespace-pre-line text-pretty text-foreground/85">
          <Linkified text={event.description} />
        </p>
      )}
    </>
  );
}
