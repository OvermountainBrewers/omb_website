import { test } from "node:test";
import assert from "node:assert/strict";
import { splitHomePhotos } from "./home_photos.ts";

const photo = (id: string) => ({ _id: id });
const ids = (photos: { _id: string }[]) => photos.map((p) => p._id);

test("puts the oldest featured photo beside the story and the rest in the photo section", () => {
  const featured = ["f1", "f2", "f3"].map(photo);
  const { story, photos } = splitHomePhotos(featured, [photo("l1")]);
  assert.equal(story?._id, "f3");
  assert.deepEqual(ids(photos), ["f1", "f2"]);
});

test("falls back to the newest photos when none are featured", () => {
  const latest = ["l1", "l2", "l3"].map(photo);
  const { story, photos } = splitHomePhotos([], latest);
  assert.equal(story, undefined);
  assert.deepEqual(ids(photos), ["l1", "l2", "l3"]);
});

test("with one featured photo, the story gets it and the newest others fill the section", () => {
  const latest = ["l1", "f1", "l2"].map(photo);
  const { story, photos } = splitHomePhotos([photo("f1")], latest);
  assert.equal(story?._id, "f1");
  assert.deepEqual(ids(photos), ["l1", "l2"]);
});

test("shows at most seven photos", () => {
  const featured = Array.from({ length: 8 }, (_, i) => photo(`f${i}`));
  const { story, photos } = splitHomePhotos(featured, []);
  assert.equal(story?._id, "f7");
  assert.equal(photos.length, 7);
});

test("returns nothing when there are no photos at all", () => {
  assert.deepEqual(splitHomePhotos([], []), { story: undefined, photos: [] });
});
