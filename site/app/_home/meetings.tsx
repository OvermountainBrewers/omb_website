import { ArrowLink } from "@/components/arrow_link";
import { Section } from "@/components/section";
import { H2, H3 } from "@/components/typography";
import { MEETING_SCHEDULE } from "@/lib/club";
import { formatEasternDateTime } from "@/lib/dates";
import type { SanityEvent } from "@/lib/sanity/sanity.types";

const STEPS = [
  { title: "Say hello", text: "Guests and members check in." },
  {
    title: "Club business",
    text: "What's coming up, and how the club is doing.",
  },
  {
    title: "Learn something",
    text: "A talk or discussion on some part of brewing.",
  },
  {
    title: "Share what you brought",
    text: "Homebrew or a favorite commercial beer, passed around and talked over.",
  },
] as const;

/**
 * When and where the club meets, and what happens once you're there. Shows
 * the next event from the CMS when there is one, and otherwise the standing
 * rule (never a date worked out from it: see MEETING_SCHEDULE).
 */
export function Meetings({ nextEvent }: { nextEvent?: SanityEvent }) {
  return (
    <Section id="meetings" labelledBy="meetings-title">
      <div className="grid gap-14 lg:grid-cols-[5fr_6fr] lg:gap-20">
        <div>
          <H2 id="meetings-title">Come to a meeting</H2>
          {nextEvent ? <NextEvent event={nextEvent} /> : <StandingRule />}
          <p className="mt-10 max-w-md border-l-2 border-primary pl-5 text-lg text-foreground/85">
            New to brewing? Come anyway. Every skill level is welcome.
          </p>
        </div>
        <ol className="border-t border-border">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-border py-6 md:grid-cols-[4.5rem_1fr]"
            >
              <span
                aria-hidden="true"
                className="font-display text-4xl font-bold leading-none text-primary md:text-5xl"
              >
                {index + 1}
              </span>
              <div>
                <H3 className="text-2xl md:text-[1.75rem]">{step.title}</H3>
                <p className="mt-1 text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

function StandingRule() {
  return (
    <div className="mt-8">
      <p className="text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
        {MEETING_SCHEDULE.when}.
      </p>
      <p className="mt-3 max-w-md text-lg text-muted-foreground">
        {MEETING_SCHEDULE.where}.
      </p>
    </div>
  );
}

function NextEvent({ event }: { event: SanityEvent }) {
  return (
    <div className="mt-8">
      <p className="font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
        {event.name}
      </p>
      {event.date && (
        <p className="mt-3 text-lg text-foreground/85">
          <time dateTime={event.date}>{formatEasternDateTime(event.date)}</time>
        </p>
      )}
      {event.location && (
        <p className="mt-1 max-w-md text-lg text-muted-foreground">
          {event.location}
        </p>
      )}
      <ArrowLink href="/activities" className="mt-6">
        All activities
      </ArrowLink>
    </div>
  );
}
