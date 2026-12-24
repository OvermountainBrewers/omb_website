import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/page_header";
import { getGalleryAlbums } from "@/lib/sanity/sanity.endpoints";
import { photoCount } from "@/lib/gallery/albums";
import { AlbumIndex } from "./album_index";

export const metadata: Metadata = pageMetadata({
  title: "Photo Gallery",
  description:
    "Photos from Overmountain Brewers events: brew days, tastings, festivals and meetings.",
  path: "/gallery",
});

export default async function Page() {
  const albums = await getGalleryAlbums();

  return (
    <main>
      <PageHeader title="Photo Gallery" intro={intro(albums)} />
      {albums.length > 0 && <AlbumIndex albums={albums} />}
    </main>
  );
}

/** Counted from what the CMS holds, never typed in. */
function intro(albums: Awaited<ReturnType<typeof getGalleryAlbums>>) {
  if (albums.length === 0) {
    return "No photos yet. Pictures from club events will show up here.";
  }
  const photos = albums.reduce((sum, album) => sum + album.images.length, 0);
  const events =
    albums.length === 1 ? "one club event" : `${albums.length} club events`;
  const years = albums.flatMap((album) => (album.year ? [album.year] : []));
  const first = Math.min(...years);
  const since =
    years.length && first < Math.max(...years) ? ` since ${first}` : "";
  return `${photoCount(photos)} from ${events}${since}.`;
}
