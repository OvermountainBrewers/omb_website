import { formatEasternDate } from "@/lib/dates";
import type { SanityBrew } from "@/lib/sanity/sanity.types";
import { cn } from "@/lib/utils";
import { Linkified } from "./linkified";

/// A brew's stages in the order they happen, each with the beer colour it
/// is poured in on the strip: paler early, darker as it nears done.
const stages = [
  { key: "yeastPrepDate", label: "Yeast prep", color: "bg-beer-pale" },
  { key: "brewDate", label: "Brew day", color: "bg-beer-gold" },
  { key: "conditioningDate", label: "Conditioning", color: "bg-beer-amber" },
  { key: "endDate", label: "Done", color: "bg-beer-copper" },
] as const;

export function brewTitle(brew: SanityBrew): string {
  if (brew.name) return brew.name;
  const brewer = brew.brewer?.name;
  return brewer ? `${brewer}'s ${brew.style}` : brew.style;
}

/** A brew as a recipe sheet: what it is, when, what went in, and with what. */
export function BrewSheet({ brew }: { brew: SanityBrew }) {
  const dated = stages.flatMap((stage) => {
    const at = brew.brewDates?.[stage.key];
    return at ? [{ ...stage, at }] : [];
  });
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

      {dated.length > 0 && (
        <ol
          aria-label="Stages"
          className="mt-8 grid gap-x-1 gap-y-5 sm:grid-cols-[repeat(var(--stages),minmax(0,1fr))]"
          style={{ "--stages": dated.length } as React.CSSProperties}
        >
          {dated.map((stage, index) => (
            <li key={stage.key}>
              <span
                aria-hidden="true"
                className={cn(
                  "block h-2.5",
                  stage.color,
                  index === 0 && "rounded-l-full",
                  index === dated.length - 1 && "rounded-r-full",
                  "max-sm:rounded-full",
                )}
              />
              <p className="mt-3 font-medium text-foreground">{stage.label}</p>
              <p className="text-sm text-muted-foreground">
                <time dateTime={stage.at}>{formatEasternDate(stage.at)}</time>
              </p>
            </li>
          ))}
        </ol>
      )}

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
