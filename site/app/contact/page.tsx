import { PageHeader } from "@/components/page_header";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { DISCORD_INVITE_URL, MEETING_SCHEDULE } from "@/lib/club";
import { CLUB_EMAIL } from "@/lib/contact";
import { pageMetadata } from "@/lib/metadata";
import { ContactForm } from "./contact_form";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Get in touch with Overmountain Brewers: send a message, join the club's Discord, or come to a meeting in Abingdon, Virginia.",
  path: "/contact",
});

export default function Page() {
  return (
    <main>
      <PageHeader
        title="Contact"
        intro={
          <p className="text-balance">
            Questions about the club, a meeting or a brew? Send us a note and
            one of us will write back.
          </p>
        }
      />
      <Section labelledBy="message-title" className="pt-8 md:pt-0">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-24">
          <div>
            <h2 id="message-title" className="sr-only">
              Send a message
            </h2>
            <ContactForm />
          </div>
          <OtherWays />
        </div>
      </Section>
    </main>
  );
}

/** Beside the form: where else to find the club, most immediate first. */
function OtherWays() {
  return (
    <aside aria-labelledby="other-ways-title">
      <h2
        id="other-ways-title"
        className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl"
      >
        Other ways to reach us
      </h2>
      <dl className="mt-8 border-t border-border">
        <div className="border-b border-border py-6">
          <dt className="font-medium text-foreground">Discord</dt>
          <dd className="mt-1 text-muted-foreground">
            Where members talk between meetings. Say hello.
          </dd>
          <dd className="mt-4">
            <Button asChild variant="outline">
              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Join our Discord
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </dd>
        </div>
        <div className="border-b border-border py-6">
          <dt className="font-medium text-foreground">Email</dt>
          <dd className="mt-1">
            <a
              href={`mailto:${CLUB_EMAIL}`}
              className="text-muted-foreground underline decoration-primary/70 underline-offset-4 hover:text-primary"
            >
              {CLUB_EMAIL}
            </a>
          </dd>
        </div>
        <div className="border-b border-border py-6">
          <dt className="font-medium text-foreground">Come to a meeting</dt>
          <dd className="mt-1 text-muted-foreground">
            {MEETING_SCHEDULE.when}. {MEETING_SCHEDULE.where}.
          </dd>
        </div>
      </dl>
    </aside>
  );
}
