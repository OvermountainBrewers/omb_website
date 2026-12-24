import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  datesTakenForFolder,
  fileNameTime,
  parseCameraTime,
} from "./date_taken.ts";
import { folder, image } from "./test_fixtures.ts";

const iso = (time: number | undefined) =>
  time === undefined ? undefined : new Date(time).toISOString();

describe("parseCameraTime", () => {
  it("reads the EXIF form as Eastern time, minding daylight saving", () => {
    assert.equal(
      iso(parseCameraTime("2012:03:17 14:05:09")),
      "2012-03-17T18:05:09.000Z",
    );
    assert.equal(
      iso(parseCameraTime("2011:10:28 20:00:00")),
      "2011-10-29T00:00:00.000Z",
    );
    assert.equal(
      iso(parseCameraTime("2012:11:03 20:00:00")),
      "2012-11-04T00:00:00.000Z",
    );
    assert.equal(
      iso(parseCameraTime("2013:01:05 20:00:00")),
      "2013-01-06T01:00:00.000Z",
    );
  });

  it("honours a zone when one is given", () => {
    assert.equal(
      iso(parseCameraTime("2012-03-17T14:05:09Z")),
      "2012-03-17T14:05:09.000Z",
    );
    assert.equal(
      iso(parseCameraTime("2012-03-17T14:05:09-07:00")),
      "2012-03-17T21:05:09.000Z",
    );
  });

  it("gives nothing for junk or an absent value", () => {
    for (const junk of [
      undefined,
      "",
      "0000:00:00 00:00:00",
      "2012:02:30 10:00:00",
      "2012:03:17",
      "yesterday",
    ]) {
      assert.equal(parseCameraTime(junk), undefined, String(junk));
    }
  });
});

describe("fileNameTime", () => {
  it("reads phone-style stamps as Eastern time", () => {
    for (const name of [
      "20240427_154315.jpg",
      "IMG_20240427_154315.jpg",
      "PXL_20240427_154315123.jpg",
    ]) {
      assert.equal(iso(fileNameTime(name)), "2024-04-27T19:43:15.000Z", name);
    }
  });

  it("gives nothing for camera-style names or impossible stamps", () => {
    assert.equal(fileNameTime("IMG_1234.jpg"), undefined);
    assert.equal(fileNameTime("20241340_250000.jpg"), undefined);
  });
});

describe("datesTakenForFolder", () => {
  it("prefers the camera, then the file name, then the upload time", () => {
    const camera = image({
      name: "20120317_100000.jpg",
      cameraTime: "2012:03:17 14:00:00",
      createdTime: "2012-03-17T23:00:00Z",
    });
    const named = image({
      name: "20120317_100000.jpg",
      createdTime: "2012-03-17T23:00:00Z",
    });
    const uploaded = image({ createdTime: "2012-03-17T23:00:00Z" });
    const dates = datesTakenForFolder(
      folder("2012_03_17", [camera, named, uploaded]),
    );
    assert.deepEqual(dates.get(camera.id), {
      date: "2012-03-17T18:00:00.000Z",
      source: "camera",
    });
    assert.deepEqual(dates.get(named.id), {
      date: "2012-03-17T14:00:00.000Z",
      source: "filename",
    });
    assert.deepEqual(dates.get(uploaded.id), {
      date: "2012-03-17T23:00:00.000Z",
      source: "upload",
    });
  });

  it("allows two days either side of a day folder, not three", () => {
    const twoAfter = image({
      cameraTime: "2012:03:19 23:00:00",
      createdTime: "2024-05-01T12:00:00Z",
    });
    const threeAfter = image({
      cameraTime: "2012:03:20 01:00:00",
      createdTime: "2024-05-01T12:00:00Z",
    });
    const dates = datesTakenForFolder(
      folder("2012_03_17", [twoAfter, threeAfter]),
    );
    assert.equal(dates.get(twoAfter.id)!.source, "camera");
    assert.deepEqual(dates.get(threeAfter.id), {
      date: "2012-03-17T16:00:00.000Z",
      source: "folder",
    });
  });

  it("uses noon Eastern on the day when nothing fits a day folder", () => {
    const late = image({
      cameraTime: "0000:00:00 00:00:00",
      createdTime: "2024-05-01T12:00:00Z",
    });
    assert.deepEqual(
      datesTakenForFolder(folder("2011_10_28", [late])).get(late.id),
      { date: "2011-10-28T16:00:00.000Z", source: "folder" },
    );
  });

  it("matches a year folder by the Eastern year", () => {
    // 11pm on New Year's Eve in Eastern time is already next year in UTC.
    const newYearsEve = image({
      cameraTime: "2017:12:31 23:00:00",
      createdTime: "2024-05-01T12:00:00Z",
    });
    assert.deepEqual(
      datesTakenForFolder(folder("Collab_2017", [newYearsEve])).get(
        newYearsEve.id,
      ),
      { date: "2018-01-01T04:00:00.000Z", source: "camera" },
    );
  });

  it("gives an undated photo in a year folder the earliest of its siblings", () => {
    const june = image({
      name: "20170610_120000.jpg",
      createdTime: "2024-05-01T12:00:00Z",
    });
    const march = image({
      cameraTime: "2017:03:02 18:00:00",
      createdTime: "2024-05-01T12:00:00Z",
    });
    const undated = image({ createdTime: "2024-05-01T12:00:00Z" });
    const dates = datesTakenForFolder(
      folder("Asheville_2017", [june, undated, march]),
    );
    assert.deepEqual(dates.get(undated.id), {
      date: dates.get(march.id)!.date,
      source: "folder",
    });
  });

  it("uses noon on January 1 when nothing in a year folder fits", () => {
    const undated = image({ createdTime: "2024-05-01T12:00:00Z" });
    assert.deepEqual(
      datesTakenForFolder(folder("Asheville_2016", [undated])).get(undated.id),
      { date: "2016-01-01T17:00:00.000Z", source: "folder" },
    );
  });

  it("takes the first valid candidate in a folder with no date", () => {
    const camera = image({ cameraTime: "2019:07:04 12:00:00" });
    const junk = image({
      cameraTime: "0000:00:00 00:00:00",
      createdTime: "2024-05-01T12:00:00Z",
    });
    const nothing = image({ createdTime: "not a time" });
    const dates = datesTakenForFolder(
      folder("Brew Day", [camera, junk, nothing]),
    );
    assert.equal(dates.get(camera.id)!.source, "camera");
    assert.deepEqual(dates.get(junk.id), {
      date: "2024-05-01T12:00:00.000Z",
      source: "upload",
    });
    assert.equal(dates.has(nothing.id), false);
  });
});
