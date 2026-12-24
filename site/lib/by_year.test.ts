import { test } from "node:test";
import assert from "node:assert/strict";
import { groupByEasternYear } from "./by_year.ts";

test("groups by Eastern-time year, keeping the order", () => {
  const items = [
    { id: "a", at: "2026-03-01T12:00:00.000Z" },
    // 03:00 UTC on New Year's Day is still New Year's Eve in Abingdon.
    { id: "b", at: "2026-01-01T03:00:00.000Z" },
    { id: "c", at: "2025-06-10T22:30:00.000Z" },
  ];
  const years = groupByEasternYear(items, (item) => item.at);
  assert.deepEqual(
    years.map((y) => [y.year, y.items.map((item) => item.id)]),
    [
      [2026, ["a"]],
      [2025, ["b", "c"]],
    ],
  );
});

test("an empty list has no years", () => {
  assert.deepEqual(
    groupByEasternYear([], () => ""),
    [],
  );
});
