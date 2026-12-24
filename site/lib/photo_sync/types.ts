/// Shapes shared by the photo sync's planner, its boundaries and its runner.
///
/// The sync keeps no state of its own: every run compares a complete Drive
/// listing with every synced gallery document and works out what to do from
/// the difference.

import type { DateSource } from "./date_taken.ts";

/// An image file inside an event folder, with the Drive fields the sync uses.
export interface DriveImage {
  id: string;
  name: string;
  mimeType: string;
  /// ISO timestamp of when the file was added to Drive. One candidate for
  /// when the photo was taken (see `date_taken.ts`), and which of two copies
  /// is kept.
  createdTime: string;
  /// Drive's `imageMediaMetadata.time`: the camera's clock when the photo was
  /// taken, as Drive reports it. Absent when the file carries no EXIF.
  cameraTime?: string;
  /// Absent for files Drive stores without content (rare for images).
  md5Checksum?: string;
  /// Drive's own rendering of the file, ending in a size suffix like `=s220`.
  thumbnailLink?: string;
}

/// A direct subfolder of the root Drive folder. Its name is the event's name.
export interface EventFolder {
  id: string;
  name: string;
  images: DriveImage[];
}

/// The whole root folder: every event folder and every image inside each.
export interface DriveListing {
  folders: EventFolder[];
}

/// A published `galleryImage` document that came from Drive (it has a
/// `sourceFileId`). Documents an editor made by hand are never read.
export interface GalleryDoc {
  _id: string;
  sourceFileId: string;
  sourceFolder?: string;
  title?: string;
  alt?: string;
  event?: string;
  date?: string;
  assetRef?: string;
}

/// One photo to copy from Drive into the gallery.
export interface PlannedImport {
  docId: string;
  file: DriveImage;
  folder: { id: string; name: string };
  /// When the photo was taken (ISO), or undefined if nothing says.
  date: string | undefined;
}

/// Field changes for one existing gallery document.
export interface PlannedPatch {
  docId: string;
  set: Partial<
    Pick<GalleryDoc, "title" | "alt" | "event" | "sourceFolder" | "date">
  >;
  /// Where a new `date` in `set` came from. Reported as counts only.
  dateSource?: DateSource;
}

/// Per-event numbers, reported by name so the response holds no IDs.
export interface EventCounts {
  toImport: number;
  skippedDoubles: number;
  skippedRawTwins: number;
}

export interface SyncPlan {
  imports: PlannedImport[];
  /// Documents whose Drive file is missing from the listing. Each one still
  /// needs to be confirmed gone, one by one, before it is removed.
  removalCandidates: GalleryDoc[];
  events: Record<string, EventCounts>;
}

/// What Drive says about one file when asked for it directly.
export type FileStatus =
  | { kind: "gone" }
  | { kind: "present"; trashed: boolean; parents: string[] }
  | { kind: "unknown" };
