import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { containerStyle } from "@/components/section";
import { H1 } from "@/components/typography";
import { photoCount } from "@/lib/gallery/albums";
import { cn } from "@/lib/utils";

/**
 * The top of an event's page: the way back to every event, the event's name
 * and how many photos it has. No horizon: the photos are the page.
 */
export function EventHeader({
  title,
  count,
}: {
  title: string;
  count: number;
}) {
  return (
    <header className={cn(containerStyle, "pb-8 pt-8 md:pb-12 md:pt-12")}>
      <Link
        href="/gallery"
        className="group -ml-1 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <ChevronLeft
          aria-hidden="true"
          className="size-4 transition-transform motion-safe:group-hover:-translate-x-0.5"
        />
        All events
      </Link>
      <H1 className="mb-0 mt-4">{title}</H1>
      <p className="mt-3 text-lg text-muted-foreground">{photoCount(count)}</p>
    </header>
  );
}
