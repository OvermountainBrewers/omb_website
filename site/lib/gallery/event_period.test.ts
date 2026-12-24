import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { folderPeriod } from "./event_period.ts";

describe("folderPeriod", () => {
  it("reads a day from YYYY_MM_DD", () => {
    assert.deepEqual(folderPeriod("2012_03_17"), {
      kind: "day",
      year: 2012,
      month: 3,
      day: 17,
    });
  });

  it("reads a year from names like Collab_2022", () => {
    for (const [name, year] of [
      ["Asheville_2016", 2016],
      ["Learn to Homebrew_2022", 2022],
      ["Thirsty Orange_2024", 2024],
    ] as const) {
      assert.deepEqual(folderPeriod(name), { kind: "year", year });
    }
  });

  it("falls back to the year when the day does not exist", () => {
    assert.deepEqual(folderPeriod("2012_02_30"), { kind: "year", year: 2012 });
  });

  it("gives nothing for a name without a date", () => {
    assert.equal(folderPeriod("Brew Day"), undefined);
    assert.equal(folderPeriod("Batch 12345"), undefined);
  });
});
