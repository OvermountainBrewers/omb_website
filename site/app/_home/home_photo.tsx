import { SanityImage } from "@/components/ui/sanity-image";
import type { GalleryImage } from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";

interface HomePhotoProps {
  photo: GalleryImage;
  /** The photo's shape: an aspect ratio. It is cropped to fit, around its hotspot. */
  frameClassName: string;
  sizes: string;
}

/**
 * A gallery photo on the homepage, cropped to the shape its place calls for,
 * with its title beneath. SanityImage does the loading, the blur-up and the
 * hotspot; this only sets the crop and the caption.
 */
export function HomePhoto({ photo, frameClassName, sizes }: HomePhotoProps) {
  return (
    <SanityImage
      image={photo.image}
      caption={photo.title}
      imageProps={{
        sizes,
        className: cn("h-auto w-full rounded-sm object-cover", frameClassName),
      }}
      figureProps={{ className: "h-auto" }}
      figureCaptionProps={{
        className: "mt-3 text-left text-sm not-italic text-muted-foreground",
      }}
    />
  );
}
