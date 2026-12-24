import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Row {
  href: string;
  title: string;
  /** One plain line about where the row leads. */
  description?: string;
}

interface RowListProps {
  rows: Row[];
  className?: string;
}

/**
 * Ruled rows of links, one line each: a quiet index of places to go. The
 * whole row is the link.
 */
export function RowList({ rows, className }: RowListProps) {
  return (
    <ul className={cn("border-t border-border", className)}>
      {rows.map((row) => (
        <li key={row.href} className="border-b border-border">
          <Link
            href={row.href}
            className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-5 transition-colors hover:bg-card md:grid-cols-[minmax(12rem,1fr)_2fr_auto] md:px-2"
          >
            <span className="font-display text-2xl font-semibold text-foreground md:text-3xl">
              {row.title}
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-5 text-primary transition-transform motion-safe:group-hover:translate-x-1 md:order-last"
            />
            {row.description && (
              // overflow-wrap: anywhere, so a long URL wraps on a phone.
              <span className="col-span-2 text-muted-foreground [overflow-wrap:anywhere] md:col-span-1">
                {row.description}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
