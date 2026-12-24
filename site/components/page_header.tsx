import { H1 } from "@/components/typography";
import { Ridges } from "@/components/ridges/ridges";
import { containerStyle } from "@/components/section";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  /** A sentence or two under the title. */
  intro?: React.ReactNode;
}

/**
 * The top of an inner page: its one h1, an optional intro, and the near ridges
 * as a horizon underneath. An offer, not a rule: a page with a better idea for
 * its top can skip it.
 */
export function PageHeader({ title, intro }: PageHeaderProps) {
  return (
    <header>
      <div className={cn(containerStyle, "pt-12 md:pt-20")}>
        <H1 className="mb-0">{title}</H1>
        {intro && (
          <div className="mt-4 max-w-2xl text-lg text-muted-foreground md:text-xl">
            {intro}
          </div>
        )}
      </div>
      {/* At least 16vw tall: the svg fills its box by cropping the top, and
          the copper ridge's crest sits 251 of the art's 1600 units above its
          foot, so a shorter box would cut it flat. */}
      <div className="relative mt-4 h-[max(6rem,16vw)]">
        <Ridges from="copper" className="absolute inset-0" />
      </div>
    </header>
  );
}
