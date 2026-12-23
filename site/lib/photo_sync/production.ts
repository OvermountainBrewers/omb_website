/// Wires the sync to the real Drive folder and the real gallery.

import { createDriveReader } from "./drive_reader.ts";
import { SyncAborted } from "./errors.ts";
import { createGalleryStore } from "./gallery_store.ts";
import { createGoogleTokenSource } from "./google_auth.ts";
import { convertImage } from "./image_converter.ts";
import { runPhotoSync, type SyncReport } from "./runner.ts";

export async function runProductionSync(options: {
  dryRun: boolean;
}): Promise<SyncReport> {
  const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!rootFolderId) {
    console.error("Photo sync: GOOGLE_DRIVE_FOLDER_ID is not set");
    throw new SyncAborted("config-missing");
  }
  return runPhotoSync({
    reader: createDriveReader({ getAccessToken: createGoogleTokenSource() }),
    store: createGalleryStore(),
    convert: convertImage,
    rootFolderId,
    dryRun: options.dryRun,
  });
}
