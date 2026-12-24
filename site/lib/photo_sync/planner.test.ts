import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SyncAborted } from "./errors.ts";
import { docIdFor, planDocPatches, planSync } from "./planner.ts";
import { docFor, folder, image, listing } from "./test_fixtures.ts";

describe("planSync", () => {
  it("imports every photo whose file ID is not in the gallery", () => {
    const a = image();
    const b = image();
    const event = folder("Brew Day", [a, b]);
    const plan = planSync(listing(event), [docFor(a, event, 1)]);

    assert.deepEqual(
      plan.imports.map((i) => i.docId),
      [docIdFor(b.id)],
    );
    assert.equal(plan.events["Brew Day"].toImport, 1);
  });

  it("makes document IDs from the Drive ID, without a dot", () => {
    const id = docIdFor("1AbC-d_E");
    assert.equal(id, "drive-photo-1AbC-d_E");
    assert.ok(!id.includes("."));
  });

  it("imports copies with the same md5 once, the earliest", () => {
    const first = image({ md5Checksum: "same" });
    const copy = image({ md5Checksum: "same" });
    const plan = planSync(listing(folder("Picnic", [copy, first])), []);

    assert.deepEqual(
      plan.imports.map((i) => i.file.id),
      [first.id],
    );
    assert.equal(plan.events.Picnic.skippedDoubles, 1);
  });

  it("skips a copy of a photo that is already published", () => {
    const published = image({ md5Checksum: "same" });
    const copy = image({ md5Checksum: "same" });
    const event = folder("Picnic", [published, copy]);
    const plan = planSync(listing(event), [docFor(published, event, 1)]);

    assert.equal(plan.imports.length, 0);
    assert.equal(plan.events.Picnic.skippedDoubles, 1);
  });

  it("dedupes per event folder, not across folders", () => {
    const one = image({ md5Checksum: "same" });
    const two = image({ md5Checksum: "same" });
    const plan = planSync(listing(folder("A", [one]), folder("B", [two])), []);
    assert.equal(plan.imports.length, 2);
  });

  it("treats photos without a checksum as separate pictures", () => {
    const plan = planSync(
      listing(
        folder("A", [
          image({ md5Checksum: undefined }),
          image({ md5Checksum: undefined }),
        ]),
      ),
      [],
    );
    assert.equal(plan.imports.length, 2);
  });

  it("skips a camera raw whose JPEG twin is in the folder", () => {
    const jpeg = image({ name: "IMG_0042.JPG" });
    const raw = image({ name: "img_0042.CR2", mimeType: "image/x-canon-cr2" });
    const loneRaw = image({
      name: "IMG_0099.CR2",
      mimeType: "image/x-canon-cr2",
    });
    const plan = planSync(listing(folder("Comp", [raw, jpeg, loneRaw])), []);

    assert.deepEqual(
      plan.imports.map((i) => i.file.id).sort(),
      [jpeg.id, loneRaw.id].sort(),
    );
    assert.equal(plan.events.Comp.skippedRawTwins, 1);
  });

  it("recognises a raw by its extension when Drive gives a generic type", () => {
    const jpeg = image({ name: "DSC_1.jpg" });
    const raw = image({ name: "DSC_1.NEF", mimeType: "image/x-dcraw-unknown" });
    const plan = planSync(listing(folder("Comp", [jpeg, raw])), []);
    assert.deepEqual(
      plan.imports.map((i) => i.file.id),
      [jpeg.id],
    );
  });

  it("leaves published doubles alone when both files still exist", () => {
    const a = image({ md5Checksum: "same" });
    const b = image({ md5Checksum: "same" });
    const event = folder("Picnic", [a, b]);
    const plan = planSync(listing(event), [
      docFor(a, event, 1),
      docFor(b, event, 2),
    ]);
    assert.equal(plan.imports.length, 0);
    assert.equal(plan.removalCandidates.length, 0);
  });

  it("only proposes removal for documents missing from the listing", () => {
    const kept = image();
    const missing = image();
    const event = folder("Picnic", [kept]);
    const plan = planSync(listing(event), [
      docFor(kept, event, 1),
      docFor(missing, event, 2),
    ]);
    assert.deepEqual(
      plan.removalCandidates.map((d) => d.sourceFileId),
      [missing.id],
    );
  });

  it("aborts when no event folders come back", () => {
    assert.throws(
      () => planSync(listing(), [docFor(image(), folder("X", []), 1)]),
      (error: unknown) =>
        error instanceof SyncAborted && error.reason === "no-event-folders",
    );
  });

  it("plans nothing on a rerun of a finished sync", () => {
    const a = image();
    const b = image();
    const event = folder("Brew Day", [a, b]);
    const docs = [docFor(a, event, 1), docFor(b, event, 2)];
    const plan = planSync(listing(event), docs);
    assert.equal(plan.imports.length, 0);
    assert.equal(plan.removalCandidates.length, 0);
    assert.deepEqual(planDocPatches(listing(event), docs).patches, []);
  });
});

