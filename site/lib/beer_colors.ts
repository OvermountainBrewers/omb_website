import type { SanityBeerColor } from "./sanity/sanity.types";

/// Beer and foam colours, roughly by SRM, light to dark.
///
/// The one source of the beer palette: story blocks pour these into glasses,
/// and the site's ridge artwork layers them from pale (far) to black (near).
/// `app/globals.css` repeats the beer values as `--beer-*` custom properties
/// for CSS; `beer_colors.test.ts` fails if the two drift apart.
export const beerColors: Record<
  SanityBeerColor,
  { beer: string; foam: string }
> = {
  pale: { beer: "#f2dc6b", foam: "#fbf7ea" },
  gold: { beer: "#e5ad21", foam: "#fbf5e4" },
  amber: { beer: "#c26a16", foam: "#f6ead3" },
  copper: { beer: "#9a3f17", foam: "#f1e1c6" },
  brown: { beer: "#5b2c12", foam: "#e8d3b3" },
  black: { beer: "#1f0f08", foam: "#dcc29c" },
};
