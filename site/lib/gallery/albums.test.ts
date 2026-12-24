import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { photoCount, toAlbums } from "./albums.ts";

let counter = 0;
function photo(event: string, date?: string, featured?: boolean) {
  counter++;
  return {
    _id: `p${counter}`,
    title: `${event} - Photo ${counter}`,
    event,
    date,
    featured,
  };
}

describe("toAlbums", () => {
  it("titles, addresses, dates and covers each event, newest first", () => {
    const cover = photo("Thirsty Orange_2024", "2024-04-27T19:00:00Z", true);
    const albums = toAlbums([
      photo("2012_03_17", "2012-03-18T01:00:00Z"),
      photo("Thirsty Orange_2024", "2024-04-27T18:00:00Z"),
      cover,
      photo("Holiday Party", "2025-12-14T02:00:00Z"),
      photo("Undated"),
    ]);
    assert.deepEqual(
      albums.map((a) => [a.title, a.slug, a.year, a.images.length]),
      [
        ["Holiday Party", "holiday-party", 2025, 1],
        ["Thirsty Orange 2024", "thirsty-orange-2024", 2024, 2],
        ["March 17, 2012", "2012-03-17", 2012, 1],
        ["Undated", "undated", undefined, 1],
      ],
    );
    assert.equal(albums[1].cover, cover);
  });

  it("takes the year from the folder name over the photos' dates", () => {
    const [album] = toAlbums([photo("Collab_2022", "2023-01-02T12:00:00Z")]);
    assert.equal(album.year, 2022);
  });

  it("dates a typed name by its newest photo in Eastern time", () => {
    // 9pm on New Year's Eve in Eastern time, already January 1 in UTC.
    const [album] = toAlbums([photo("Party", "2025-01-01T02:00:00Z")]);
    assert.equal(album.year, 2024);
  });

  it("gives nothing for no photos", () => {
    assert.deepEqual(toAlbums([]), []);
  });
});

describe("photoCount", () => {
  it("says photo for one and photos otherwise", () => {
    assert.equal(photoCount(1), "1 photo");
    assert.equal(photoCount(0), "0 photos");
    assert.equal(photoCount(659), "659 photos");
  });
});
