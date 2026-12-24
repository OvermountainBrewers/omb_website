/// Works out what a sync run should do. Pure: no network, no clock.
///
/// Each run passes in the whole Drive listing and every synced gallery
/// document. The planner answers from those two alone, so a rerun after a
/// finished sync plans nothing, and two overlapping runs plan the same work.

import { datesTakenForFolder, type DateTaken } from "./date_taken.ts";
import { SyncAborted } from "./errors.ts";
import { isCameraRaw, stemOf } from "./image_kinds.ts";
import type {
  DriveImage,
  DriveListing,
  EventCounts,
  EventFolder,
  GalleryDoc,
  PlannedImport,
  PlannedPatch,
  SyncPlan,
} from "./types.ts";

/// The gallery document ID for a Drive file. Deterministic, so two runs that
/// import the same photo at once both target one document
/// (`createIfNotExists`). Drive IDs hold only letters, digits, `-` and `_`,
/// and the prefix has no dot: a dot would make the document private.
export function docIdFor(fileId: string): string {
  return `drive-photo-${fileId}`;
}

/// Matches a title or alt the sync wrote, like "Oktoberfest - Photo 12".
/// Anything else was typed by an editor and is left as it is.
const GENERATED_LABEL = / - Photo \d+$/;

export function generatedLabel(folderName: string, photoNumber: number) {
  return `${folderName} - Photo ${photoNumber}`;
}

function byCreatedThenId(a: DriveImage, b: DriveImage): number {
  const time = Date.parse(a.createdTime) - Date.parse(b.createdTime);
  if (time !== 0 && !Number.isNaN(time)) return time;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/// Imports and removal candidates. Throws `SyncAborted` when the listing has
/// no event folders: an empty answer more likely means Drive access broke
/// than that the club deleted every event.
export function planSync(
  listing: DriveListing,
  docs: readonly GalleryDoc[],
): SyncPlan {
  if (listing.folders.length === 0) throw new SyncAborted("no-event-folders");

  const publishedFileIds = new Set(docs.map((doc) => doc.sourceFileId));
  const listedFileIds = new Set(
    listing.folders.flatMap((folder) => folder.images.map((image) => image.id)),
  );

  const imports: PlannedImport[] = [];
  const events: Record<string, EventCounts> = {};

  for (const folder of listing.folders) {
    const counts = (events[folder.name] ??= {
      toImport: 0,
      skippedDoubles: 0,
      skippedRawTwins: 0,
    });
    const picked = pickImportsForFolder(folder, publishedFileIds, counts);
    const dates = picked.length > 0 ? datesTakenForFolder(folder) : undefined;
    for (const file of picked) {
      imports.push({
        docId: docIdFor(file.id),
        file,
        folder: { id: folder.id, name: folder.name },
        date: dates?.get(file.id)?.date,
      });
    }
    counts.toImport += picked.length;
  }

  const removalCandidates = docs.filter(
    (doc) => !listedFileIds.has(doc.sourceFileId),
  );

  return { imports, removalCandidates, events };
}

/// Each picture in an event folder is imported once. Copies with the same
/// md5Checksum are one picture, and a camera raw with a non-raw twin of the
/// same name is the same shot. Doubles that were already published are left
/// alone; this only decides what to add.
function pickImportsForFolder(
  folder: EventFolder,
  publishedFileIds: ReadonlySet<string>,
  counts: EventCounts,
): DriveImage[] {
  const nonRawStems = new Set(
    folder.images.filter((i) => !isCameraRaw(i)).map((i) => stemOf(i.name)),
  );
  const publishedMd5s = new Set(
    folder.images
      .filter((i) => publishedFileIds.has(i.id) && i.md5Checksum)
      .map((i) => i.md5Checksum),
  );

  const groups = new Map<string, DriveImage[]>();
  for (const image of folder.images) {
    if (publishedFileIds.has(image.id)) continue;
    if (isCameraRaw(image) && nonRawStems.has(stemOf(image.name))) {
      counts.skippedRawTwins++;
      continue;
    }
    // A file without a checksum can't be matched, so it is its own picture.
    const key = image.md5Checksum
      ? `md5:${image.md5Checksum}`
      : `id:${image.id}`;
    const group = groups.get(key);
    if (group) group.push(image);
    else groups.set(key, [image]);
  }

  const picked: DriveImage[] = [];
  for (const group of groups.values()) {
    const md5 = group[0].md5Checksum;
    if (md5 && publishedMd5s.has(md5)) {
      counts.skippedDoubles += group.length;
      continue;
    }
    group.sort(byCreatedThenId);
    picked.push(group[0]);
    counts.skippedDoubles += group.length - 1;
  }
  return picked.sort(byCreatedThenId);
}

function byDateThenId(a: GalleryDoc, b: GalleryDoc): number {
  const aTime = a.date ? Date.parse(a.date) : Number.POSITIVE_INFINITY;
  const bTime = b.date ? Date.parse(b.date) : Number.POSITIVE_INFINITY;
  if (aTime !== bTime) return aTime < bTime ? -1 : 1;
  return a._id < b._id ? -1 : a._id > b._id ? 1 : 0;
}

/// What one synced document should look like: its file's current event
/// folder, its date, and its generated label, numbered by date within that
/// folder.
export interface DocTarget {
  folder: { id: string; name: string };
  date: string | undefined;
  /// Set when `date` replaces the date the old sync generated.
  dateSource?: DateTaken["source"];
  /// True when the document keeps a date that is neither its file's upload
  /// time nor when the photo was taken: an editor set it.
  dateKept: boolean;
  label: string;
}

function sameInstant(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b) return false;
  const aTime = Date.parse(a);
  return !Number.isNaN(aTime) && aTime === Date.parse(b);
}