describe("planDocPatches", () => {
  it("numbers photos by date within their event", () => {
    const early = image({ createdTime: "2026-01-01T10:00:00Z" });
    const late = image({ createdTime: "2026-01-01T12:00:00Z" });
    const event = folder("Picnic", [late, early]);
    const { patches } = planDocPatches(listing(event), [
      docFor(late, event, 1),
      docFor(early, event, 2),
    ]);
    assert.deepEqual(patches.map((p) => [p.docId, p.set.title]).sort(), [
      [`legacy-${early.id}`, "Picnic - Photo 1"],
      [`legacy-${late.id}`, "Picnic - Photo 2"],
    ]);
  });

  it("keeps a title or alt an editor typed", () => {
    const a = image();
    const event = folder("Picnic", [a]);
    const { patches } = planDocPatches(listing(event), [
      docFor(a, folder("Old Name", [a], event.id), 1, {
        title: "Our first batch of cider",
      }),
    ]);
    assert.deepEqual(patches, [
      {
        docId: `legacy-${a.id}`,
        set: { event: "Picnic", alt: "Picnic - Photo 1" },
      },
    ]);
  });

  it("follows a renamed folder", () => {
    const a = image();
    const event = folder("Spring Picnic", [a], "f1");
    const { patches } = planDocPatches(listing(event), [
      docFor(a, folder("Picnic", [a], "f1"), 1),
    ]);
    assert.deepEqual(patches[0].set, {
      event: "Spring Picnic",
      title: "Spring Picnic - Photo 1",
      alt: "Spring Picnic - Photo 1",
    });
  });

  it("moves a photo whose file moved to another event folder", () => {
    const a = image();
    const from = folder("A", [], "fa");
    const to = folder("B", [a], "fb");
    const { patches } = planDocPatches(listing(from, to), [docFor(a, from, 1)]);
    assert.deepEqual(patches[0].set, {
      event: "B",
      sourceFolder: "fb",
      title: "B - Photo 1",
      alt: "B - Photo 1",
    });
  });

  it("does not touch documents whose file is not listed", () => {
    const listed = image();
    const unlisted = image();
    const event = folder("A", [listed]);
    const { patches } = planDocPatches(listing(event), [
      docFor(listed, event, 1),
      docFor(unlisted, event, 9),
    ]);
    assert.deepEqual(patches, []);
  });
});

describe("re-dating by date taken", () => {
  // Uploaded in 2024, taken at the event in 2012.
  const takenLate = () =>
    image({
      cameraTime: "2012:03:17 21:00:00",
      createdTime: "2024-04-27T10:00:00Z",
    });
  const takenEarly = () =>
    image({
      cameraTime: "2012:03:17 19:00:00",
      createdTime: "2024-04-27T11:00:00Z",
    });

  it("replaces an upload date with the date taken, and renumbers from it", () => {
    const late = takenLate();
    const early = takenEarly();
    const event = folder("2012_03_17", [late, early]);
    const docs = [docFor(late, event, 1), docFor(early, event, 2)];

    const { patches, datesKept } = planDocPatches(listing(event), docs);
    assert.deepEqual(datesKept, []);
    assert.deepEqual(
      patches.sort((a, b) => (a.docId < b.docId ? -1 : 1)),
      [
        {
          docId: `legacy-${late.id}`,
          set: {
            title: "2012_03_17 - Photo 2",
            alt: "2012_03_17 - Photo 2",
            date: "2012-03-18T01:00:00.000Z",
          },
          dateSource: "camera",
        },
        {
          docId: `legacy-${early.id}`,
          set: {
            title: "2012_03_17 - Photo 1",
            alt: "2012_03_17 - Photo 1",
            date: "2012-03-17T23:00:00.000Z",
          },
          dateSource: "camera",
        },
      ].sort((a, b) => (a.docId < b.docId ? -1 : 1)),
    );

    const after = docs.map((doc) => ({
      ...doc,
      ...patches.find((p) => p.docId === doc._id)?.set,
    }));
    assert.deepEqual(planDocPatches(listing(event), after), {
      patches: [],
      datesKept: [],
    });
  });

  it("keeps a date an editor set, and counts it", () => {
    const photo = takenLate();
    const event = folder("2012_03_17", [photo]);
    const doc = docFor(photo, event, 1, { date: "2012-03-16T12:00:00Z" });
    assert.deepEqual(planDocPatches(listing(event), [doc]), {
      patches: [],
      datesKept: [doc._id],
    });
  });

  it("compares dates as times, not as text", () => {
    const photo = takenLate();
    const event = folder("2012_03_17", [photo]);
    const asStored = docFor(photo, event, 1, { date: "2024-04-27T10:00:00Z" });
    const { patches } = planDocPatches(listing(event), [asStored]);
    assert.equal(patches[0].set.date, "2012-03-18T01:00:00.000Z");
    const taken = { ...asStored, date: "2012-03-18T01:00:00Z" };
    assert.deepEqual(planDocPatches(listing(event), [taken]).patches, []);
  });

  it("gives new imports the date taken", () => {
    const photo = takenLate();
    const plan = planSync(listing(folder("2012_03_17", [photo])), []);
    assert.equal(plan.imports[0].date, "2012-03-18T01:00:00.000Z");
  });

  it("still keeps the earliest-uploaded of two copies", () => {
    const first = image({
      md5Checksum: "same",
      cameraTime: "2012:03:17 21:00:00",
      createdTime: "2024-04-27T10:00:00Z",
    });
    const copy = image({
      md5Checksum: "same",
      cameraTime: "2012:03:17 19:00:00",
      createdTime: "2024-04-27T11:00:00Z",
    });
    const plan = planSync(listing(folder("2012_03_17", [copy, first])), []);
    assert.deepEqual(
      plan.imports.map((i) => i.file.id),
      [first.id],
    );
  });
});
