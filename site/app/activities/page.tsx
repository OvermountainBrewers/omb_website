import type { Metadata } from "next";
import { PageHeader } from "@/components/page_header";
import { getActivityPlan } from "@/lib/sanity/sanity.endpoints";
import { ActivityBoard } from "./activity_board";

export const metadata: Metadata = {
  title: {
    absolute: "Activities | Overmountain Brewers",
  },
  description: "Overmountain Brewers activities",
};

export default async function Page() {
  const plan = await getActivityPlan();

  return (
    <main>
      <PageHeader
        title="Activities"
        intro="What's coming up at the club, and a log of what we've done: meetings, events and the beers members have brewed."
      />
      <ActivityBoard plan={plan} />
    </main>
  );
}
