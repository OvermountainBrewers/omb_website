/// Builders and in-memory fakes for the photo sync's tests.

import type { DriveReader } from "./drive_reader.ts";
import type { GalleryStore, NewGalleryDoc } from "./gallery_store.ts";
import type { ImageConverter } from "./image_converter.ts";
import type {
  DriveImage,
  DriveListing,
  EventFolder,
  FileStatus,
  GalleryDoc,
  PlannedPatch,
} from "./types.ts";

let counter = 0;

export function image(overrides: Partial<DriveImage> = {}): DriveImage {
  counter++;
  return {
    id: `file${counter}`,
    name: `IMG_${counter}.jpg`,
    mimeType: "image/jpeg",
    createdTime: new Date(Date.UTC(2026, 0, 1, 0, counter)).toISOString(),
    md5Checksum: `md5-${counter}`,
    thumbnailLink: `https://lh3.googleusercontent.com/t${counter}=s220`,
    ...overrides,
  };
}

export function folder(
  name: string,
  images: DriveImage[],
  id = `folder-${name.replace(/\W/g, "")}`,
): EventFolder {
  return { id, name, images };
}

export function listing(...folders: EventFolder[]): DriveListing {
  return { folders };
}

/// The gallery document an earlier sync would have made for `file`.
export function docFor(
  file: DriveImage,
  eventFolder: EventFolder,
  number: number,
  overrides: Partial<GalleryDoc> = {},
): GalleryDoc {
  const label = `${eventFolder.name} - Photo ${number}`;
  return {
    _id: `legacy-${file.id}`,
    sourceFileId: file.id,
    sourceFolder: eventFolder.id,
    title: label,
    alt: label,
    event: eventFolder.name,
    date: file.createdTime,
    assetRef: `image-${file.id}-jpg`,
    ...overrides,
  };
}

export interface FakeReader extends DriveReader {
  statusChecks: string[];
}

export function fakeReader(
  driveListing: DriveListing | Error,
  statuses: Record<string, FileStatus> = {},
): FakeReader {
  const statusChecks: string[] = [];
  return {
    statusChecks,
    async readListing() {
      if (driveListing instanceof Error) throw driveListing;
      return driveListing;
    },
    async getFileStatus(fileId) {
      statusChecks.push(fileId);
      return statuses[fileId] ?? { kind: "unknown" };
    },
    async download() {
      return Buffer.from("original");
    },
    async fetchRendering() {
      return Buffer.from("rendering");
    },
  };
}

export interface FakeStore extends GalleryStore {
  docs: Map<string, GalleryDoc>;
  writes: string[];
}

export function fakeStore(initial: GalleryDoc[] = []): FakeStore {
  const docs = new Map(initial.map((d) => [d._id, { ...d }]));
  const writes: string[] = [];
  let assets = 0;
  return {
    docs,
    writes,
    async listSyncedDocs() {
      return [...docs.values()].map((d) => ({ ...d }));
    },
    async exists(docId) {
      return docs.has(docId);
    },
    async uploadJpeg() {
      writes.push("upload");
      return `image-new${++assets}-jpg`;
    },
    async createIfNotExists(doc: NewGalleryDoc) {
      writes.push(`create:${doc._id}`);
      if (docs.has(doc._id)) return false;
      const { assetId, ...fields } = doc;
      docs.set(doc._id, { ...fields, assetRef: assetId });
      return true;
    },
    async applyPatches(patches: readonly PlannedPatch[]) {
      for (const patch of patches) {
        writes.push(`patch:${patch.docId}`);
        const doc = docs.get(patch.docId);
        if (doc) docs.set(patch.docId, { ...doc, ...patch.set });
      }
    },
    async remove(doc) {
      writes.push(`remove:${doc._id}`);
      docs.delete(doc._id);
    },
    async deleteAssetIfUnused() {
      writes.push("delete-asset");
      return true;
    },
  };
}

export const fakeConvert: ImageConverter = async (file) => ({
  data: Buffer.from(file.id),
  filename: `${file.name}.jpg`,
  fromRendering: false,
});
