import { formatEasternDate } from "@/lib/dates";
import type { SanityBrew } from "@/lib/sanity/sanity.types";
import { cn } from "@/lib/utils";
import { Linkified } from "./linkified";

/// The dates a brew can have, in the order they happen. The time from one to
/// the next is drawn as a span in the beer colour of where it starts: paler
/// early, darker as the beer nears done. "Done" only ends a span.
const marks = [
  {
    key: "yeastPrepDate",
    label: "Yeast prep",
    bar: "bg-beer-pale",
    edge: "border-beer-pale",
  },
  {
    key: "brewDate",
    label: "Brew day",
    bar: "bg-beer-gold",
    edge: "border-beer-gold",
  },
  {
    key: "conditioningDate",
    label: "Conditioning",
    bar: "bg-beer-amber",
    edge: "border-beer-amber",
  },
  { key: "endDate", label: "Done", bar: "", edge: "" },
] as const;

type Mark = (typeof marks)[number] & { at: string };

const DAY = 24 * 60 * 60 * 1000;

function daysBetween(from: string, to: string): string {
  const days = Math.round((Date.parse(to) - Date.parse(from)) / DAY);
  return days === 1 ? "1 day" : `${days} days`;
}

/**
 * The brew's dates as spans between them: one row of bars from sm, a short
 * vertical list on phones. The label and date of each mark are written out,
 * so the colour is never the only sign of which stage is which.
 */
function Stages({ brew }: { brew: SanityBrew }) {
  const dated: Mark[] = marks.flatMap((mark) => {
    const at = brew.brewDates?.[mark.key];
    return at ? [{ ...mark, at }] : [];
  });
  if (dated.length === 0) return null;
  if (dated.length === 1) {
    return (
      <div className="mt-8">
        <MarkLabel mark={dated[0]} />
      </div>
    );
  }

  const spans = dated.slice(1).map((to, index) => ({ from: dated[index], to }));
  const end = dated[dated.length - 1];

  return (
    <ol
      aria-label="Brew dates"
      className="mt-8 sm:grid sm:auto-cols-fr sm:grid-flow-col sm:gap-x-1"
    >
      {spans.map(({ from, to }, index) => {
        const last = index === spans.length - 1;
        return (
          <li
            key={from.key}
            className={cn(
              "border-l-4 pb-5 pl-4 sm:border-l-0 sm:pb-0 sm:pl-0",
              from.edge,
            )}
          >
            <p className="hidden text-center text-xs tabular-nums text-muted-foreground sm:block">
              {daysBetween(from.at, to.at)}
            </p>
            <span
              aria-hidden="true"
              className={cn(
                "mt-1.5 hidden h-2.5 sm:block",
                from.bar,
                index === 0 && "rounded-l-full",
                last && "rounded-r-full",
              )}
            />
            <div className="sm:mt-3 sm:flex sm:justify-between sm:gap-4">
              <MarkLabel mark={from} />
              {last && (
                <MarkLabel mark={end} className="hidden text-right sm:block" />
              )}
            </div>
            <p className="mt-1 text-sm tabular-nums text-muted-foreground sm:hidden">
              {daysBetween(from.at, to.at)}
            </p>
          </li>
        );
      })}
      <li className="pl-5 sm:hidden">
        <MarkLabel mark={end} />
      </li>
    </ol>
  );
}

function MarkLabel({ mark, className }: { mark: Mark; className?: string }) {
  return (
    <div className={className}>
      <p className="font-medium text-foreground">{mark.label}</p>
      <p className="text-sm text-muted-foreground">
        <time dateTime={mark.at}>{formatEasternDate(mark.at)}</time>
      </p>
    </div>
  );
}

export function brewTitle(brew: SanityBrew): string {
  if (brew.name) return brew.name;
  const brewer = brew.brewer?.name;
  return brewer ? `${brewer}'s ${brew.style}` : brew.style;
}

/** A brew as a recipe sheet: what it is, when, what went in, and with what. */
export function BrewSheet({ brew }: { brew: SanityBrew }) {
  const ingredients = brew.ingredients ?? [];
  const kit = [
    { term: "Software", value: brew.software },
    { term: "Equipment", value: brew.equipment },
  ].filter((item) => item.value);

  return (
    <article className="rounded-lg border border-border bg-card p-5 sm:p-6 md:p-10">
      <p className="text-sm text-muted-foreground">Recipe</p>
      <h4 className="mt-1 text-balance font-display text-3xl font-bold leading-tight text-foreground md:text-4xl">
        {brewTitle(brew)}
      </h4>
      <p className="mt-2 text-lg text-foreground/85">
        {brew.style}
        {brew.brewer?.name && (
          <span className="text-muted-foreground">
            {" "}
            brewed by {brew.brewer.name}
          </span>
        )}
      </p>

      <Stages brew={brew} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-14">
        {ingredients.length > 0 && (
          <table className="w-full text-left">
            <caption className="mb-3 text-left font-display text-2xl font-bold text-foreground">
              Ingredients
            </caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Amount</th>
                <th scope="col">Unit</th>
                <th scope="col">Ingredient</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((ingredient, index) => (
                <tr
                  key={`${index}-${ingredient.name}`}
                  className="border-t border-border last:border-b"
                >
                  <td className="w-0 whitespace-nowrap py-2.5 pr-2 text-right font-medium tabular-nums text-foreground">
                    {ingredient.amount}
                  </td>
                  <td className="w-0 whitespace-nowrap py-2.5 pr-5 text-muted-foreground">
                    {ingredient.unit}
                  </td>
                  <td className="py-2.5 text-foreground/90">
                    {ingredient.name}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {(brew.description || kit.length > 0) && (
          <div>
            {brew.description && (
              <>
                <h5 className="font-display text-2xl font-bold text-foreground">
                  Notes
                </h5>
                <p className="mt-3 whitespace-pre-line text-pretty text-foreground/85">
                  <Linkified text={brew.description} />
                </p>
              </>
            )}
            {kit.length > 0 && (
              <dl className={cn(brew.description && "mt-8", "space-y-3")}>
                {kit.map((item) => (
                  <div key={item.term}>
                    <dt className="text-sm text-muted-foreground">
                      {item.term}
                    </dt>
                    <dd className="text-foreground/90">{item.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
