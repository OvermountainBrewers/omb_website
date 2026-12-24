import * as React from "react";

import { cn } from "@/lib/utils";

// Focus: the global :focus-visible outline in app/globals.css, plus an
// orange border.

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "block w-full rounded-sm border border-border bg-card px-4 text-base text-foreground transition-colors placeholder:text-muted-foreground hover:border-foreground/30 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 min-h-40 py-3",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
