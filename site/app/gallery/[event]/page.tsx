import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import {
  getGalleryAlbums,
  getGalleryEventSlugs,
} from "@/lib/sanity/sanity.endpoints";
import { photoCount } from "@/lib/gallery/albums";
import { handWrittenTitle, photoAlt } from "@/lib/gallery/event_names";
import { formatEasternDate } from "@/lib/dates";
import { EventHeader } from "./event_header";
import { EventNav } from "./event_nav";
import { EventPhotos, type ViewerPhoto } from "./event_photos";

interface Props {
  params: Promise<{ event: string }>;
}

/** Every event is built ahead; one added later renders on its first visit. */
export const generateStaticParams = getGalleryEventSlugs;

async function findAlbum(slug: string) {
  const albums = await getGalleryAlbums();
  const index = albums.findIndex((album) => album.slug === slug);
  if (index < 0) return undefined;
  return {
    album: albums[index],
    newer: albums[index - 1],
    older: albums[index + 1],
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findAlbum((await params).event);
  if (!found) return {};
  const { album } = found;
  // The cover's address already carries its crop; only shrink it to fit.
  const share = new URL(album.cover.image.url);
  share.searchParams.set("w", "1200");
  share.searchParams.set("h", "1200");
  const metadata = pageMetadata({
    title: `${album.title} | Gallery`,
    description: `${photoCount(album.images.length)} from ${album.title}, an Overmountain Brewers event.`,
    path: `/gallery/${album.slug}`,
  });
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images: [{ url: share.toString() }] },
  };
}

export default async function Page({ params }: Props) {
  const found = await findAlbum((await params).event);
  if (!found) notFound();
  const { album, newer, older } = found;

  // Only what the grid and the viewer use goes to the browser.
  const photos: ViewerPhoto[] = album.images.map((photo, index) => {
    const dimensions = photo.image.metadata?.dimensions;
    return {
      id: photo._id,
      src: photo.image.url,
      width: dimensions?.width ?? 1500,
      height: dimensions?.height ?? 1000,
      alt: photoAlt(photo.image, album.title, index + 1),
      title: handWrittenTitle(photo),
      date: formatEasternDate(photo.date),
      color: photo.image.metadata?.palette?.dominant?.background,
    };
  });

  return (
    <main>
      <EventHeader title={album.title} count={album.images.length} />
      <EventPhotos photos={photos} eventTitle={album.title} />
      <EventNav newer={newer} older={older} />
    </main>
  );
}
