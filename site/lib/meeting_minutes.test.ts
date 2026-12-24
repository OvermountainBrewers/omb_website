import { test } from "node:test";
import assert from "node:assert/strict";
import {
  archiveByYear,
  neighbors,
  titleRepeatsDate,
} from "./meeting_minutes.ts";

const june = {
  slug: "june-2025",
  title: "June 2025 Meeting",
  meetingDate: "2025-06-10T22:30:00Z",
};
const january = {
  slug: "january-2025",
  title: "January 2025 Meeting",
  meetingDate: "2025-01-21T23:00:00Z",
};
// 10 PM on New Year's Eve in Abingdon: still 2024 there.
const newYearsEve = {
  slug: "nye",
  title: "Party",
  meetingDate: "2025-01-01T03:00:00Z",
};
const undated = { slug: "lost", title: "Lost minutes" };

test("groups by Eastern year in the given order, undated last", () => {
  const years = archiveByYear([june, undated, january, newYearsEve]);
  assert.deepEqual(
    years.map(({ year, minutes }) => [year, minutes.map((m) => m.slug)]),
    [
      [2025, ["june-2025", "january-2025"]],
      [2024, ["nye"]],
      [null, ["lost"]],
    ],
  );
  assert.deepEqual(archiveByYear([]), []);
});

test("spots a title that only restates the date", () => {
  assert.equal(titleRepeatsDate("June 2025 Meeting", june.meetingDate), true);
  assert.equal(
    titleRepeatsDate(" june  2025 meeting ", june.meetingDate),
    true,
  );
  assert.equal(titleRepeatsDate(undefined, june.meetingDate), true);
  assert.equal(
    titleRepeatsDate("June 2025 Meeting: Cider Night", june.meetingDate),
    false,
  );
  assert.equal(titleRepeatsDate("May 2025 Meeting", june.meetingDate), false);
});

test("finds the older and newer meetings", () => {
  const list = [june, january, newYearsEve];
  assert.deepEqual(neighbors(list, "january-2025"), {
    newer: june,
    older: newYearsEve,
  });
  assert.deepEqual(neighbors(list, "june-2025"), {
    newer: undefined,
    older: january,
  });
  assert.deepEqual(neighbors(list, "missing"), {});
});
