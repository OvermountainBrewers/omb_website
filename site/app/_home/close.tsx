import { Ridges } from "@/components/ridges/ridges";
import { containerStyle } from "@/components/section";
import { H2 } from "@/components/typography";
import { cn } from "@/lib/utils";
import { CallsToAction } from "./calls_to_action";

/**
 * The last ask, in the dark above the nearest ridges. Their stout runs into
 * the page colour, so the footer follows without a seam.
 */
export function Close() {
  return (
    <section aria-labelledby="close-title" className="relative isolate">
      <div className={cn(containerStyle, "relative z-10 pt-16 md:pt-24")}>
        <H2 id="close-title" className="max-w-[16ch]">
          Come brew with us.
        </H2>
        <div className="mt-8">
          <CallsToAction />
        </div>
      </div>
      <div className="relative h-[max(10rem,22vw)]">
        <Ridges from="copper" motion="view" className="absolute inset-0" />
      </div>
    </section>
  );
}
