import { Download } from "lucide-react";
import { PageHeader } from "@/components/page_header";
import { RowList } from "@/components/row_list";
import { Section } from "@/components/section";
import { H2, P } from "@/components/typography";
import { pageMetadata } from "@/lib/metadata";
import { fileSummary, siteName } from "@/lib/resources";
import { getResources } from "@/lib/sanity/sanity.endpoints";
import type { SanityResource } from "@/lib/sanity/sanity.types";

export const metadata = pageMetadata({
  title: "Resources",
  description:
    "Links and club documents for Overmountain Brewers members, including the bylaws and the membership application.",
  path: "/resources",
});

export default async function Page() {
  const resources = await getResources();
  const links = resources?.links ?? [];
  const downloads = (resources?.resources ?? []).filter(
    (resource) => resource.fileUrl,
  );

  return (
    <main>
      <PageHeader
        title="Resources"
        intro="The links and documents the club keeps for its members."
      />
      {downloads.length > 0 && (
        <Section labelledBy="downloads-title" className="pt-8 md:pt-0">
          <H2 id="downloads-title">Club documents</H2>
          <DownloadList downloads={downloads} />
        </Section>
      )}
      {links.length > 0 && (
        <Section
          labelledBy="links-title"
          className={downloads.length ? "pt-0 md:pt-0" : "pt-8 md:pt-0"}
        >
          <H2 id="links-title">Links</H2>
          <RowList
            className="mt-8"
            rows={links.map((link) => ({
              href: link.url,
              title: link.name,
              description: siteName(link.url),
            }))}
          />
        </Section>
      )}
      {links.length + downloads.length === 0 && (
        <Section className="pt-8 md:pt-0">
          <P className="text-lg">
            Nothing here yet. The club&apos;s documents and links will appear
            here as they&apos;re added.
          </P>
        </Section>
      )}
    </main>
  );
}

/**
 * Files to keep, not places to go: so not a RowList. Each row says it is a
 * download, what kind of file and how big, and saves rather than navigates.
 */
function DownloadList({ downloads }: { downloads: SanityResource[] }) {
  return (
    <ul className="mt-8 border-t border-border">
      {downloads.map((file) => {
        const summary = fileSummary(file.fileExtension, file.fileSize);
        return (
          <li key={file.fileUrl} className="border-b border-border">
            <a
              href={`${file.fileUrl}?dl=`}
              download
              className="group grid grid-cols-[2.75rem_1fr] items-start gap-x-5 py-6 transition-colors hover:bg-card md:grid-cols-[3rem_minmax(12rem,1fr)_2fr_auto] md:items-center md:px-2"
            >
              <span
                aria-hidden="true"
                className="row-span-3 grid size-11 place-items-center rounded-sm border border-border bg-card text-primary transition-colors group-hover:border-primary md:row-span-1 md:size-12"
              >
                <Download className="size-5 transition-transform motion-safe:group-hover:translate-y-0.5" />
              </span>
              <span className="font-display text-2xl font-semibold leading-tight text-foreground md:text-3xl">
                {file.name ?? "Club document"}
              </span>
              {file.description && (
                <span className="mt-1 text-muted-foreground md:mt-0">
                  {file.description}
                </span>
              )}
              <span className="mt-2 text-sm font-medium text-foreground/85 md:col-start-4 md:mt-0 md:whitespace-nowrap">
                Download
                {summary && (
                  <span className="text-muted-foreground"> · {summary}</span>
                )}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
