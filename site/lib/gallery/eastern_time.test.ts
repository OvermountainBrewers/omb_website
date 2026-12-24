import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  easternDayNumber,
  easternToInstant,
  easternWallTime,
  isRealWallTime,
} from "./eastern_time.ts";

const wall = (y: number, mo: number, d: number, h = 0, mi = 0, s = 0) => ({
  year: y,
  month: mo,
  day: d,
  hour: h,
  minute: mi,
  second: s,
});

describe("easternToInstant", () => {
  it("reads winter times as EST (UTC-5)", () => {
    assert.equal(
      new Date(easternToInstant(wall(2012, 3, 10, 14, 5, 9))).toISOString(),
      "2012-03-10T19:05:09.000Z",
    );
  });

  it("reads summer times as EDT (UTC-4), across the March switch", () => {
    assert.equal(
      new Date(easternToInstant(wall(2012, 3, 17, 14, 5, 9))).toISOString(),
      "2012-03-17T18:05:09.000Z",
    );
  });

  it("takes the earlier hour when the clocks go back", () => {
    assert.equal(
      new Date(easternToInstant(wall(2012, 11, 4, 1, 30))).toISOString(),
      "2012-11-04T05:30:00.000Z",
    );
  });

  it("round-trips through easternWallTime", () => {
    const time = wall(2024, 4, 27, 15, 43, 15);
    assert.deepEqual(easternWallTime(easternToInstant(time)), time);
  });
});

describe("isRealWallTime", () => {
  it("rejects zeros, impossible days and out-of-range fields", () => {
    assert.equal(isRealWallTime(wall(0, 0, 0)), false);
    assert.equal(isRealWallTime(wall(2012, 2, 30)), false);
    assert.equal(isRealWallTime(wall(2012, 13, 1)), false);
    assert.equal(isRealWallTime(wall(2012, 1, 1, 24)), false);
    assert.equal(isRealWallTime(wall(2012, 2, 29, 23, 59, 59)), true);
  });
});

describe("easternDayNumber", () => {
  it("uses the Eastern calendar day, not the UTC one", () => {
    const lateEvening = Date.parse("2012-03-18T02:00:00Z"); // 10pm on the 17th
    assert.equal(
      easternDayNumber(lateEvening),
      Date.UTC(2012, 2, 17) / 86_400_000,
    );
  });
});
