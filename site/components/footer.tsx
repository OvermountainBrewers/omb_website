import Link from "next/link";
import { containerStyle } from "@/components/section";
import { MEETING_SCHEDULE } from "@/lib/club";
import { cn } from "@/lib/utils";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border">
      <div
        className={cn(
          containerStyle,
          "flex flex-col gap-6 py-10 text-sm text-muted-foreground md:flex-row md:items-end md:justify-between",
        )}
      >
        <div className="space-y-1">
          <p className="font-display text-xl font-bold uppercase tracking-wide text-foreground">
            Overmountain Brewers
          </p>
          <p>{MEETING_SCHEDULE.when}.</p>
          <p>{MEETING_SCHEDULE.where}.</p>
        </div>
        <div className="flex flex-col gap-2 md:items-end">
          <Link
            href="/contact"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Contact Us
          </Link>
          <p>
            © {new Date().getFullYear()} Overmountain Brewers. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
