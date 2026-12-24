import { cn } from "@/lib/utils";
import { PropsWithChildren } from "react";

/**
 * Rich text from the CMS, set for reading: the site's article type (see the
 * `typography` key in tailwind.config.ts) at a comfortable measure, centred in
 * whatever holds it. Posts, meeting minutes and the about page all use it, so
 * a change here changes all three.
 */
export function StyledArticle({
  children,
  className,
  ...articleProps
}: PropsWithChildren<
  React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>
>) {
  return (
    <article
      className={cn("prose prose-lg prose-invert mx-auto w-full", className)}
      {...articleProps}
    >
      {children}
    </article>
  );
}
