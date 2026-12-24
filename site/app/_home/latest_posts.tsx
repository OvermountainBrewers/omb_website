import Link from "next/link";
import { ArrowLink } from "@/components/arrow_link";
import { Section } from "@/components/section";
import { SanityImage } from "@/components/ui/sanity-image";
import { H2, h3Style } from "@/components/typography";
import { formatEasternDate } from "@/lib/dates";
import type { Post } from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";

/** The newest post at length, the one before it as a single line. */
export function LatestPosts({ posts }: { posts: Post[] }) {
  const [latest, previous] = posts;
  if (!latest) return null;

  return (
    <Section labelledBy="posts-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <H2 id="posts-title">From the blog</H2>
        <ArrowLink href="/learn">All posts</ArrowLink>
      </div>

      <article
        className={cn(
          "group relative mt-12 grid items-center gap-8 md:gap-12",
          latest.coverImage && "md:grid-cols-[7fr_5fr]",
        )}
      >
        {latest.coverImage && (
          <SanityImage
            image={latest.coverImage}
            imageProps={{
              sizes: "(min-width: 768px) 58vw, 100vw",
              className: "aspect-[3/2] h-auto w-full rounded-sm object-cover",
            }}
            figureProps={{ className: "h-auto" }}
          />
        )}
        <div className={cn(!latest.coverImage && "max-w-3xl")}>
          <h3 className={cn(h3Style, "text-[2rem] md:text-[2.75rem]")}>
            {/* The whole article is the link: the title's ::after covers it. */}
            <Link
              href={`/learn/${latest.slug}`}
              className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-primary group-hover:underline-offset-4"
            >
              {latest.title}
            </Link>
          </h3>
          <PostByline post={latest} className="mt-3" />
          {latest.excerpt && (
            <p className="mt-5 text-lg text-foreground/85">{latest.excerpt}</p>
          )}
          <span
            aria-hidden="true"
            className="mt-6 inline-block font-medium text-primary"
          >
            Read the post
          </span>
        </div>
      </article>

      {previous && (
        <div className="mt-14 border-t border-border pt-6">
          <Link
            href={`/learn/${previous.slug}`}
            className="group inline-flex flex-col gap-1"
          >
            <span className="font-display text-2xl font-semibold text-foreground group-hover:underline group-hover:decoration-primary group-hover:underline-offset-4 md:text-3xl">
              {previous.title}
            </span>
            <PostByline post={previous} />
          </Link>
        </div>
      )}
    </Section>
  );
}

function PostByline({ post, className }: { post: Post; className?: string }) {
  const parts = [
    post.author?.name,
    post.date && formatEasternDate(post.date),
  ].filter(Boolean);
  if (!parts.length) return null;

  return (
    <span className={cn("block text-sm text-muted-foreground", className)}>
      {parts.join(" · ")}
    </span>
  );
}
