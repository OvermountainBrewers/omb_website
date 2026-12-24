import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { groupIntoEvents, type Groupable } from "./events.ts";

let counter = 0;
function photo(event: string | undefined, date: string | undefined) {
  counter++;
  return {
    _id: `img${counter}`,
    title: `${event} - Photo ${counter}`,
    event,
    date,
  } satisfies Groupable;
}

/// The same images in a scrambled but fixed order, as the query may return.
function scramble<T>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, key: (index * 7919) % 101 }))
    .sort((a, b) => a.key - b.key)
    .map(({ item }) => item);
}

describe("groupIntoEvents", () => {
  it("orders the production event folders newest first", () => {
    // Dated as the sync dates them: day folders on their day, year folders
    // from the camera, a file name stamp, or the January 1 fallback.
    const latest: Record<string, string> = {
      "2011_09_30": "2011-09-30T23:10:00Z",
      "2011_10_28": "2011-10-29T00:30:00Z",
      "2012_03_17": "2012-03-18T01:00:00Z",
      "2012_03_30": "2012-03-30T22:00:00Z",
      "2012_04_14": "2012-04-14T21:00:00Z",
      "2012_04_21": "2012-04-21T20:00:00Z",
      "2012_05_05": "2012-05-05T23:00:00Z",
      "2012_05_25": "2012-05-25T23:30:00Z",
      "2012_06_29": "2012-06-29T23:00:00Z",
      "2012_10_07": "2012-10-07T19:00:00Z",
      "2012_10_27": "2012-10-27T23:00:00Z",
      "2012_11_03": "2012-11-03T16:00:00Z",
      "2013_04_08": "2013-04-08T23:00:00Z",
      "2013_04_13": "2013-04-13T20:00:00Z",
      "2026_05_14": "2026-05-14T23:45:00Z",
      Asheville_2016: "2016-09-10T21:00:00Z",
      Asheville_2017: "2017-09-09T22:00:00Z",
      Collab_2017: "2017-03-04T20:00:00Z",
      Collab_2022: "2022-01-01T17:00:00Z",
      "Learn to Homebrew_2022": "2022-01-01T17:00:00Z",
      "Thirsty Orange_2017": "2017-06-17T23:00:00Z",
      "Thirsty Orange_2024": "2024-04-27T19:43:15Z",
    };
    const images = scramble(
      Object.entries(latest).flatMap(([event, date]) => [
        photo(event, date),
        photo(event, new Date(Date.parse(date) - 3_600_000).toISOString()),
      ]),
    );

    assert.deepEqual(
      groupIntoEvents(images).map((g) => g.name),
      [
        "2026_05_14",
        "Thirsty Orange_2024",
        "Collab_2022",
        "Learn to Homebrew_2022",
        "Asheville_2017",
        "Thirsty Orange_2017",
        "Collab_2017",
        "Asheville_2016",
        "2013_04_13",
        "2013_04_08",
        "2012_11_03",
        "2012_10_27",
        "2012_10_07",
        "2012_06_29",
        "2012_05_25",
        "2012_05_05",
        "2012_04_21",
        "2012_04_14",
        "2012_03_30",
        "2012_03_17",
        "2011_10_28",
        "2011_09_30",
      ],
    );
  });

  it("puts photos in the order taken inside an event", () => {
    const third = photo("Picnic", "2020-06-01T20:00:00Z");
    const first = photo("Picnic", "2020-06-01T18:00:00Z");
    const undated = photo("Picnic", undefined);
    const second = photo("Picnic", "2020-06-01T19:00:00Z");
    const [group] = groupIntoEvents([third, undated, first, second]);
    assert.deepEqual(group.images, [first, second, third, undated]);
  });

  it("places an event an editor typed by its photos' dates", () => {
    const typed = photo(" Holiday Party ", "2025-12-13T23:00:00Z");
    const groups = groupIntoEvents([
      photo("Thirsty Orange_2024", "2024-04-27T19:43:15Z"),
      typed,
      photo("2026_05_14", "2026-05-14T23:45:00Z"),
      photo("Holiday Party", "2025-12-13T22:00:00Z"),
    ]);
    assert.deepEqual(
      groups.map((g) => [g.name, g.images.length]),
      [
        ["2026_05_14", 1],
        ["Holiday Party", 2],
        ["Thirsty Orange_2024", 1],
      ],
    );
  });

  it("puts an event with no dated photo last", () => {
    const groups = groupIntoEvents([
      photo("Undated", undefined),
      photo("Dated", "2001-01-01T12:00:00Z"),
      photo(undefined, "2002-01-01T12:00:00Z"),
    ]);
    assert.deepEqual(
      groups.map((g) => g.name),
      ["", "Dated", "Undated"],
    );
  });
});
