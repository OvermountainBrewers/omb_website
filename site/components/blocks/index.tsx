import type { PortableTextTypeComponent } from "next-sanity";
import { BeerFlight } from "./beer_flight";
import { BrewReadings } from "./brew_readings";
import { BrewSteps } from "./brew_steps";
import "./story_blocks.css";

/**
 * Story blocks, keyed by their Sanity `_type`. StyledText spreads this map
 * into Portable Text's `components.types`, so every page that renders rich
 * text renders these too.
 *
 * Adding a block: one component file in this folder and one line here, plus
 * a schema in cms/schemaTypes/blocks.
 */
export const storyBlocks = {
  beerFlight: BeerFlight,
  brewSteps: BrewSteps,
  brewReadings: BrewReadings,
} satisfies Record<string, PortableTextTypeComponent>;
