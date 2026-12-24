import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLink } from "@/components/arrow_link";
import { PageHeader } from "@/components/page_header";
import { PostByline } from "@/components/post_byline";
import { containerStyle } from "@/components/section";
import { StandingSchedule } from "@/components/standing_schedule";
import { StyledArticle } from "@/components/styled_article";
import StyledText from "@/components/styled_text";
import { H2 } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { SanityImage } from "@/components/ui/sanity-image";
import { DISCORD_INVITE_URL } from "@/lib/club";
import { pageMetadata } from "@/lib/metadata";
import {
  getPostBySlug,
  getPostSlugs,
  getPosts,
  type Post,
} from "@/lib/sanity/sanity.endpoints";
import { isSanityMetaAltImageWithRef } from "@/lib/sanity/sanity.type_guards";
import { cn } from "@/lib/utils";

interface BlogPostPageProps {
  // Next 15+ passes route params as a Promise.
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title ?? "Untitled post",
    description: post.excerpt ?? "A post from the Overmountain Brewers blog.",
    path: `/learn/${slug}`,
  });
}

/// This is the entrypoint for the dynamic route of [slug]
/// NextJS provides the params object, which contains the slug
export default async function BlogPostPage({ params }: BlogPostPageProps) {
  // Handle common user URL mistakes
  const { slug } = await params;
  const sanitizedSlug = slug.replace(/\/+/g, "/").replace(/^\/|\/$/g, "");

  const [post, posts] = await Promise.all([
    getPostBySlug(sanitizedSlug),
    getPosts(),
  ]);

  if (!post) {
    notFound();
  }

  const { contentImages, content, title, coverImage } = post;
  const next = postToReadNext(posts, post);

  return (
    <main>
      <PageHeader
        title={title ?? "Untitled post"}
        intro={<PostByline post={post} />}
      />

      <div className={cn(containerStyle, "pb-24 md:pb-32")}>
        {coverImage?.url && (
          <SanityImage
            image={coverImage}
            imageProps={{
              priority: true,
              sizes: "(min-width: 1280px) 64rem, 100vw",
              className: "aspect-2/1 h-auto w-full rounded-sm object-cover",
            }}
            figureProps={{
              className: "mx-auto mb-14 h-auto max-w-5xl md:mb-20",
            }}
          />
        )}

        <StyledArticle>
          {content &&
            StyledText({
              value: content,
              imageBuilder: (block) => {
                if (
                  contentImages &&
                  Object.keys(contentImages).length > 0 &&
                  "asset" in block &&
                  isSanityMetaAltImageWithRef(block.asset)
                ) {
                  const image = contentImages[block.asset.ref.asset._ref];
                  if (image)
                    return (
                      <SanityImage
                        image={image}
                        imageProps={{ className: "h-auto w-full rounded-sm" }}
                        figureProps={{ className: "h-auto" }}
                      />
                    );
                }
                return null;
              },
            })}
        </StyledArticle>

        <div className="mx-auto mt-24 grid max-w-5xl gap-16 border-t border-border pt-14 md:mt-32 md:pt-20 lg:grid-cols-2 lg:gap-20">
          {next && <KeepReading post={next.post} newer={next.newer} />}
          <section
            aria-labelledby="come-to-a-meeting"
            className={cn(!next && "lg:col-span-2")}
          >
            <H2 id="come-to-a-meeting" className="text-4xl md:text-5xl">
              Come to a meeting
            </H2>
            <StandingSchedule className="mt-6" />
            <Button asChild size="lg" className="mt-8">
              <Link href={DISCORD_INVITE_URL}>Join us on Discord</Link>
            </Button>
          </section>
        </div>
      </div>
    </main>
  );
}

/// The post to suggest after this one: the next older post, or, for the
/// oldest, the one after it. `posts` is newest first, as getPosts returns
/// them.
function postToReadNext(
  posts: Post[],
  current: Post,
): { post: Post; newer: boolean } | undefined {
  const index = posts.findIndex((post) => post._id === current._id);
  if (index === -1) return undefined;
  const older = posts[index + 1];
  if (older) return { post: older, newer: false };
  const newer = posts[index - 1];
  return newer ? { post: newer, newer: true } : undefined;
}

function KeepReading({ post, newer }: { post: Post; newer: boolean }) {
  return (
    <section aria-labelledby="keep-reading" className="group relative">
      <p id="keep-reading" className="text-muted-foreground">
        {newer ? "Newer post" : "Keep reading"}
      </p>
      <h2 className="mt-2 text-balance font-display text-3xl font-bold leading-tight text-foreground md:text-4xl">
        {/* The title's ::after covers the section, so all of it is the link. */}
        <Link
          href={`/learn/${post.slug}`}
          className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-primary group-hover:underline-offset-4"
        >
          {post.title}
        </Link>
      </h2>
      <PostByline post={post} className="mt-3" />
      {post.excerpt && (
        <p className="mt-4 line-clamp-3 text-pretty text-foreground/80">
          {post.excerpt}
        </p>
      )}
      <ArrowLink href="/learn" className="relative z-10 mt-6">
        All posts
      </ArrowLink>
    </section>
  );
}

// Used by Next.js at build time to determine which pages to statically pre-render.
// This improves performance and SEO by generating HTML files for each blog post
// instead of rendering them on-demand.
//
// The function should return an array of objects, where each object has a `slug` property.
export const generateStaticParams = getPostSlugs;
