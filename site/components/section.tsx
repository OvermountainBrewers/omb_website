import { cn } from "@/lib/utils";

/**
 * The page column: one max width and one set of side margins for the whole
 * site. Use it on anything that should line up with the sections around it.
 */
export const containerStyle =
  "mx-auto w-full max-w-[90rem] px-5 sm:px-8 lg:px-12";

interface SectionProps {
  children: React.ReactNode;
  id?: string;
  /** The id of the heading that names this section. */
  labelledBy?: string;
  /** Extra classes for the outer band: a background, a border, more room. */
  className?: string;
}

/**
 * A band of the page in the page column, with the site's vertical rhythm.
 * An offer, not a rule: a section that needs to break the column (a full-bleed
 * picture, say) can use containerStyle on its own.
 */
export function Section({ children, id, labelledBy, className }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("py-20 md:py-28", className)}
    >
      <div className={containerStyle}>{children}</div>
    </section>
  );
}
