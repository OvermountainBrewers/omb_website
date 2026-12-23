import type { SanityBrewSteps } from "@/lib/sanity/sanity.types";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./block_frame";

/** A numbered timeline of a brew day. The line down the side fills as you scroll. */
export function BrewSteps({ value }: { value: SanityBrewSteps }) {
  const steps = (value.steps ?? []).filter((step) => step?.title?.trim());
  if (steps.length === 0) return null;
  return (
    <BlockFrame kind="Brew day" title={value.title}>
      <div className="story-steps relative">
        {/* The track, and the fill that grows down it. Both run through the step numbers' centres. */}
        <span
          aria-hidden="true"
          className="absolute top-4 bottom-4 left-4 w-0.5 -translate-x-1/2 rounded-full bg-slate-600"
        />
        <span
          aria-hidden="true"
          className="story-steps-fill absolute top-4 bottom-4 left-4 w-0.5 origin-top -translate-x-1/2 rounded-full bg-primary"
        />
        {/* role="list" keeps list semantics in Safari, which drops them with list-style: none. */}
        <ol role="list" className="relative flex flex-col gap-6">
          {steps.map((step, index) => {
            const mishap = step.mishap === true;
            return (
              <li
                key={step._key ?? index}
                // The last step covers the track below its number, so the line ends there.
                className="story-step relative flex gap-4 last:before:absolute last:before:top-4 last:before:bottom-0 last:before:left-0 last:before:w-8 last:before:bg-slate-800"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-4 ring-slate-800",
                    mishap
                      ? "bg-red-400 text-slate-950"
                      : "bg-primary text-slate-950",
                  )}
                >
                  {mishap ? "!" : index + 1}
                </span>
                <div
                  className={cn(
                    "min-w-0 flex-1 pt-1",
                    mishap &&
                      "-mt-1 rounded-lg border border-red-400/50 bg-red-400/10 px-3 py-2",
                  )}
                >
                  {mishap && (
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-red-300">
                      Mishap
                    </p>
                  )}
                  <p className="font-semibold leading-snug break-words text-foreground">
                    <span className="sr-only">Step {index + 1}: </span>
                    {step.title}
                  </p>
                  {step.description?.trim() && (
                    <p className="mt-1 leading-relaxed break-words whitespace-pre-line text-slate-300">
                      {step.description}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </BlockFrame>
  );
}
