import { MEETING_SCHEDULE } from "@/lib/club";

/**
 * When and where the club meets, as the standing rule: the "when" large, the
 * "where" beneath it. Never a date worked out from the rule (see
 * MEETING_SCHEDULE). Used wherever a page invites someone to a meeting.
 */
export function StandingSchedule({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className="text-balance font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
        {MEETING_SCHEDULE.when}.
      </p>
      <p className="mt-3 max-w-md text-lg text-muted-foreground">
        {MEETING_SCHEDULE.where}.
      </p>
    </div>
  );
}
