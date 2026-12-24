import { StyledArticle } from "@/components/styled_article";
import { cn } from "@/lib/utils";
import "./reading_layout.css";

interface ReadingLayoutProps {
  children: React.ReactNode;
  /** What comes after the document (onward links), lined up with its text. */
  footer?: React.ReactNode;
  className?: string;
}

/**
 * A CMS document read at length: the About page and a meeting's minutes. The
 * opening paragraph is the lead, a numbered list reads as a sequence, and on
 * wide screens the headings hang in a column to the left of the text. All of
 * it follows the shape of what the editor wrote (see reading_layout.css), so
 * there is nothing to configure.
 */
export function ReadingLayout({
  children,
  footer,
  className,
}: ReadingLayoutProps) {
  return (
    <div className={cn("reading-layout", className)}>
      <StyledArticle>{children}</StyledArticle>
      {footer && <div className="reading-layout-footer">{footer}</div>}
    </div>
  );
}
