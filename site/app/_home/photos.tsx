import { ArrowLink } from "@/components/arrow_link";
import { Section } from "@/components/section";
import { H2 } from "@/components/typography";
import type { GalleryImage } from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";
import { HomePhoto } from "./home_photo";

/**
 * Where each photo sits from md up, on a 12-column grid, for every count the
 * section can show. Each set is laid out by eye: a lead photo, then smaller
 * ones offset against it, never a row of equal tiles. Below md the photos
 * pair up two to a row (see phoneSlot).
 */
interface Slot {
  /** Columns spanned, out of 12. Also sets the image's `sizes`. */
  span: number;
  /** Grid placement from md up: start column, alignment, offset. */
  place: string;
  /** The photo's shape from md up. */
  aspect: string;
}

const LAYOUTS: Record<number, Slot[]> = {
  1: [
    {
      span: 10,
      place: "md:col-span-10 md:col-start-2",
      aspect: "md:aspect-[16/9]",
    },
  ],
  2: [
    { span: 7, place: "md:col-span-7", aspect: "md:aspect-[4/3]" },
    {
      span: 4,
      place: "md:col-span-4 md:col-start-9 md:mt-24",
      aspect: "md:aspect-[4/5]",
    },
  ],
  3: [
    { span: 7, place: "md:col-span-7", aspect: "md:aspect-[4/3]" },
    {
      span: 4,
      place: "md:col-span-4 md:col-start-9 md:self-end",
      aspect: "md:aspect-[4/5]",
    },
    {
      span: 6,
      place: "md:col-span-6 md:col-start-4",
      aspect: "md:aspect-[3/2]",
    },
  ],
  4: [
    { span: 7, place: "md:col-span-7", aspect: "md:aspect-[4/3]" },
    {
      span: 4,
      place: "md:col-span-4 md:col-start-9 md:self-end",
      aspect: "md:aspect-[4/5]",
    },
    {
      span: 4,
      place: "md:col-span-4 md:col-start-2",
      aspect: "md:aspect-[4/5]",
    },
    {
      span: 6,
      place: "md:col-span-6 md:col-start-7 md:mt-20",
      aspect: "md:aspect-[3/2]",
    },
  ],
  5: [
    { span: 7, place: "md:col-span-7", aspect: "md:aspect-[4/3]" },
    {
      span: 4,
      place: "md:col-span-4 md:col-start-9 md:self-end",
      aspect: "md:aspect-[4/5]",
    },
    { span: 4, place: "md:col-span-4", aspect: "md:aspect-[4/5]" },
    { span: 4, place: "md:col-span-4 md:mt-20", aspect: "md:aspect-square" },
    { span: 4, place: "md:col-span-4 md:mt-8", aspect: "md:aspect-[4/5]" },
  ],
  6: [
    { span: 7, place: "md:col-span-7", aspect: "md:aspect-[4/3]" },
    {
      span: 4,
      place: "md:col-span-4 md:col-start-9 md:self-end",
      aspect: "md:aspect-[4/5]",
    },
    {
      span: 4,
      place: "md:col-span-4 md:col-start-2",
      aspect: "md:aspect-[4/5]",
    },
    {
      span: 6,
      place: "md:col-span-6 md:col-start-7 md:self-center",
      aspect: "md:aspect-[3/2]",
    },
    { span: 5, place: "md:col-span-5", aspect: "md:aspect-[3/2]" },
    {
      span: 5,
      place: "md:col-span-5 md:col-start-8 md:mt-16",
      aspect: "md:aspect-[4/3]",
    },
  ],
  7: [
    { span: 7, place: "md:col-span-7", aspect: "md:aspect-[4/3]" },
    {
      span: 4,
      place: "md:col-span-4 md:col-start-9 md:self-end",
      aspect: "md:aspect-[4/5]",
    },
    { span: 3, place: "md:col-span-3 md:mt-12", aspect: "md:aspect-[3/4]" },
    { span: 5, place: "md:col-span-5", aspect: "md:aspect-[3/2]" },
    { span: 4, place: "md:col-span-4 md:mt-24", aspect: "md:aspect-square" },
    {
      span: 6,
      place: "md:col-span-6 md:col-start-2",
      aspect: "md:aspect-[3/2]",
    },
    {
      span: 4,
      place: "md:col-span-4 md:col-start-9 md:mt-16",
      aspect: "md:aspect-[4/5]",
    },
  ],
};

/**
 * Below md: the lead photo takes the full width, the rest pair up, and an
 * unpaired last photo takes the full width too.
 */
function phoneSlot(index: number, count: number) {
  const wide = index === 0 || (index === count - 1 && count % 2 === 0);
  return wide
    ? { place: "col-span-2", aspect: "aspect-[4/3]", vw: 100 }
    : { place: "col-span-1", aspect: "aspect-[4/5]", vw: 50 };
}

export function Photos({ photos }: { photos: GalleryImage[] }) {
  const layout = LAYOUTS[photos.length];
  if (!layout) return null;

  return (
    <Section labelledBy="photos-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <H2 id="photos-title">Photos</H2>
        <ArrowLink href="/gallery">See all photos</ArrowLink>
      </div>
      <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-12 md:gap-x-6 md:gap-y-12">
        {photos.map((photo, index) => {
          const slot = layout[index];
          const phone = phoneSlot(index, photos.length);
          return (
            <li key={photo._id} className={cn(phone.place, slot.place)}>
              <HomePhoto
                photo={photo}
                frameClassName={cn(phone.aspect, slot.aspect)}
                sizes={`(min-width: 768px) ${Math.round((slot.span / 12) * 100)}vw, ${phone.vw}vw`}
              />
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
