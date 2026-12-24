import type { Metadata } from "next";
import {
  getHomePhotos,
  getNextEvent,
  getPosts,
} from "@/lib/sanity/sanity.endpoints";
import { Close } from "./_home/close";
import { Elsewhere } from "./_home/elsewhere";
import { Hero } from "./_home/hero";
import { LatestPosts } from "./_home/latest_posts";
import { Meetings } from "./_home/meetings";
import { Photos } from "./_home/photos";
import { Story } from "./_home/story";

// The homepage is its own canonical; the layout no longer sets one for all.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Page() {
  const [nextEvent, { story, photos }, posts] = await Promise.all([
    getNextEvent(),
    getHomePhotos(),
    getPosts(),
  ]);

  return (
    <main>
      <Hero />
      <Meetings nextEvent={nextEvent} />
      <Photos photos={photos} />
      <Story photo={story} />
      <LatestPosts posts={posts} />
      <Elsewhere />
      <Close />
    </main>
  );
}
