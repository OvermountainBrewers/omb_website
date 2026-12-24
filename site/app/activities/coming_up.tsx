import Link from "next/link";
import { StandingSchedule } from "@/components/standing_schedule";
import { H2 } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { groupByYear, type ActivityPlan } from "@/lib/activities";
import { DISCORD_INVITE_URL } from "@/lib/club";
import { formatEasternDateTime } from "@/lib/dates";
import type { SanityEvent } from "@/lib/sanity/sanity.types";
import { BreakMessage } from "./break_message";
import { Linkified } from "./linkified";
import { Timeline } from "./timeline";

/** The next event large, then anything else still to come. */
export function ComingUp({ plan }: { plan: ActivityPlan }) {
  const { next } = plan;
  const rest = plan.upcoming.filter(
    (activity) => activity.kind !== "event" || activity.id !== next?._id,
  );

  return (
    <section aria-labelledby="coming-up">
      <H2 id="coming-up">Coming up</H2>
      {plan.upcoming.length === 0 && <NothingScheduled />}
      {next && <NextEvent event={next} />}
      {rest.length > 0 && (
        <div className="mt-12">
          <Timeline years={groupByYear(rest)} />
        </div>
      )}
    </section>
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

/** Said once: nothing is on the calendar, but the club still meets. */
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
      <BreakMessage id="upcoming" />
    </div>
  );
}
