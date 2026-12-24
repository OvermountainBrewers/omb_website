/// One sync run: read everything, plan, then write within a time budget.
///
/// Order matters for safety. Everything is read first, and any failure there
/// aborts before a single write. Removals happen only for documents whose
/// Drive file is confirmed gone one by one. Imports stop starting once the
/// budget is spent; what is left is reported and the next run picks it up,
/// because each run compares the whole of Drive with the whole gallery.

import type { DriveReader } from "./drive_reader.ts";
import type { GalleryStore } from "./gallery_store.ts";
import type { ImageConverter } from "./image_converter.ts";
import {
  docForImport,
  importDate,
  planDocPatches,
  planSync,
  targetsFor,
} from "./planner.ts";
import { runPool } from "./pool.ts";
import type { FileStatus, GalleryDoc, PlannedImport } from "./types.ts";

export interface SyncDeps {
  reader: DriveReader;
  store: GalleryStore;
  convert: ImageConverter;
  rootFolderId: string;
  dryRun?: boolean;
  now?: () => number;
  /// No new import starts after this many milliseconds.
  budgetMs?: number;
  /// Photos converted at once. Each holds a full-size image in memory.
  concurrency?: number;
}

export interface EventReport {
  toImport: number;
  imported: number;
  failed: number;
  skippedDoubles: number;
  skippedRawTwins: number;
}

/// Counts and event names only. The cron route returns this as JSON and the
/// GitHub workflow prints it in a public log, so it must never hold a Drive
/// ID, a token or a file name.
export interface SyncReport {
  dryRun: boolean;
  eventFolders: number;
  driveImages: number;
  syncedDocs: number;
  toImport: number;
  imported: number;
  failed: number;
  /// Imports not started because the time budget ran out.
  remaining: number;
  /// Imports another run had already made by the time this one got there.
  alreadyImported: number;
  skippedDoubles: number;
  skippedRawTwins: number;
  /// Documents whose file is missing from the listing.
  missingFromListing: number;
  /// Of those, confirmed gone (to be) removed.
  removed: number;
  /// Missing from the listing, but Drive did not confirm them gone.
  keptUnconfirmed: number;
  removeFailed: number;
  renamed: number;
  renameFailed: boolean;
  events: Record<string, EventReport>;
}

export const DEFAULT_BUDGET_MS = 240_000;
export const DEFAULT_CONCURRENCY = 3;

/// A document may be removed only if Drive says its file is gone: not found,
/// in the trash, or moved out of every event folder.
function confirmedGone(status: FileStatus, eventFolderIds: Set<string>) {
  if (status.kind === "gone") return true;
  if (status.kind === "unknown") return false;
  return status.trashed || !status.parents.some((p) => eventFolderIds.has(p));
}

export async function runPhotoSync(deps: SyncDeps): Promise<SyncReport> {
  const now = deps.now ?? Date.now;
  const started = now();
  const budgetMs = deps.budgetMs ?? DEFAULT_BUDGET_MS;
  const concurrency = deps.concurrency ?? DEFAULT_CONCURRENCY;
  const dryRun = deps.dryRun === true;
  const { reader, store } = deps;

  // 1. Read everything. Each of these throws SyncAborted on failure.
  const listing = await reader.readListing(deps.rootFolderId);
  const docs = await store.listSyncedDocs();
  const plan = planSync(listing, docs);

  const report: SyncReport = {
    dryRun,
    eventFolders: listing.folders.length,
    driveImages: listing.folders.reduce((n, f) => n + f.images.length, 0),
    syncedDocs: docs.length,
    toImport: plan.imports.length,
    imported: 0,
    failed: 0,
    remaining: 0,
    alreadyImported: 0,
    skippedDoubles: 0,
    skippedRawTwins: 0,
    missingFromListing: plan.removalCandidates.length,
    removed: 0,
    keptUnconfirmed: 0,
    removeFailed: 0,
    renamed: 0,
    renameFailed: false,
    events: {},
  };
  for (const [name, counts] of Object.entries(plan.events)) {
    report.events[name] = { ...counts, imported: 0, failed: 0 };
    report.skippedDoubles += counts.skippedDoubles;
    report.skippedRawTwins += counts.skippedRawTwins;
  }

  // 2. Confirm each missing file one by one (reads only).
  const eventFolderIds = new Set(listing.folders.map((f) => f.id));
  const toRemove: GalleryDoc[] = [];
  await runPool(plan.removalCandidates, concurrency, async (doc) => {
    const status = await reader.getFileStatus(doc.sourceFileId);
    if (confirmedGone(status, eventFolderIds)) toRemove.push(doc);
    else report.keptUnconfirmed++;
  });

  const removedIds = new Set(toRemove.map((d) => d._id));
  const remainingDocs = docs.filter((d) => !removedIds.has(d._id));
  // New photos are numbered alongside the ones that stay.
  const afterImports = [...remainingDocs, ...plan.imports.map(docForImport)];
  const targets = targetsFor(listing, afterImports);

  if (dryRun) {
    const importIds = new Set(plan.imports.map((i) => i.docId));
    report.removed = toRemove.length;
    report.renamed = planDocPatches(listing, afterImports).filter(
      (patch) => !importIds.has(patch.docId),
    ).length;
    return report;
  }

  // 3. Removals.
  for (const doc of toRemove) {
    try {
      await store.remove(doc);
      report.removed++;
    } catch (error) {
      report.removeFailed++;
      console.error(`Photo sync: removing "${doc.title}" failed:`, error);
    }
  }

  // 4. Imports, within the time budget.
  await runPool(plan.imports, concurrency, async (planned) => {
    if (now() - started >= budgetMs) {
      report.remaining++;
      return;
    }
    const label = targets.get(planned.docId)?.label;
    const outcome = await importOne(deps, planned, label, now);
    const event = report.events[planned.folder.name];
    if (outcome === "imported") {
      report.imported++;
      event.imported++;
    } else if (outcome === "existed") {
      report.alreadyImported++;
    } else {
      report.failed++;
      event.failed++;
    }
  });

  // 5. Numbers, titles, events and moves, from what is in the gallery now.
  try {
    const current = await store.listSyncedDocs();
    const patches = planDocPatches(listing, current);
    await store.applyPatches(patches);
    report.renamed = patches.length;
  } catch (error) {
    report.renameFailed = true;
    console.error("Photo sync: renumbering failed:", error);
  }

  return report;
}

/// Converts, uploads and creates one photo. Never throws: a bad photo is
/// logged and counted, and the run goes on.
async function importOne(
  deps: SyncDeps,
  planned: PlannedImport,
  label: string | undefined,
  now: () => number,
): Promise<"imported" | "existed" | "failed"> {
  const { store, reader } = deps;
  const { file, folder } = planned;
  try {
    if (!label) throw new Error("No label for a planned import");
    if (await store.exists(planned.docId)) return "existed";
    const image = await deps.convert(file, reader);
    const assetId = await store.uploadJpeg(image.data, image.filename);
    const created = await store.createIfNotExists({
      _id: planned.docId,
      title: label,
      alt: label,
      event: folder.name,
      date: importDate(file) ?? new Date(now()).toISOString(),
      sourceFolder: folder.id,
      sourceFileId: file.id,
      assetId,
    });
    if (created) return "imported";
    // Another run created it between our check and our write. Sanity
    // stores identical uploads as one asset, so delete ours only if it is
    // unused.
    await store.deleteAssetIfUnused(assetId);
    return "existed";
  } catch (error) {
    console.error(
      `Photo sync: ${folder.name}: importing ${file.name} failed:`,
      error,
    );
    return "failed";
  }
}
