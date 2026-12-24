import { Metadata } from "next";
import { getResources } from "@/lib/sanity/sanity.endpoints";
import { PageHeader } from "@/components/page_header";
import { RowList } from "@/components/row_list";
import { Section } from "@/components/section";
import { H2, P } from "@/components/typography";

export const metadata: Metadata = {
  title: {
    absolute: "Resources | Overmountain Brewers",
  },
  description: "Resources for members",
};

export default async function Page() {
  const maybeResources = await getResources();

  return (
    <main>
      <PageHeader
        title="Resources"
        intro="The links and guides the club keeps for its members."
      />
      {maybeResources === undefined ? (
        <Section className="pt-0 md:pt-0">
          <P>We don&apos;t have any resources available!</P>
        </Section>
      ) : (
        <>
          <Section labelledBy="links-title" className="pt-0 md:pt-0">
            <H2 id="links-title">Links</H2>
            <RowList
              className="mt-8"
              rows={maybeResources.links.map((link) => ({
                href: link.url,
                title: link.name,
                description: link.url,
              }))}
            />
          </Section>
          <Section labelledBy="downloads-title" className="pt-0 md:pt-0">
            <H2 id="downloads-title">Downloads</H2>
            <RowList
              className="mt-8"
              rows={maybeResources.resources.map((resource) => ({
                href: `${resource.fileUrl}?dl=`,
                title: resource.name ?? "Download",
                description: resource.description,
              }))}
            />
          </Section>
        </>
      )}
    </main>
  );
}
