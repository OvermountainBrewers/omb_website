import { SanityImage } from "@/components/ui/sanity-image";
import type { ImageBuilderResponse } from "@/lib/get_sanity_image";
import { monogram } from "@/lib/members";
import { cn } from "@/lib/utils";

interface MemberPortraitProps {
  name: string;
  picture?: ImageBuilderResponse;
  /** The portrait's shape and size: an aspect ratio, a width, a radius. */
  className?: string;
  /** The image's `sizes`, for the width this place shows it at. */
  sizes: string;
}

/**
 * A member's face beside their printed name, so it is decorative: their photo, or, without one, their initials in the display
 * face on a beer colour picked from their name. The initials scale with the
 * box (container units), so one component serves a roster thumbnail and an
 * officer's portrait.
 *
 * Photos come from different rooms (a white office, a grey studio, outdoors),
 * so they share one treatment: slightly quieter colour, a warm cast and a shade
 * from the page's ground at the foot, which settles them side by side.
 */
export function MemberPortrait({
  name,
  picture,
  className,
  sizes,
}: MemberPortraitProps) {
  if (picture?.url) {
    // A portrait crops to a box of its own shape, so aim at the top of the
    // editor's hotspot rather than its middle: the whole head stays in, at any
    // aspect ratio.
    const hotspot = picture.ref.hotspot;
    const objectPosition = hotspot
      ? `${hotspot.x * 100}% ${Math.max(0, hotspot.y - (hotspot.height ?? 0) / 2) * 100}%`
      : "50% 15%";
    return (
      <div className={cn("relative isolate overflow-hidden", className)}>
        <SanityImage
          // Decorative: the name is always printed beside the portrait.
          image={{ ...picture, alt: "" }}
          figureProps={{ className: "absolute inset-0" }}
          imageProps={{
            sizes,
            style: { objectPosition },
            className: "size-full object-cover saturate-[0.9]",
          }}
        />
        {/* Multiplying by a pale foam colour turns white walls cream and
            grey ones warm while leaving skin close to itself; the shade
            grounds the foot. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#100c0a66,transparent_40%),linear-gradient(#f3e9da,#f3e9da)] mix-blend-multiply"
        />
      </div>
    );
  }

  const { initials, background, ink } = monogram(name);
  return (
    <div
      aria-hidden="true"
      className={cn(
        "@container relative grid place-items-center overflow-hidden",
        className,
      )}
      style={{
        color: ink,
        // Lit from above, like a glass held up to the window.
        backgroundImage: `radial-gradient(120% 90% at 30% 0%, #ffffff2e, transparent 60%), linear-gradient(${background}, ${background})`,
      }}
    >
      <span className="font-display text-[44cqi] font-extrabold leading-none tracking-[-0.02em]"
      >
        {initials}
      </span>
    </div>
  );
}
