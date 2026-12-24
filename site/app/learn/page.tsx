import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/page_header";
import { PostByline } from "@/components/post_byline";
import { containerStyle } from "@/components/section";
import { SanityImage } from "@/components/ui/sanity-image";
import { DISCORD_INVITE_URL } from "@/lib/club";
import { formatEasternDate } from "@/lib/dates";
import { pageMetadata } from "@/lib/metadata";
import { getPosts, type Post } from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Learn",
  description:
    "Write-ups from Overmountain Brewers members: how we brew, what we've learned, and what happened at our events.",
  path: "/learn",
});

export default async function Page() {
  const [latest, ...earlier] = await getPosts();

  return (
    <main>
      <PageHeader
        title="Learn"
        intro="Write-ups from club members: how we brew, what we've learned, and what happened at our events."
      />
      <div className={cn(containerStyle, "pb-24 md:pb-32")}>
        {latest ? (
          <>
            <LeadPost post={latest} />
            {earlier.length > 0 && (
              <section
                aria-labelledby="earlier-posts"
                className="mt-20 md:mt-28"
              >
                <h2
                  id="earlier-posts"
                  className="font-display text-3xl font-bold text-foreground md:text-4xl"
                >
                  Earlier posts
                </h2>
                <ol className="mt-6 border-t border-border">
                  {earlier.map((post) => (
                    <PostRow key={post._id} post={post} />
                  ))}
                </ol>
              </section>
            )}
          </>
        ) : (
          <p className="max-w-2xl text-xl text-foreground/90">
            No posts yet. Want to write the first one? Say so on{" "}
            <Link
              href={DISCORD_INVITE_URL}
              className="underline decoration-primary/70 underline-offset-4 hover:text-primary"
            >
              Discord
            </Link>
            .
          </p>
        )}
      </div>
    </main>
  );
}

/**
 * The newest post at length; the whole article is the link. With a cover,
 * the picture leads and the words sit beside it. Without one, the title
 * leads at full size and the excerpt answers it from the right.
 */
function LeadPost({ post }: { post: Post }) {
  const hasCover = Boolean(post.coverImage?.url);

  const heading = (
    <div>
      <p className="text-muted-foreground">Latest post</p>
      <h2
        id="latest-post"
        className={cn(
          "mt-2 text-balance font-display font-extrabold text-foreground",
          hasCover
            ? "text-4xl leading-[0.95] md:text-5xl md:leading-[0.95]"
            : "text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[0.92]",
        )}
      >
        {/* The title's ::after covers the article, so all of it is the link. */}
        <Link
          href={`/learn/${post.slug}`}
          className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-primary group-hover:decoration-2 group-hover:underline-offset-[0.12em]"
        >
          {post.title}
        </Link>
      </h2>
      <PostByline post={post} className="mt-5 text-base" />
    </div>
  );

  const summary = (
    <div>
      {post.excerpt && (
        <p className="max-w-2xl text-pretty text-lg text-foreground/85 md:text-xl">
          {post.excerpt}
        </p>
      )}
      <span
        aria-hidden="true"
        className="mt-6 inline-flex items-center gap-2 font-medium text-primary"
      >
        Read the post
        <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-1" />
      </span>
    </div>
  );

  return (
    <article
      aria-labelledby="latest-post"
      className="group relative grid gap-8 md:gap-12 lg:grid-cols-[7fr_5fr]"
    >
      {hasCover && post.coverImage ? (
        <>
          <SanityImage
            image={post.coverImage}
            imageProps={{
              sizes: "(min-width: 1024px) 58vw, 100vw",
              priority: true,
              className:
                "aspect-[3/2] h-auto w-full rounded-sm object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.02]",
            }}
            figureProps={{ className: "h-auto rounded-sm" }}
          />
          <div className="space-y-6 self-center">
            {heading}
            {summary}
          </div>
        </>
      ) : (
        <>
          {heading}
          <div className="self-end lg:border-l lg:border-border lg:pl-10">
            {summary}
          </div>
        </>
      )}
    </article>
  );
}
/** One earlier post: date, then title, excerpt and author; all one link. */
function PostRow({ post }: { post: Post }) {
  return (
    <li className="border-b border-border">
      <Link
        href={`/learn/${post.slug}`}
        className="group grid gap-x-10 gap-y-2 py-8 md:grid-cols-[11rem_1fr_auto]"
      >
        <span className="text-sm font-medium tabular-nums text-muted-foreground md:pt-2">
          {post.date && (
            <time dateTime={post.date}>{formatEasternDate(post.date)}</time>
          )}
        </span>
        <span className="block max-w-3xl">
          <span className="block text-balance font-display text-2xl font-bold leading-tight text-foreground group-hover:underline group-hover:decoration-primary group-hover:underline-offset-4 md:text-3xl">
            {post.title}
          </span>
          {post.excerpt && (
            <span className="mt-2 block text-pretty text-foreground/80">
              {post.excerpt}
            </span>
          )}
          {post.author?.name && (
            <span className="mt-3 block text-sm text-muted-foreground">
              {post.author.name}
            </span>
          )}
        </span>
        {post.coverImage && (
          <SanityImage
            image={post.coverImage}
            imageProps={{
              sizes: "10rem",
              className: "aspect-[4/3] h-auto w-40 rounded-sm object-cover",
            }}
            figureProps={{ className: "hidden h-auto w-40 md:block" }}
          />
        )}
      </Link>
    </li>
  );
}
