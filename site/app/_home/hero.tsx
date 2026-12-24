import { Ridges } from "@/components/ridges/ridges";
import { containerStyle } from "@/components/section";
import { displayStyle } from "@/components/typography";
import { cn } from "@/lib/utils";
import { CallsToAction } from "./calls_to_action";

/**
 * Dusk over the Blue Ridge. The text sits in the dark sky and the ridges take
 * the rest of the screen below it, never behind it, so the text keeps its
 * contrast at every width.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[calc(100svh-72px)] flex-col bg-[radial-gradient(ellipse_45%_55%_at_82%_62%,#b0703a73,transparent_70%),linear-gradient(hsl(var(--background))_0%,#17100c_40%,#2e1d10_70%,#5a3916_100%)] max-lg:bg-[radial-gradient(ellipse_60%_40%_at_68%_78%,#7a4a1866,transparent_70%),linear-gradient(hsl(var(--background))_0%,#17100c_45%,#2e1d10_75%,#5a3916_100%)]"
    >
      <div className={cn(containerStyle, "relative z-10 pb-6 pt-10 md:pt-14")}>
        <h1 id="hero-title" className={cn(displayStyle, "max-w-[14ch]")}>
          Good beer starts at home.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-foreground/85 md:text-xl">
          Overmountain Brewers is a homebrew club in Abingdon, Virginia. We make
          beer, wine, mead and cider, and we teach each other how.
        </p>
        <div className="mt-8">
          <CallsToAction />
        </div>
      </div>
      {/* At least 34vw tall: the svg fills its box by cropping the top, and
          below that the far ridges would be cut flat. From lg up the box keeps
          the art's own proportions (1600 x 700, so nothing is cropped) and
          reaches up into the empty sky beside the text: the ridges are drawn
          to stay low under the text column (LOW_ZONE in
          scripts/generate_ridges.mjs) and climb on the right. */}
      <div className="relative min-h-[max(16rem,34vw)] flex-1 lg:-mt-[17vw] lg:min-h-[43.75vw]">
        <Ridges motion="scroll" className="absolute inset-0" />
      </div>
    </section>
  );
}
