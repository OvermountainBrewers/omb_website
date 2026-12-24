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
    <header className="relative isolate overflow-hidden">
      <Ridges
        from="copper"
        className="absolute inset-x-0 bottom-0 -z-10 h-24 md:h-32"
      />
      <div className={cn(containerStyle, "pb-28 pt-12 md:pb-36 md:pt-20")}>
        <H1 className="mb-0">{title}</H1>
        {intro && (
          <div className="mt-4 max-w-2xl text-lg text-muted-foreground md:text-xl">
            {intro}
          </div>
        )}
      </div>
    </header>
  );
}
