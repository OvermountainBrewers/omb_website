import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  eventCover,
  eventSlug,
  eventTitle,
  handWrittenTitle,
  photoAlt,
  uniqueSlugs,
} from "./event_names.ts";

describe("eventTitle", () => {
  it("reads a day folder as that day", () => {
    assert.equal(eventTitle("2012_03_17"), "March 17, 2012");
    assert.equal(eventTitle("2026_05_14"), "May 14, 2026");
    assert.equal(eventTitle("2011_10_28"), "October 28, 2011");
  });

  it("drops the underscore between a name and its year", () => {
    assert.equal(eventTitle("Thirsty Orange_2024"), "Thirsty Orange 2024");
    assert.equal(
      eventTitle("Learn to Homebrew_2022"),
      "Learn to Homebrew 2022",
    );
    assert.equal(eventTitle("Collab_2017"), "Collab 2017");
  });

  it("shows anything else as typed", () => {
    assert.equal(eventTitle(" Holiday Party "), "Holiday Party");
    assert.equal(eventTitle("Brew Day 2019"), "Brew Day 2019");
    assert.equal(eventTitle("2012_02_30"), "2012_02_30");
    assert.equal(eventTitle("Picnic 2019_03_02"), "Picnic 2019_03_02");
    assert.equal(eventTitle("2024"), "2024");
  });

  it("names photos with no event", () => {
    assert.equal(eventTitle(""), "Other photos");
    assert.equal(eventTitle("  "), "Other photos");
  });
});

describe("eventSlug", () => {
  it("makes an address from the folder name", () => {
    assert.equal(eventSlug("2012_03_17"), "2012-03-17");
    assert.equal(eventSlug("Thirsty Orange_2024"), "thirsty-orange-2024");
    assert.equal(eventSlug(" Café & Cider! "), "cafe-cider");
    assert.equal(eventSlug(""), "other");
    assert.equal(eventSlug("???"), "other");
  });
});

describe("uniqueSlugs", () => {
  it("leaves the older event its slug when two names collide", () => {
    // Newest first, as groupIntoEvents gives them.
    assert.deepEqual(
      uniqueSlugs(["Brew-Day", "Picnic", "Brew Day", "brew day"]),
      ["brew-day-3", "picnic", "brew-day-2", "brew-day"],
    );
  });
});

describe("handWrittenTitle", () => {
  it("skips the titles the photo sync writes", () => {
    assert.equal(
      handWrittenTitle({ title: "2012_03_17 - Photo 12" }),
      undefined,
    );
    assert.equal(
      handWrittenTitle({ title: "Thirsty Orange_2024 - Photo 3" }),
      undefined,
    );
    assert.equal(handWrittenTitle({ title: "" }), undefined);
    assert.equal(handWrittenTitle({ title: null }), undefined);
  });

  it("keeps one someone wrote", () => {
    assert.equal(
      handWrittenTitle({ title: " Washing apples, October 2012 " }),
      "Washing apples, October 2012",
    );
  });
});

describe("photoAlt", () => {
  it("replaces generated alt text with the event and the photo's place", () => {
    assert.equal(
      photoAlt({ alt: "2012_03_17 - Photo 4" }, "March 17, 2012", 4),
      "March 17, 2012, photo 4",
    );
    assert.equal(photoAlt({}, "Collab 2017", 9), "Collab 2017, photo 9");
  });

  it("keeps alt text someone wrote", () => {
    assert.equal(
      photoAlt({ alt: "Someone washes apples in a tub" }, "October 7, 2012", 3),
      "Someone washes apples in a tub",
    );
  });
});

describe("eventCover", () => {
  it("takes the photo chosen as cover over a featured one", () => {
    const photos = [
      { _id: "1", featured: true },
      { _id: "2", cover: true },
      { _id: "3" },
    ];
    assert.equal(eventCover(photos)?._id, "2");
  });

  it("takes the newest of several chosen covers", () => {
    const photos = [
      { _id: "1", cover: true },
      { _id: "2", featured: true },
      { _id: "3", cover: true },
      { _id: "4" },
    ];
    assert.equal(eventCover(photos)?._id, "3");
  });

  it("ignores covers that are switched off", () => {
    const photos = [
      { _id: "1", cover: false },
      { _id: "2", featured: true },
      { _id: "3", cover: null },
    ];
    assert.equal(eventCover(photos)?._id, "2");
  });

  it("takes the first featured photo", () => {
    const photos = [
      { _id: "1" },
      { _id: "2", featured: true },
      { _id: "3", featured: true },
    ];
    assert.equal(eventCover(photos)?._id, "2");
  });

  it("otherwise takes the photo halfway through", () => {
    assert.equal(
      eventCover([{ _id: "1" }, { _id: "2" }, { _id: "3" }])?._id,
      "2",
    );
    assert.equal(
      eventCover([{ _id: "1" }, { _id: "2" }, { _id: "3" }, { _id: "4" }])?._id,
      "2",
    );
    assert.equal(eventCover([{ _id: "1" }])?._id, "1");
    assert.equal(eventCover([]), undefined);
  });
});
