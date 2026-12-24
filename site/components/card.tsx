import { cn } from "@/lib/utils";
import { PropsWithChildren } from "react";

const cardStyle =
  "flex flex-col items-center bg-slate-800 rounded-xl p-4 md:p-12 m-1 md:m-2 border-l-2 md:border-l-4 border-paleBlue";

// `key` is React's, never a prop: a list passes it to <Card> and React keeps
// it. Reading it here made React warn on every page with a list of cards.
export const Card = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>): React.JSX.Element => (
  <div className={cn(cardStyle, className)}>{children}</div>
);
