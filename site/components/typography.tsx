import { cn } from "@/lib/utils";
import React, { PropsWithChildren } from "react";

// The type scale. Headings use the display face (Big Shoulders, a condensed
// signage grotesque, loaded in app/layout.tsx as --font-display); text uses
// Inter. See site/DESIGN.md for when to use which size.

/**
 * Shared by every heading: the display face, colour, anchor offset.
 * In each size below the leading comes after the font size: tailwind-merge
 * drops a leading-* that a later font-size class follows.
 */
const headingBase = "font-display text-foreground scroll-m-20 text-balance";

/** The size of the hero headline. Only the homepage hero uses it. */
export const displayStyle = cn(
  headingBase,
  "font-extrabold tracking-[-0.01em] text-[clamp(3.5rem,7.5vw,7.5rem)] leading-[0.88]",
);

export const h1Style = cn(
  headingBase,
  "font-extrabold tracking-[-0.005em] text-[clamp(2.75rem,7vw,5rem)] leading-[0.95] mb-3",
);
export const H1 = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>): React.JSX.Element => (
  <h1 className={cn(h1Style, className)}>{children}</h1>
);

export const h2Style = cn(
  headingBase,
  "font-bold text-[clamp(2.25rem,4.6vw,3.5rem)] leading-none first:mt-0",
);
export const H2 = ({
  children,
  className,
  id,
}: PropsWithChildren<{
  className?: string;
  id?: string;
}>): React.JSX.Element => (
  <h2 id={id} className={cn(h2Style, className)}>
    {children}
  </h2>
);

export const h3Style = cn(
  headingBase,
  "font-bold text-[1.75rem] md:text-[2rem] leading-tight",
);
export const H3 = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>): React.JSX.Element => (
  <h3 className={cn(h3Style, className)}>{children}</h3>
);

export const h4Style = cn(
  headingBase,
  "font-semibold text-[1.375rem] md:text-[1.5rem] leading-tight",
);
export const H4 = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>): React.JSX.Element => (
  <h4 className={cn(h4Style, className)}>{children}</h4>
);

export const pStyle = "leading-7 not-first:mt-6 text-md md:text-lg";
export const P = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>): React.JSX.Element => (
  <p className={cn(pStyle, className)}>{children}</p>
);
