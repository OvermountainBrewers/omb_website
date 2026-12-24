import { test } from "node:test";
import assert from "node:assert/strict";
import {
  easternYear,
  formatEasternDate,
  formatEasternDateTime,
  formatEasternMonth,
  formatEasternMonthDay,
} from "./dates.ts";

test("formats a date in Eastern time, not UTC", () => {
  // 02:00 UTC on the 22nd is still the evening of the 21st in Abingdon.
  assert.equal(
    formatEasternDate("2026-11-22T02:00:00.000Z"),
    "November 21, 2026",
  );
});

test("formats a date and time in Eastern time across daylight saving", () => {
  // Winter: UTC-5.
  assert.match(
    formatEasternDateTime("2027-01-14T23:30:00.000Z"),
    /^Thursday, January 14, 2027,? (at )?6:30\sPM$/,
  );
  // Summer: UTC-4.
  assert.match(
    formatEasternDateTime("2027-07-08T22:30:00.000Z"),
    /^Thursday, July 8, 2027,? (at )?6:30\sPM$/,
  );
});

test("names the month and year in Eastern time, not UTC", () => {
  // 03:00 UTC on New Year's Day is still New Year's Eve in Abingdon.
  assert.equal(formatEasternMonth("2026-01-01T03:00:00.000Z"), "December");
  assert.equal(easternYear("2026-01-01T03:00:00.000Z"), 2025);
  assert.equal(formatEasternMonth("2025-06-10T22:30:00.000Z"), "June");
  assert.equal(easternYear("2025-06-10T22:30:00.000Z"), 2025);
});

test("formats a month and day in Eastern time", () => {
  // 03:00 UTC on January 1 is still New Year's Eve in Abingdon.
  assert.equal(
    formatEasternMonthDay("2025-01-01T03:00:00.000Z"),
    "December 31",
  );
  assert.equal(formatEasternMonthDay("2025-04-08T22:30:00.000Z"), "April 8");
});
