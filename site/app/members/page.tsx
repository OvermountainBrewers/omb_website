import { Fragment, type CSSProperties } from "react";
import { Award } from "lucide-react";
import { MemberPortrait } from "@/components/member_portrait";
import { PageHeader } from "@/components/page_header";
import { Section } from "@/components/section";
import { H2, P } from "@/components/typography";
import { BADGE_LABELS, groupMembers } from "@/lib/members";
import { pageMetadata } from "@/lib/metadata";
import { getAllMembers, type Member } from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Members",
  description:
    "The officers and members of Overmountain Brewers, the homebrew club in Abingdon, Virginia.",
  path: "/members",
});

export default async function Page() {
  const { officers, others } = groupMembers(await getAllMembers());

  return (
    <main>
      <PageHeader
        title="Members"
        intro={
          <p className="text-balance">
            The officers who keep the club running, and the members who keep it
            brewing.
          </p>
        }
      />
      {officers.length > 0 && (
        <Section labelledBy="officers-title" className="pt-0 md:pt-0">
          <H2 id="officers-title" className="max-md:pt-4">Officers</H2>
          <Officers officers={officers} />
        </Section>
      )}
      {others.length > 0 && (
        <Section labelledBy="members-title" className="pt-0 md:pt-0">
          <H2 id="members-title">Club members</H2>
          <Roster members={others} />
        </Section>
      )}
      {officers.length + others.length === 0 && (
        <Section className="pt-0 md:pt-0">
          <P>The member list is being updated. Check back soon.</P>
        </Section>
      )}
    </main>
  );
}

/**
 * Where an officer sits, so the last row never has a hole:
 * - phones, two up: with an odd count the first (the president) takes the row.
 * - md, a six-column grid of thirds and halves: a leftover of two shares a
 *   row in halves, a leftover of one pairs up with the next in halves.
 * - lg: everyone in one row while there are six or fewer, else as md.
 */
function officerPlace(index: number, count: number) {
  const phoneWide = count % 2 === 1 && index === 0;
  const phone = phoneWide ? "col-span-2" : "col-span-1";
  const halves = count % 3 === 2 ? 2 : count % 3 === 1 && count > 1 ? 4 : 0;
  const md =
    count === 1
      ? "md:col-span-3"
      : index < halves
        ? "md:col-span-3"
        : "md:col-span-2";
  return { className: cn(phone, md, count <= 6 && "lg:col-span-1"), phoneWide };
}

function Officers({ officers }: { officers: Member[] }) {
  const oneRow = officers.length <= 6;
  return (
    <ul
      className={cn(
        "mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-6 md:gap-x-6 md:gap-y-14",
        oneRow && "lg:grid-cols-[repeat(var(--officers),minmax(0,1fr))]",
      )}
      style={{ "--officers": officers.length } as CSSProperties}
    >
      {officers.map((officer, index) => {
        const { className, phoneWide } = officerPlace(index, officers.length);
        return (
          <li key={officer.name} className={className}>
            <MemberPortrait
              name={officer.name}
              picture={officer.picture}
              className={cn(
                "aspect-[4/5] w-full rounded-sm",
                phoneWide && "max-md:aspect-[4/3]",
              )}
              sizes={
                oneRow
                  ? "(min-width: 1024px) 20vw, (min-width: 768px) 50vw, 100vw"
                  : "(min-width: 768px) 50vw, 100vw"
              }
            />
            <p className="mt-4 text-sm font-medium text-primary">
              {officer.officerPosition}
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold leading-tight text-foreground md:text-[1.75rem]">
              {officer.name}
            </h3>
            <MemberDetails member={officer} className="mt-2" />
          </li>
        );
      })}
    </ul>
  );
}

/** Everyone else: a ruled roster, compact whether there are three or thirty. */
function Roster({ members }: { members: Member[] }) {
  return (
    <ul className="mt-10 border-t border-border">
      {members.map((member) => (
        <li
          key={member.name}
          className="grid grid-cols-[3.5rem_1fr] items-center gap-x-5 border-b border-border py-5 md:grid-cols-[4rem_minmax(14rem,26rem)_1fr] md:gap-x-8"
        >
          <MemberPortrait
            name={member.name}
            picture={member.picture}
            className="aspect-square w-full rounded-full"
            sizes="64px"
          />
          <h3 className="font-display text-2xl font-bold leading-tight text-foreground md:text-3xl">
            {member.name}
          </h3>
          <MemberDetails
            member={member}
            className="col-start-2 mt-1 md:col-start-3 md:mt-0"
          />
        </li>
      ))}
    </ul>
  );
}

/**
 * A member's favorite brew and badges. BJCP Certification is earned by exam,
 * so it is the one that stands out; the rest are a quiet line.
 */
function MemberDetails({
  member,
  className,
}: {
  member: Member;
  className?: string;
}) {
  const badges = member.badges ?? [];
  const certified = badges.includes("bjcpCertified");
  const quiet = badges
    .filter((badge) => badge !== "bjcpCertified")
    .map((badge) => BADGE_LABELS[badge] ?? badge);
  if (!member.favoriteBrew && !badges.length) return null;

  return (
    <div className={cn("space-y-1.5 text-sm", className)}>
      {member.favoriteBrew && (
        <p className="text-foreground/85">
          <span className="text-muted-foreground">Favorite brew: </span>
          {member.favoriteBrew}
        </p>
      )}
      {certified && (
        <p className="inline-flex items-center gap-1.5 font-semibold text-beer-gold">
          <Award aria-hidden="true" className="size-4 shrink-0" />
          {BADGE_LABELS.bjcpCertified}
        </p>
      )}
      {quiet.length > 0 && (
        <p className="text-muted-foreground">
          {quiet.map((label, index) => (
            <Fragment key={label}>
              {index > 0 && " · "}
              <span className="whitespace-nowrap">{label}</span>
            </Fragment>
          ))}
        </p>
      )}
    </div>
  );
}
