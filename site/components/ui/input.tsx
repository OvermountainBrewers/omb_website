import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * What a form field looks like, shared by Input and Textarea. The border is
 * 40% foreground so the field's edge holds 3:1 against the page (WCAG
 * 1.4.11). Focus: the global :focus-visible outline in app/globals.css, plus
 * an orange border.
 */
export const fieldStyle =
  "block w-full rounded-sm border border-foreground/40 bg-card px-4 text-base text-foreground transition-colors placeholder:text-muted-foreground hover:border-foreground/60 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(fieldStyle, "min-h-12 py-2.5", className)}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
