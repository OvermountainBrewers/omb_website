import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatPhotoDate } from "./format_date.ts";

describe("formatPhotoDate", () => {
  it("shows the Eastern day, whatever zone the code runs in", () => {
    // 9pm on March 17 in Eastern time, already March 18 in UTC.
    assert.equal(formatPhotoDate("2012-03-18T01:00:00Z"), "March 17, 2012");
    assert.equal(formatPhotoDate("2012-03-17T16:00:00.000Z"), "March 17, 2012");
  });

  it("shows nothing for a missing or broken date", () => {
    assert.equal(formatPhotoDate(undefined), "");
    assert.equal(formatPhotoDate(""), "");
    assert.equal(formatPhotoDate("soon"), "");
  });
});
