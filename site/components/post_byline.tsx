import { formatEasternDate } from "@/lib/dates";
import type { Post } from "@/lib/sanity/sanity.endpoints";
import { cn } from "@/lib/utils";

/** Who wrote a post and when: "David Stone · November 21, 2026". */
export function PostByline({
  post,
  className,
}: {
  post: Pick<Post, "author" | "date">;
  className?: string;
}) {
  const author = post.author?.name;
  if (!author && !post.date) return null;

  return (
    <span className={cn("block text-sm text-muted-foreground", className)}>
      {author}
      {author && post.date && " · "}
      {post.date && (
        <time dateTime={post.date}>{formatEasternDate(post.date)}</time>
      )}
    </span>
  );
}
