import { RowList } from "@/components/row_list";
import { Section } from "@/components/section";
import { H2 } from "@/components/typography";

const ROWS = [
  {
    href: "/members",
    title: "Members",
    description: "See who's part of the club.",
  },
  {
    href: "/activities",
    title: "Activities",
    description: "Join us at our next event, or see what we've been up to.",
  },
  {
    href: "/meeting-minutes",
    title: "Meeting Minutes",
    description: "Missed the last meeting? Read the notes.",
  },
  {
    href: "/resources",
    title: "Resources",
    description: "The links and guides the club keeps for its members.",
  },
];

/** The rest of the site, one line each. */
export function Elsewhere() {
  return (
    <Section labelledBy="elsewhere-title" className="pt-0 md:pt-0">
      <H2 id="elsewhere-title">Around the club</H2>
      <RowList rows={ROWS} className="mt-10" />
    </Section>
  );
}
