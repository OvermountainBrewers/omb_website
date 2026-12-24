import { useId, type PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

interface BlockFrameProps {
  /** What kind of block this is, e.g. "Beer flight". Used as the heading when there is no title. */
  kind: string;
  title?: string;
  className?: string;
}

/**
 * The shared container for story blocks: the site's card surface with an
 * orange rule down its left edge, a quiet line naming the block and a heading. `not-prose` keeps the article's typography
 * styles out of the block's own layout.
 */
export function BlockFrame({
  kind,
  title,
  className,
  children,
}: PropsWithChildren<BlockFrameProps>) {
  const headingId = useId();
  const heading = title?.trim();
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "story-block not-prose my-10 flex flex-col gap-6 rounded-lg border border-l-2 border-border border-l-primary bg-card p-5 sm:p-6 md:my-12 md:p-8",
        className,
      )}
    >
      <header>
        {heading && <p className="text-sm text-muted-foreground">{kind}</p>}
        <h3
          id={headingId}
          className="text-balance font-display text-2xl font-bold leading-tight text-foreground md:text-3xl"
        >
          {heading || kind}
        </h3>
      </header>
      {children}
    </section>
  );
}
