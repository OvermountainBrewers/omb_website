import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { beerColors } from "./beer_colors.ts";

// CSS cannot import TypeScript, so app/globals.css repeats the beer colours
// as custom properties. This keeps the copy in step with the source.
test("globals.css declares every beer colour with the value in beer_colors.ts", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  for (const [name, { beer }] of Object.entries(beerColors)) {
    const declared = css.match(new RegExp(`--beer-${name}:\\s*(#[0-9a-fA-F]{6})`));
    assert.ok(declared, `--beer-${name} is missing from globals.css`);
    assert.equal(declared[1].toLowerCase(), beer.toLowerCase(), `--beer-${name}`);
  }
});
