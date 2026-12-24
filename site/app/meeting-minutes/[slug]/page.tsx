import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MemberPortrait } from "@/components/member_portrait";
import { PageHeader } from "@/components/page_header";
import { ReadingLayout } from "@/components/reading_layout";
import { Section } from "@/components/section";
import StyledText from "@/components/styled_text";
import { formatEasternDate } from "@/lib/dates";
import { neighbors } from "@/lib/meeting_minutes";
import { pageMetadata } from "@/lib/metadata";
import {
  getMeetingMinutes,
  getMeetingMinutesBySlug,
  getMeetingMinutesSlugs,
} from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";

interface MeetingMinutesPageProps {
  // Next 15+ passes route params as a Promise.
  params: Promise<{
    slug: string;
  }>;
}

type Minutes = Awaited<ReturnType<typeof getMeetingMinutes>>[number];

/** Forgives common URL mistakes: doubled or leading and trailing slashes. */
async function slugFrom(params: MeetingMinutesPageProps["params"]) {
  const { slug } = await params;
  return slug.replace(/\/+/g, "/").replace(/^\/|\/$/g, "");
}

export async function generateMetadata({
  params,
}: MeetingMinutesPageProps): Promise<Metadata> {
  const slug = await slugFrom(params);
  const minutes = await getMeetingMinutesBySlug(slug);
  if (!minutes) return {};
  const { title, meetingDate } = minutes;
  return pageMetadata({
    title: title ?? "Meeting Minutes",
    description: meetingDate
      ? `Minutes from the Overmountain Brewers meeting on ${formatEasternDate(meetingDate)}.`
      : "Minutes from an Overmountain Brewers meeting.",
    path: `/meeting-minutes/${slug}`,
  });
}

export default async function MeetingMinutesPage({
  params,
}: MeetingMinutesPageProps) {
  const slug = await slugFrom(params);
  const [minutes, all] = await Promise.all([
    getMeetingMinutesBySlug(slug),
    getMeetingMinutes(),
  ]);

  if (!minutes) {
    notFound();
  }

  const { sharedTastings, meetingNotes, title } = minutes;
  const hasTastings = hasText(sharedTastings);
  const hasNotes = hasText(meetingNotes);

  return (
    <main>
      <PageHeader
        title={title ?? "Meeting Minutes"}
        intro={<Byline minutes={minutes} />}
      />
      <Section className="pt-8 md:pt-0">
        <ReadingLayout footer={<ReadOn {...neighbors(all, minutes.slug)} />}>
          {hasTastings && (
            <>
              <h2>Tastings</h2>
              {StyledText({ value: sharedTastings! })}
            </>
          )}
          {hasNotes && (
            <>
              <h2>Meeting notes</h2>
              {StyledText({ value: meetingNotes! })}
            </>
          )}
          {!hasTastings && !hasNotes && (
            <p>The notes from this meeting haven&apos;t been written up yet.</p>
          )}
        </ReadingLayout>
      </Section>
    </main>
  );
}

/** Whether rich text has any words in it: editors leave empty paragraphs. */
function hasText(blocks: Minutes["sharedTastings"]) {
  return (blocks ?? []).some((block) => {
    const children = (block as { children?: { text?: string }[] }).children;
    return block._type !== "block" || children?.some((c) => c.text?.trim());
  });
}

/** When the meeting was, and who took the notes, with their face. */
function Byline({ minutes }: { minutes: Minutes }) {
  const { meetingDate, author } = minutes;
  if (!meetingDate && !author?.name) return null;
  return (
    <div className="flex items-center gap-4">
      {author?.name && (
        <MemberPortrait
          name={author.name}
          picture={author.picture}
          className="size-12 shrink-0 rounded-full"
          sizes="48px"
        />
      )}
      <p className="text-base leading-snug md:text-lg">
        {meetingDate && (
          <time dateTime={meetingDate} className="block text-foreground">
            {formatEasternDate(meetingDate)}
          </time>
        )}
        {author?.name && <span className="block">Notes by {author.name}</span>}
      </p>
    </div>
  );
}

/** The meetings either side, and the way back to them all. */
function ReadOn({ older, newer }: { older?: Minutes; newer?: Minutes }) {
  return (
    <nav aria-label="More meeting minutes" className="border-t border-border">
      {(older || newer) && (
        <div className="grid divide-y divide-border border-b border-border sm:grid-cols-2 sm:divide-y-0">
          {older && <Neighbor minutes={older} direction="older" />}
          {newer && <Neighbor minutes={newer} direction="newer" />}
        </div>
      )}
      <Link
        href="/meeting-minutes"
        className="mt-6 inline-flex items-center gap-2 font-medium text-primary underline-offset-4 hover:underline"
      >
        All meeting minutes
      </Link>
    </nav>
  );
}

function Neighbor({
  minutes,
  direction,
}: {
  minutes: Minutes;
  direction: "older" | "newer";
}) {
  const newer = direction === "newer";
  const Arrow = newer ? ArrowRight : ArrowLeft;
  return (
    <Link
      href={`/meeting-minutes/${minutes.slug}`}
      className={cn(
        "group flex flex-col gap-1 py-6 transition-colors hover:bg-card sm:-mx-3 sm:px-3",
        newer && "sm:col-start-2 sm:items-end sm:text-right",
      )}
    >
      <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        {!newer && (
          <Arrow
            aria-hidden="true"
            className="size-4 text-primary transition-transform motion-safe:group-hover:-translate-x-1"
          />
        )}
        {newer ? "Next meeting" : "Previous meeting"}
        {newer && (
          <Arrow
            aria-hidden="true"
            className="size-4 text-primary transition-transform motion-safe:group-hover:translate-x-1"
          />
        )}
      </span>
      <span className="font-display text-2xl font-bold leading-tight text-foreground transition-colors group-hover:text-primary">
        {minutes.title ??
          (minutes.meetingDate
            ? formatEasternDate(minutes.meetingDate)
            : "Meeting minutes")}
      </span>
    </Link>
  );
}

// The function should return an array of objects, where each object has a `slug` property.
export const generateStaticParams = getMeetingMinutesSlugs;
