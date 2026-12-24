import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { folderPeriod, readFolderName } from "./event_period.ts";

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

describe("readFolderName", () => {
  it("gives the name without its date", () => {
    assert.deepEqual(readFolderName("Thirsty Orange_2024"), {
      period: { kind: "year", year: 2024 },
      label: "Thirsty Orange",
    });
    assert.deepEqual(readFolderName("2012_03_17"), {
      period: { kind: "day", year: 2012, month: 3, day: 17 },
      label: "",
    });
    assert.deepEqual(readFolderName("Brew Day 2019_03_02 extra"), {
      period: { kind: "day", year: 2019, month: 3, day: 2 },
      label: "Brew Day extra",
    });
  });

  it("keeps a name with no date whole", () => {
    assert.deepEqual(readFolderName(" Holiday Party "), {
      label: "Holiday Party",
    });
  });
});
