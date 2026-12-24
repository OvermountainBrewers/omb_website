import { ArrowLink } from "@/components/arrow_link";
import { PageHeader } from "@/components/page_header";
import { Section } from "@/components/section";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Member Favorites",
  description:
    "Beers, breweries and recipes the members of Overmountain Brewers love. Coming soon.",
  path: "/member-favorites",
});

export default function Page() {
  return (
    <main>
      <PageHeader
        title="Member Favorites"
        intro={<p>We&apos;re still putting this list together.</p>}
      />
      <Section className="pt-8 md:pt-0">
        <ArrowLink href="/members">Meet the members in the meantime</ArrowLink>
      </Section>
    </main>
  );
}
