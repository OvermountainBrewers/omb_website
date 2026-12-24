import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/page_header";
import { Section } from "@/components/section";
import { H2, P } from "@/components/typography";
import { formatEasternDate, formatEasternMonth } from "@/lib/dates";
import { archiveByYear, titleRepeatsDate } from "@/lib/meeting_minutes";
import { pageMetadata } from "@/lib/metadata";
import { getMeetingMinutes } from "@/lib/sanity/sanity.endpoints";

export const metadata = pageMetadata({
  title: "Meeting Minutes",
  description:
    "Notes from Overmountain Brewers club meetings: what was tasted, discussed and decided.",
  path: "/meeting-minutes",
});

/** Minutes from before this site, kept by the club in a spreadsheet. */
const SHEETS_ARCHIVE_URL =
  "https://docs.google.com/spreadsheets/d/1pUzcV2MVy1lp9vWkHeAFMb8aHY23q0AjYnTVvUl6Yuk/edit?usp=drive_link";

type Minutes = Awaited<ReturnType<typeof getMeetingMinutes>>[number];

export default async function Page() {
  const years = archiveByYear(await getMeetingMinutes());

  return (
    <main>
      <PageHeader
        title="Meeting Minutes"
        intro={
          <p className="text-balance">
            What was poured, talked over and decided at each meeting, newest
            first.
          </p>
        }
      />
      <Section className="pt-8 md:pt-0">
        {years.length > 0 ? (
          <div className="space-y-16 md:space-y-20">
            {years.map(({ year, items: minutes }) => (
              <section
                key={year ?? "undated"}
                aria-labelledby={`year-${year ?? "undated"}`}
                className="grid gap-y-6 md:grid-cols-[11rem_1fr] md:gap-x-10 lg:grid-cols-[16rem_1fr]"
              >
                <H2
                  id={`year-${year ?? "undated"}`}
                  className={
                    year
                      ? "text-6xl tabular-nums text-foreground/90 md:sticky md:top-24 md:self-start md:text-7xl lg:text-8xl"
                      : "md:sticky md:top-24 md:self-start"
                  }
                >
                  {year ?? "Undated"}
                </H2>
                <ul className="border-t border-border">
                  {minutes.map((entry) => (
                    <ArchiveRow key={entry._id} minutes={entry} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <P className="max-w-2xl text-lg">
            No minutes have been posted here yet.
          </P>
        )}

        <div className="mt-20 border-t border-border pt-8 md:mt-28 md:grid md:grid-cols-[11rem_1fr] md:gap-x-10 lg:grid-cols-[16rem_1fr]">
          <p className="max-w-xl text-lg text-muted-foreground md:col-start-2">
            Earlier minutes live in the club&apos;s Google Sheets archive.{" "}
            <a
              href={SHEETS_ARCHIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
            >
              Open the archive
              <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </p>
        </div>
      </Section>
    </main>
  );
}

/**
 * One meeting: the month large, then the full date and who took the notes.
 * The title shows only when it says more than the date already does.
 */
function ArchiveRow({ minutes }: { minutes: Minutes }) {
  const { slug, title, meetingDate, author } = minutes;
  const heading = meetingDate ? formatEasternMonth(meetingDate) : title;
  const extraTitle =
    meetingDate && !titleRepeatsDate(title, meetingDate) ? title : undefined;

  return (
    <li className="border-b border-border">
      <Link
        href={`/meeting-minutes/${slug}`}
        className="group grid grid-cols-[1fr_auto] items-center gap-x-6 py-6 transition-colors hover:bg-card md:px-3"
      >
        <div>
          <h3 className="font-display text-3xl font-bold leading-none text-foreground transition-colors group-hover:text-primary md:text-4xl">
            {heading ?? "Meeting minutes"}
          </h3>
          {extraTitle && (
            <p className="mt-2 text-lg text-foreground/85">{extraTitle}</p>
          )}
          {(meetingDate || author?.name) && (
            <p className="mt-2 text-muted-foreground">
              {meetingDate && (
                <time dateTime={meetingDate}>
                  {formatEasternDate(meetingDate)}
                </time>
              )}
              {meetingDate && author?.name && " · "}
              {author?.name}
            </p>
          )}
        </div>
        <ArrowRight
          aria-hidden="true"
          className="size-5 text-primary transition-transform motion-safe:group-hover:translate-x-1"
        />
      </Link>
    </li>
  );
}
