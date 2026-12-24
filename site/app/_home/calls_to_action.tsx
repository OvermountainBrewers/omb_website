import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DISCORD_INVITE_URL } from "@/lib/club";

/** The homepage's two asks, at the top and again at the close. */
export function CallsToAction() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Button asChild size="lg">
        <Link href="#meetings">Come to a meeting</Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href={DISCORD_INVITE_URL}>Join us on Discord</Link>
      </Button>
    </div>
  );
}
