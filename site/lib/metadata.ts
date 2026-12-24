import type { Metadata } from "next";

/// How every page describes itself to search engines and link previews.
/// The root layout sets the site-wide base; each page calls pageMetadata with
/// its own title and path, so it names itself as canonical instead of
/// inheriting the homepage's.

export const SITE_NAME = "Overmountain Brewers";

export const SITE_DESCRIPTION =
  "Overmountain Brewers is a homebrew club in Abingdon, Virginia. We make beer, wine, mead and cider, and we teach each other how.";

/// The link preview fields every page shares. A page's own openGraph
/// replaces the layout's whole object, so pageMetadata spreads this in.
export const siteOpenGraph = {
  type: "website",
  siteName: SITE_NAME,
  locale: "en_US",
} as const;

interface PageMetadataInput {
  /** The page's own title: "Members". The site name is added. */
  title: string;
  description: string;
  /** The page's path from the site root: "/members". */
  path: string;
}

export function pageMetadata({
  title,
  description,
  path,
}: PageMetadataInput): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: { ...siteOpenGraph, title: fullTitle, description, url: path },
  };
}
