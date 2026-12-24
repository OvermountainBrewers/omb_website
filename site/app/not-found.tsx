import { Metadata } from "next";
import { PageHeader } from "@/components/page_header";
import { RowList } from "@/components/row_list";
import { Section } from "@/components/section";
import { SITE_NAME } from "@/lib/metadata";

export const metadata: Metadata = {
  title: { absolute: `Page Not Found | ${SITE_NAME}` },
};

const ONWARD = [
  { href: "/", title: "Home", description: "Start again from the front page." },
  {
    href: "/members",
    title: "Members",
    description: "The officers and everyone who brews with us.",
  },
  {
    href: "/meeting-minutes",
    title: "Meeting Minutes",
    description: "Notes from every meeting, by year.",
  },
  {
    href: "/contact",
    title: "Contact",
    description: "Looking for something? Ask us.",
  },
];

// Without this file Next renders its built-in 404, whose inline styles fight
// the site theme: under Tailwind 3 its black text sat on our dark background
// (invisible), and under Tailwind 4's cascade layers its white body wins.
export default function NotFound() {
  return (
    <main>
      <PageHeader
        title="Nothing on tap here."
        intro={
          <p className="text-balance">
            This page has been drunk dry, or it was never brewed. The link may
            have moved or picked up a typo.
          </p>
        }
      />
      <Section labelledBy="onward-title" className="pt-8 md:pt-0">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-24">
          <EmptyPint className="mx-auto h-48 w-auto md:h-64 lg:h-80" />
          <div>
            <h2
              id="onward-title"
              className="mb-6 font-display text-3xl font-bold leading-tight text-foreground md:text-4xl"
            >
              Here&apos;s what is pouring
            </h2>
            <RowList rows={ONWARD} />
          </div>
        </div>
      </Section>
    </main>
  );
}

/**
 * An empty pint glass: foam lacing on the walls where the beer went down, and
 * the last of it in the bottom. Drawing only, so hidden from screen readers.
 */
function EmptyPint({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 280"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* The last mouthful, in the bottom of the glass. */}
      <path
        d="M51 246 L149 246 L147 262 Q146 268 139 268 L61 268 Q54 268 53 262 Z"
        fill="var(--beer-amber)"
      />
      <path d="M51 246 L149 246" stroke="var(--beer-pale)" strokeWidth="3" />
      {/* Lacing: a ring of foam left on the glass at each sip. */}
      <g
        fill="none"
        stroke="var(--beer-pale)"
        strokeLinecap="round"
        strokeWidth="2.5"
        opacity="0.45"
      >
        <path d="M38 70 Q60 78 82 71 T126 72 T163 69" />
        <path d="M42 122 Q64 116 90 123 T136 120 T159 122" />
        <path d="M46 176 Q70 183 96 176 T140 178 T154 175" />
        <path d="M49 214 Q72 209 100 215 T151 212" />
      </g>
      {/* The glass: a nonic pint, wide at the rim, with its bulge near the top. */}
      <path
        d="M26 18 L174 18 L168 54 Q172 64 166 74 L150 258 Q148 272 136 272 L64 272 Q52 272 50 258 L34 74 Q28 64 32 54 Z"
        fill="hsl(var(--foreground) / 0.04)"
        stroke="hsl(var(--foreground) / 0.55)"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      {/* A highlight down the glass. */}
      <path
        d="M154 86 L142 232"
        stroke="hsl(var(--foreground) / 0.25)"
        strokeLinecap="round"
        strokeWidth="4"
      />
    </svg>
  );
}
