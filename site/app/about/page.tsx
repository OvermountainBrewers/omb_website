import { ArrowLink } from "@/components/arrow_link";
import { PageHeader } from "@/components/page_header";
import { ReadingLayout } from "@/components/reading_layout";
import { Section } from "@/components/section";
import StyledText from "@/components/styled_text";
import { pageMetadata } from "@/lib/metadata";
import { getAbout } from "@/lib/sanity/sanity.endpoints";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Who Overmountain Brewers are, how a club meeting runs, and where the club came from.",
  path: "/about",
});

export default async function Page() {
  const { body } = await getAbout();

  return (
    <main>
      <PageHeader title="About" />
      <Section className="pt-0 md:pt-0">
        <ReadingLayout footer={<Onward />}>
          {body.length > 0 ? (
            StyledText({ value: body })
          ) : (
            <p>
              We&apos;re rewriting this page. In the meantime, the members page
              shows who we are.
            </p>
          )}
        </ReadingLayout>
      </Section>
    </main>
  );
}

function Onward() {
  return (
    <nav
      aria-label="More about the club"
      className="flex flex-wrap gap-x-10 gap-y-4 border-t border-border pt-8"
    >
      <ArrowLink href="/members">Meet the members</ArrowLink>
      <ArrowLink href="/meeting-minutes">Read the meeting minutes</ArrowLink>
      <ArrowLink href="/contact">Get in touch</ArrowLink>
    </nav>
  );
}
