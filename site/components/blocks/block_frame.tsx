import { useId, type PropsWithChildren } from "react";
import { cardStyle } from "@/components/card";
import { cn } from "@/lib/utils";

interface BlockFrameProps {
  /** What kind of block this is, e.g. "Beer flight". Used as the heading when there is no title. */
  kind: string;
  title?: string;
  className?: string;
}

/**
 * The shared container for story blocks: the site's card surface, a kicker
 * naming the block and a heading. `not-prose` keeps the article's typography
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
        cardStyle,
        "story-block not-prose mx-0 my-10 items-stretch gap-6 md:mx-0 md:my-12 md:p-8",
        className,
      )}
    >
      <header>
        {heading && (
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">
            {kind}
          </p>
        )}
        <h3
          id={headingId}
          className="text-xl font-bold text-foreground md:text-2xl"
        >
          {heading || kind}
        </h3>
      </header>
      {children}
    </section>
  );
}
