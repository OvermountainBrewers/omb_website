import { ArrowLink } from "@/components/arrow_link";
import { Section } from "@/components/section";
import { H2 } from "@/components/typography";
import type { GalleryImage } from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";
import { HomePhoto } from "./home_photo";

/**
 * How the club began, beside the oldest photo chosen for the homepage. With no
 * photo chosen, the words stand alone.
 */
export function Story({ photo }: { photo?: GalleryImage }) {
  return (
    <Section labelledBy="story-title" className="bg-card">
      <div
        className={cn(
          "grid items-center gap-12 md:gap-16",
          photo && "md:grid-cols-[6fr_5fr]",
        )}
      >
        {photo && (
          <HomePhoto
            photo={photo}
            frameClassName="aspect-[4/3]"
            sizes="(min-width: 768px) 55vw, 100vw"
          />
        )}
        <div className={cn(!photo && "max-w-3xl")}>
          <H2 id="story-title">Since 2011</H2>
          <p className="mt-6 text-xl text-foreground/90 md:text-2xl">
            The nearest homebrew club was an hour away, so Josh Gibson started
            one here.
          </p>
          <p className="mt-4 text-lg text-muted-foreground">
            The first meeting was September 30, 2011. We&apos;ve been brewing
            together ever since.
          </p>
          <ArrowLink href="/about" className="mt-8">
            About the club
          </ArrowLink>
        </div>
      </div>
    </Section>
  );
}
