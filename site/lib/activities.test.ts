import { test } from "node:test";
import assert from "node:assert/strict";
import { groupByYear, planActivities } from "./activities.ts";
import type { SanityBrew, SanityEvent } from "./sanity/sanity.types";

const event = (id: string, date?: string): SanityEvent => ({
  _id: id,
  _type: "event",
  name: id,
  date,
});

const brew = (id: string, endDate: string): SanityBrew => ({
  _id: id,
  _type: "brew",
  brewer: { name: "Brewer" } as SanityBrew["brewer"],
  style: "Dunkles Bock",
  ingredients: [],
  brewDates: { endDate },
});

const now = Date.parse("2025-06-01T12:00:00Z");
const ids = (list: { id: string }[]) => list.map((a) => a.id);

test("splits at now: upcoming soonest first, past newest first", () => {
  const plan = planActivities(
    {
      events: [
        event("may", "2025-05-10T22:30:00Z"),
        event("july", "2025-07-08T22:30:00Z"),
        event("june", "2025-06-12T22:30:00Z"),
        event("april", "2025-04-08T22:30:00Z"),
      ],
    },
    now,
  );
  assert.deepEqual(ids(plan.upcoming), ["june", "july"]);
  assert.deepEqual(ids(plan.past), ["may", "april"]);
});

test("something at exactly now is upcoming", () => {
  const plan = planActivities(
    { events: [event("now", new Date(now).toISOString())] },
    now,
  );
  assert.deepEqual(ids(plan.upcoming), ["now"]);
  assert.deepEqual(plan.past, []);
});

test("keeps an event and a brew that share a date", () => {
  // The old page keyed a Map by date, so one of these vanished.
  const date = "2024-07-16T22:00:00Z";
  const plan = planActivities(
    { events: [event("meeting", date)], brews: [brew("bock", date)] },
    now,
  );
  assert.deepEqual(ids(plan.past).sort(), ["bock", "meeting"]);
});

test("a brew is placed by its end date and is never the next event", () => {
  const plan = planActivities(
    {
      events: [event("meeting", "2025-06-12T22:30:00Z")],
      brews: [brew("lager", "2025-06-05T00:00:00Z")],
    },
    now,
  );
  assert.deepEqual(ids(plan.upcoming), ["lager", "meeting"]);
  assert.equal(plan.next?._id, "meeting");
  assert.equal(plan.upcoming[0].kind, "brew");
});

test("no next event when only brews are coming", () => {
  const plan = planActivities(
    { brews: [brew("lager", "2025-06-05T00:00:00Z")] },
    now,
  );
  assert.equal(plan.next, undefined);
});

test("events without a date are left out", () => {
  const plan = planActivities({ events: [event("draft")] }, now);
  assert.deepEqual(plan.upcoming, []);
  assert.deepEqual(plan.past, []);
});

test("does not mutate its input", () => {
  const events = [
    event("b", "2025-05-10T22:30:00Z"),
    event("a", "2025-04-08T22:30:00Z"),
  ];
  planActivities({ events }, now);
  assert.deepEqual(
    events.map((e) => e._id),
    ["b", "a"],
  );
});

test("groups by the year in Eastern time", () => {
  // 03:00 UTC on New Year's Day is still New Year's Eve in Abingdon.
  const plan = planActivities(
    {
      events: [
        event("new-years-eve", "2025-01-01T03:00:00Z"),
        event("january", "2025-01-21T23:00:00Z"),
        event("december", "2024-12-10T23:00:00Z"),
      ],
    },
    now,
  );
  const years = groupByYear(plan.past);
  assert.deepEqual(
    years.map((y) => [y.year, ids(y.activities)]),
    [
      [2025, ["january"]],
      [2024, ["new-years-eve", "december"]],
    ],
  );
});
