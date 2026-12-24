import Link from "next/link";
import { ArrowLink } from "@/components/arrow_link";
import { containerStyle } from "@/components/section";
import { h3Style } from "@/components/typography";
import { SanityImage } from "@/components/ui/sanity-image";
import type { Album } from "@/lib/gallery/albums";
import { photoCount } from "@/lib/gallery/albums";
import type { GalleryImage } from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";

interface EventNavProps {
  newer?: Album<GalleryImage>;
  older?: Album<GalleryImage>;
}

/** The foot of an event's page: the events either side of it, then all. */
export function EventNav({ newer, older }: EventNavProps) {
  return (
    <nav
      aria-label="More events"
      className={cn(containerStyle, "pb-24 pt-16 md:pb-32 md:pt-24")}
    >
      {(newer || older) && (
        <ul className="grid gap-px overflow-hidden rounded-sm border bg-border sm:grid-cols-2">
          <li className="bg-background">
            {newer && <Neighbour album={newer} label="Newer event" />}
          </li>
          <li className="bg-background">
            {older && (
              <Neighbour album={older} label="Older event" align="end" />
            )}
          </li>
        </ul>
      )}
      <ArrowLink href="/gallery" className="mt-8">
        See all events
      </ArrowLink>
    </nav>
  );
}

function Neighbour({
  album,
  label,
  align = "start",
}: {
  album: Album<GalleryImage>;
  label: string;
  align?: "start" | "end";
}) {
  return (
    <Link
      href={`/gallery/${album.slug}`}
      className={cn(
        "group flex h-full items-center gap-5 p-5 transition-colors hover:bg-card md:p-6",
        align === "end" && "sm:flex-row-reverse sm:text-right",
      )}
    >
      <div className="relative size-20 shrink-0 overflow-hidden rounded-sm bg-card md:size-24">
        <SanityImage
          image={album.cover.image}
          figureProps={{ className: "absolute! inset-0" }}
          imageProps={{
            alt: "",
            fill: true,
            width: undefined,
            height: undefined,
            sizes: "96px",
            className: "object-cover",
          }}
        />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p
          className={cn(
            h3Style,
            "mt-1 text-[1.5rem] transition-colors group-hover:text-primary md:text-[1.75rem]",
          )}
        >
          {album.title}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {photoCount(album.images.length)}
        </p>
      </div>
    </Link>
  );
}
