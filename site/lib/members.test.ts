import { test } from "node:test";
import assert from "node:assert/strict";
import { beerColors } from "./beer_colors.ts";
import { groupMembers, initials, monogram } from "./members.ts";

test("lists officers in seat order and everyone else by name", () => {
  const { officers, others } = groupMembers([
    { name: "Zed Ames", officerPosition: "Technologist" },
    { name: "Paul Davidson" },
    { name: "Donna Dingus", officerPosition: "President" },
    { name: "Allen McKenna" },
    { name: "Crystal Davidson", officerPosition: "treasurer" },
    { name: "Steve Paulson", officerPosition: "Vice President" },
    { name: "Nia Odd", officerPosition: "Brewmaster" },
  ]);
  assert.deepEqual(
    officers.map((m) => m.name),
    ["Donna Dingus", "Steve Paulson", "Crystal Davidson", "Zed Ames", "Nia Odd"],
  );
  assert.deepEqual(
    others.map((m) => m.name),
    ["Allen McKenna", "Paul Davidson"],
  );
});

test("a blank position is not an officer seat", () => {
  const { officers, others } = groupMembers([
    { name: "A", officerPosition: "  " },
  ]);
  assert.equal(officers.length, 0);
  assert.equal(others.length, 1);
});

test("takes the first and last initials", () => {
  assert.equal(initials("Steve Paulson"), "SP");
  assert.equal(initials("  mary ann  smith "), "MS");
  assert.equal(initials("Cher"), "C");
  assert.equal(initials(""), "");
});

test("gives a name the same beer colour every time, never pale or black", () => {
  assert.deepEqual(monogram("David Stone"), monogram("David Stone"));
  const names = ["David Stone", "Steve Paulson", "Justen Dick", "Allen McKenna", "Ann Lee", "Bo Kim", "Cy Young", "Di Nu"];
  const backgrounds = new Set(names.map((name) => monogram(name).background));
  assert.ok(backgrounds.size >= 3, "names spread across the palette");
  assert.ok(!backgrounds.has(beerColors.black.beer));
  assert.ok(!backgrounds.has(beerColors.pale.beer));
});
