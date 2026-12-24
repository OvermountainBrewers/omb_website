import Link from "next/link";
import { containerStyle } from "@/components/section";
import { h3Style } from "@/components/typography";
import { SanityImage } from "@/components/ui/sanity-image";
import type { Album } from "@/lib/gallery/albums";
import { photoCount } from "@/lib/gallery/albums";
import type { GalleryImage } from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";
import {
  aspectOf,
  justifiedItem,
  justifiedListStyle,
  justifiedSizes,
  ratioBox,
} from "./justified";

/**
 * Row heights of the covers, in px: 11rem from sm, 12rem from lg and 15rem
 * from xl, the most that still fits three landscape covers to a row (two on
 * tablets). Phones show one across. `desktop` is the largest of the two.
 */
const ROWS = { phone: "full", tablet: 176, desktop: 240 } as const;

/** Tall covers are cut to this height over width when one fills a phone. */
const PHONE_MAX_HEIGHT = 5 / 4;

/**
 * Every event as one cover, newest first, in justified rows: each cover
 * keeps its own proportions and the rows read left to right in the same
 * order as the markup. Event names already carry their year, so there are no
 * year bands to leave half-empty rows behind. On phones the list is a plain
 * column of full-width covers, tall ones cut to 4:5 around their hotspot, as
 * a lone narrow cover on its row would look like a mistake.
 */
export function AlbumIndex({ albums }: { albums: Album<GalleryImage>[] }) {
  return (
    <div className={cn(containerStyle, "pb-24 md:pb-32")}>
      <ul
        className={cn(
          justifiedListStyle,
          "max-sm:block max-sm:space-y-10 sm:gap-x-4 sm:gap-y-10 sm:[--row:11rem] lg:gap-x-6 lg:gap-y-12 lg:[--row:12rem] xl:[--row:15rem]",
        )}
      >
        {albums.map((album) => {
          const aspect = aspectOf(album.cover.image.metadata?.dimensions);
          return (
            <li key={album.slug} style={justifiedItem(aspect)}>
              <Link href={`/gallery/${album.slug}`} className="group block">
                <div
                  className="relative overflow-hidden rounded-sm bg-card max-sm:pb-(--phone-ratio)!"
                  style={{
                    ...ratioBox(aspect),
                    ["--phone-ratio" as string]: `${Math.min(1 / aspect, PHONE_MAX_HEIGHT) * 100}%`,
                  }}
                >
                  <SanityImage
                    image={album.cover.image}
                    figureProps={{ className: "absolute! inset-0" }}
                    imageProps={{
                      // The link's text names it; the cover is decoration.
                      alt: "",
                      fill: true,
                      width: undefined,
                      height: undefined,
                      sizes: justifiedSizes(aspect, ROWS),
                      className:
                        "object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]",
                    }}
                  />
                </div>
                <h2
                  className={cn(
                    h3Style,
                    "mt-3 text-[1.5rem] transition-colors group-hover:text-primary md:text-[1.75rem]",
                  )}
                >
                  {album.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {photoCount(album.images.length)}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
