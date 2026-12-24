import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SyncAborted } from "./errors.ts";
import type { ImageConverter } from "./image_converter.ts";
import { docIdFor } from "./planner.ts";
import { runPhotoSync } from "./runner.ts";
import {
  docFor,
  fakeConvert,
  fakeReader,
  fakeStore,
  folder,
  image,
  listing,
} from "./test_fixtures.ts";

describe("runPhotoSync", () => {
  it("imports new photos numbered by date, then a rerun does nothing", async () => {
    const old = image({ createdTime: "2026-01-01T09:00:00Z" });
    const added = image({ createdTime: "2026-01-01T08:00:00Z" });
    const event = folder("Brew Day", [old, added]);
    const store = fakeStore([docFor(old, event, 1)]);
    const reader = fakeReader(listing(event));

    const report = await runPhotoSync({
      reader,
      store,
      convert: fakeConvert,
      rootFolderId: "root",
    });

    assert.equal(report.imported, 1);
    assert.equal(report.events["Brew Day"].imported, 1);
    assert.equal(report.renamed, 1);
    const created = store.docs.get(docIdFor(added.id))!;
    assert.equal(created.title, "Brew Day - Photo 1");
    assert.equal(created.date, "2026-01-01T08:00:00.000Z");
    assert.equal(
      store.docs.get(`legacy-${old.id}`)!.title,
      "Brew Day - Photo 2",
    );

    store.writes.length = 0;
    const rerun = await runPhotoSync({
      reader,
      store,
      convert: fakeConvert,
      rootFolderId: "root",
    });
    assert.equal(rerun.toImport, 0);
    assert.equal(rerun.renamed, 0);
    assert.deepEqual(store.writes, []);
  });

  it("writes nothing on a dry run, and reports per-event counts", async () => {
    const a = image({ md5Checksum: "same" });
    const b = image({ md5Checksum: "same" });
    const jpeg = image({ name: "X.jpg" });
    const raw = image({ name: "X.cr2", mimeType: "image/x-canon-cr2" });
    const store = fakeStore();
    const report = await runPhotoSync({
      reader: fakeReader(listing(folder("Picnic", [a, b, jpeg, raw]))),
      store,
      convert: fakeConvert,
      rootFolderId: "root",
      dryRun: true,
    });

    assert.deepEqual(store.writes, []);
    assert.equal(report.dryRun, true);
    assert.deepEqual(report.events.Picnic, {
      toImport: 2,
      imported: 0,
      failed: 0,
      skippedDoubles: 1,
      skippedRawTwins: 1,
    });
  });

  it("aborts before any write when the listing fails", async () => {
    const store = fakeStore([docFor(image(), folder("A", []), 1)]);
    await assert.rejects(
      runPhotoSync({
        reader: fakeReader(new SyncAborted("listing-failed")),
        store,
        convert: fakeConvert,
        rootFolderId: "root",
      }),
      SyncAborted,
    );
    assert.deepEqual(store.writes, []);
  });

  it("aborts before any write when no event folders come back", async () => {
    const store = fakeStore([docFor(image(), folder("A", []), 1)]);
    await assert.rejects(
      runPhotoSync({
        reader: fakeReader(listing()),
        store,
        convert: fakeConvert,
        rootFolderId: "root",
      }),
      SyncAborted,
    );
    assert.deepEqual(store.writes, []);
  });

  it("removes a document only when Drive confirms its file is gone", async () => {
    const kept = image();
    const deleted = image();
    const trashed = image();
    const movedOut = image();
    const unsure = image();
    const elsewhere = image();
    const event = folder("A", [kept, elsewhere]);
    const docs = [kept, deleted, trashed, movedOut, unsure].map((f, i) =>
      docFor(f, event, i + 1),
    );
    const store = fakeStore(docs);
    const reader = fakeReader(listing(event), {
      [deleted.id]: { kind: "gone" },
      [trashed.id]: { kind: "present", trashed: true, parents: [event.id] },
      [movedOut.id]: { kind: "present", trashed: false, parents: ["other"] },
      // `unsure` gets the default: unknown.
    });

    const report = await runPhotoSync({
      reader,
      store,
      convert: fakeConvert,
      rootFolderId: "root",
    });

    assert.deepEqual(
      reader.statusChecks.sort(),
      [deleted.id, trashed.id, movedOut.id, unsure.id].sort(),
    );
    assert.equal(report.removed, 3);
    assert.equal(report.keptUnconfirmed, 1);
    assert.ok(store.docs.has(`legacy-${kept.id}`));
    assert.ok(store.docs.has(`legacy-${unsure.id}`));
    assert.ok(!store.docs.has(`legacy-${deleted.id}`));
  });

  it("counts a bad photo and carries on", async () => {
    const bad = image();
    const good = image();
    const convert: ImageConverter = async (file, source) => {
      if (file.id === bad.id) throw new Error("corrupt");
      return fakeConvert(file, source);
    };
    const store = fakeStore();
    const report = await runPhotoSync({
      reader: fakeReader(listing(folder("A", [bad, good]))),
      store,
      convert,
      rootFolderId: "root",
    });
    assert.equal(report.failed, 1);
    assert.equal(report.imported, 1);
    assert.equal(report.events.A.failed, 1);
    assert.ok(store.docs.has(docIdFor(good.id)));
  });

  it("starts no import after the time budget and reports what remains", async () => {
    const images = Array.from({ length: 6 }, () => image());
    let clock = 0;
    const convert: ImageConverter = async (file, source) => {
      clock += 100; // each conversion takes 100 ms of fake time
      return fakeConvert(file, source);
    };
    const report = await runPhotoSync({
      reader: fakeReader(listing(folder("A", images))),
      store: fakeStore(),
      convert,
      rootFolderId: "root",
      now: () => clock,
      budgetMs: 250,
      concurrency: 1,
    });
    assert.equal(report.imported, 3);
    assert.equal(report.remaining, 3);
  });

  it("does not import a photo another run already created", async () => {
    const a = image();
    const event = folder("A", [a]);
    const store = fakeStore();
    let converted = 0;
    const convert: ImageConverter = async (file, source) => {
      converted++;
      return fakeConvert(file, source);
    };
    // The other run creates the document after this run has planned.
    const reader = fakeReader(listing(event));
    const listSynced = store.listSyncedDocs;
    let first = true;
    store.listSyncedDocs = async () => {
      const docs = await listSynced();
      if (first) {
        first = false;
        store.docs.set(docIdFor(a.id), {
          ...docFor(a, event, 1),
          _id: docIdFor(a.id),
        });
      }
      return docs;
    };
    const report = await runPhotoSync({
      reader,
      store,
      convert,
      rootFolderId: "root",
    });
    assert.equal(report.alreadyImported, 1);
    assert.equal(converted, 0);
  });

  describe("re-dating", () => {
    /// An event uploaded in 2024: two photos synced by the old code with
    /// their upload dates, one an editor re-dated, and one not yet imported.
    function oldEvent() {
      const byCamera = image({
        cameraTime: "2012:03:17 21:00:00",
        createdTime: "2024-04-27T10:00:00Z",
      });
      const byName = image({
        name: "20120317_190000.jpg",
        createdTime: "2024-04-27T11:00:00Z",
      });
      const edited = image({ createdTime: "2024-04-27T12:00:00Z" });
      const fresh = image({
        cameraTime: "2012:03:17 18:00:00",
        createdTime: "2024-04-27T13:00:00Z",
      });
      const event = folder("2012_03_17", [byCamera, byName, edited, fresh]);
      const docs = [
        docFor(byCamera, event, 1),
        docFor(byName, event, 2),
        docFor(edited, event, 3, { date: "2012-03-17T22:30:00Z" }),
      ];
      return { event, docs, fresh };
    }

    const redated = (camera: number, filename: number) => ({
      total: camera + filename,
      camera,
      filename,
      upload: 0,
      folder: 0,
    });

    it("reports re-dates by source and kept dates on a dry run", async () => {
      const { event, docs } = oldEvent();
      const store = fakeStore(docs);
      const report = await runPhotoSync({
        reader: fakeReader(listing(event)),
        store,
        convert: fakeConvert,
        rootFolderId: "root",
        dryRun: true,
      });
      assert.deepEqual(store.writes, []);
      assert.deepEqual(report.redated, redated(1, 1));
      assert.equal(report.datesKept, 1);
      assert.equal(report.renamed, 3);
    });

    it("re-dates and renumbers in one run, then a rerun does nothing", async () => {
      const { event, docs, fresh } = oldEvent();
      const store = fakeStore(docs);
      const reader = fakeReader(listing(event));
      const run = () =>
        runPhotoSync({
          reader,
          store,
          convert: fakeConvert,
          rootFolderId: "root",
        });

      const report = await run();
      assert.equal(report.imported, 1);
      assert.deepEqual(report.redated, redated(1, 1));
      assert.equal(report.datesKept, 1);

      const byTitle = [...store.docs.values()]
        .map((d) => [d.title, d.date, d.sourceFileId])
        .sort();
      assert.deepEqual(byTitle, [
        ["2012_03_17 - Photo 1", "2012-03-17T22:00:00.000Z", fresh.id],
        ["2012_03_17 - Photo 2", "2012-03-17T22:30:00Z", docs[2].sourceFileId],
        [
          "2012_03_17 - Photo 3",
          "2012-03-17T23:00:00.000Z",
          docs[1].sourceFileId,
        ],
        [
          "2012_03_17 - Photo 4",
          "2012-03-18T01:00:00.000Z",
          docs[0].sourceFileId,
        ],
      ]);

      store.writes.length = 0;
      const rerun = await run();
      assert.equal(rerun.renamed, 0);
      assert.deepEqual(rerun.redated, redated(0, 0));
      assert.equal(rerun.datesKept, 1);
      assert.deepEqual(store.writes, []);
    });
  });
});