/// The date a document should have. Earlier syncs stored the file's upload
/// time; a date equal to it is replaced by when the photo was taken. Any
/// other date was set by an editor, or is already right, and is kept.
function targetDate(
  doc: GalleryDoc,
  file: DriveImage,
  taken: DateTaken | undefined,
): Pick<DocTarget, "date" | "dateSource" | "dateKept"> {
  if (taken && sameInstant(doc.date, taken.date)) {
    return { date: doc.date, dateKept: false };
  }
  if (taken && sameInstant(doc.date, file.createdTime)) {
    return { date: taken.date, dateSource: taken.source, dateKept: false };
  }
  return {
    date: doc.date,
    dateKept: !sameInstant(doc.date, file.createdTime),
  };
}

/// The target state of every document whose file is in the listing.
/// Documents whose file is not listed are left out. Everything a run patches
/// is decided here, in one pass, so numbering is worked out from the dates the
/// documents will have and one run is enough.
export function targetsFor(
  listing: DriveListing,
  docs: readonly GalleryDoc[],
): Map<string, DocTarget> {
  const listed = new Map<string, { folder: EventFolder; file: DriveImage }>();
  for (const folder of listing.folders) {
    for (const file of folder.images) listed.set(file.id, { folder, file });
  }

  const docsByFolder = new Map<EventFolder, GalleryDoc[]>();
  for (const doc of docs) {
    const folder = listed.get(doc.sourceFileId)?.folder;
    if (!folder) continue;
    const list = docsByFolder.get(folder);
    if (list) list.push(doc);
    else docsByFolder.set(folder, [doc]);
  }

  const targets = new Map<string, DocTarget>();
  for (const [folder, folderDocs] of docsByFolder) {
    const taken = datesTakenForFolder(folder);
    const dated = folderDocs.map((doc) => {
      const file = listed.get(doc.sourceFileId)!.file;
      const target = targetDate(doc, file, taken.get(file.id));
      return { doc, target, byDate: { ...doc, date: target.date } };
    });
    dated
      .sort((a, b) => byDateThenId(a.byDate, b.byDate))
      .forEach(({ doc, target }, index) => {
        targets.set(doc._id, {
          folder: { id: folder.id, name: folder.name },
          ...target,
          label: generatedLabel(folder.name, index + 1),
        });
      });
  }
  return targets;
}

function isGenerated(text: string | undefined): boolean {
  return !text || GENERATED_LABEL.test(text);
}

export interface DocPatchPlan {
  /// Only documents that really change.
  patches: PlannedPatch[];
  /// Documents that keep a date an editor set (see `DocTarget.dateKept`).
  datesKept: string[];
}

/// Patches that keep each document in step with its target: a renamed folder
/// renames its event, a photo moved to another event folder follows it,
/// numbers close up after a removal, and a date the old sync took from the
/// upload time becomes the date taken. A title, alt or date an editor set is
/// kept.
export function planDocPatches(
  listing: DriveListing,
  docs: readonly GalleryDoc[],
): DocPatchPlan {
  const targets = targetsFor(listing, docs);
  const patches: PlannedPatch[] = [];
  const datesKept: string[] = [];

  for (const doc of docs) {
    const target = targets.get(doc._id);
    if (!target) continue;

    if (target.dateKept) datesKept.push(doc._id);
    const set: PlannedPatch["set"] = {};
    if (doc.event !== target.folder.name) set.event = target.folder.name;
    if (doc.sourceFolder !== target.folder.id) {
      set.sourceFolder = target.folder.id;
    }
    if (isGenerated(doc.title) && doc.title !== target.label) {
      set.title = target.label;
    }
    if (isGenerated(doc.alt) && doc.alt !== target.label) {
      set.alt = target.label;
    }
    if (target.dateSource && target.date !== undefined) {
      set.date = target.date;
    }
    if (Object.keys(set).length === 0) continue;
    patches.push(
      set.date === undefined
        ? { docId: doc._id, set }
        : { docId: doc._id, set, dateSource: target.dateSource },
    );
  }
  return { patches, datesKept };
}

/// The document a planned import will create, before it has a label, so new
/// photos can be numbered alongside the ones already published.
export function docForImport(planned: PlannedImport): GalleryDoc {
  return {
    _id: planned.docId,
    sourceFileId: planned.file.id,
    sourceFolder: planned.folder.id,
    event: planned.folder.name,
    date: planned.date,
  };
}
