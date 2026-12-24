import { PageHeader } from "@/components/page_header";
import { containerStyle } from "@/components/section";
import { pageMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";
import { getActivityPlan } from "@/lib/sanity/sanity.endpoints";
import { ComingUp } from "./coming_up";
import { PastLog } from "./past_log";

export const metadata = pageMetadata({
  title: "Activities",
  description:
    "What's coming up at Overmountain Brewers, and a log of past meetings, events and the beers our members have brewed.",
  path: "/activities",
});

export default async function Page() {
  const plan = await getActivityPlan();

  return (
    <main>
      <PageHeader
        title="Activities"
        intro="What's coming up at the club, and a log of what we've done: meetings, events and the beers members have brewed."
      />
      <div
        className={cn(
          containerStyle,
          "space-y-24 pb-24 pt-8 md:space-y-32 md:pb-32 md:pt-12",
        )}
      >
        <ComingUp plan={plan} />
        <PastLog past={plan.past} />
      </div>
    </main>
  );
}
