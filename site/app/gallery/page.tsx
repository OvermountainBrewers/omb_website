import Main from "@/components/main";
import { Gallery } from "./Gallery";
import { getGalleryImages } from "@/lib/sanity/sanity.endpoints";
import { groupIntoEvents } from "@/lib/gallery/events";
import { H1 } from "@/components/typography";

export const metadata = {
  title: {
    absolute: "Gallery | Overmountain Brewers",
  },
  description:
    "Browse photos from our brewery events, tastings, and community gatherings.",
};

export default async function Page() {
  const events = groupIntoEvents(await getGalleryImages());

  return (
    <Main className="container">
      <H1>Photo Gallery</H1>
      <Gallery events={events} />
    </Main>
  );
}
