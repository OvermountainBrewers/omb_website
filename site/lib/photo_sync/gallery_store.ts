/// Reads and writes the gallery's `galleryImage` documents in Sanity.
///
/// Only documents with a `sourceFileId` are ever read, so the sync cannot
/// touch a photo an editor added by hand. The site's Sanity webhook refreshes
/// /gallery after each write; nothing here refreshes the site itself.

import { createClient, type SanityClient } from "@sanity/client";
import { apiVersion, dataset, projectId } from "../sanity/sanity.api";
import { SyncAborted } from "./errors.ts";
import type { GalleryDoc, PlannedPatch } from "./types.ts";

/// The fields of `cms/schemaTypes/galleryImage.ts` a new document is given.
export interface NewGalleryDoc {
  _id: string;
  title: string;
  alt: string;
  event: string;
  date: string;
  sourceFolder: string;
  sourceFileId: string;
  assetId: string;
}

export interface GalleryStore {
  listSyncedDocs(): Promise<GalleryDoc[]>;
  /// True if a document with this ID exists now. Checked just before an
  /// import, so a run that overlaps another does not convert a photo twice.
  exists(docId: string): Promise<boolean>;
  /// Returns the asset's document ID.
  uploadJpeg(data: Buffer, filename: string): Promise<string>;
  /// False if the document already existed (another run made it first).
  createIfNotExists(doc: NewGalleryDoc): Promise<boolean>;
  applyPatches(patches: readonly PlannedPatch[]): Promise<void>;
  /// Deletes the document, any draft of it, and then its asset if nothing
  /// else references the asset.
  remove(doc: GalleryDoc): Promise<void>;
  /// Deletes an asset only if no document references it.
  deleteAssetIfUnused(assetId: string): Promise<boolean>;
}

/// Patches go out in transactions of this many, so a first import that
/// renumbers hundreds of photos sends a handful of commits, not hundreds.
const PATCH_BATCH_SIZE = 100;

const SYNCED_DOCS_QUERY = `*[_type == "galleryImage" && defined(sourceFileId)]{
  _id, sourceFileId, sourceFolder, title, alt, event, date,
  "assetRef": image.asset._ref
}`;

export function createGalleryStore(): GalleryStore {
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!token) {
    console.error("Photo sync: SANITY_API_WRITE_TOKEN is not set");
    throw new SyncAborted("config-missing");
  }
  const client: SanityClient = createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
    // Published documents only: drafts and release versions are not synced.
    perspective: "published",
  });

  async function deleteAssetIfUnused(assetId: string): Promise<boolean> {
    const references = await client.fetch<number>(
      "count(*[references($assetId)])",
      { assetId },
      { perspective: "raw" },
    );
    if (references > 0) return false;
    await client.delete(assetId);
    return true;
  }

  return {
    async listSyncedDocs() {
      try {
        return await client.fetch<GalleryDoc[]>(SYNCED_DOCS_QUERY);
      } catch (error) {
        throw new SyncAborted("gallery-unreadable", { cause: error });
      }
    },

    async exists(docId) {
      const found = await client.fetch<string | null>(
        "*[_id == $docId][0]._id",
        {
          docId,
        },
      );
      return found !== null;
    },

    async uploadJpeg(data, filename) {
      const asset = await client.assets.upload("image", data, {
        filename,
        contentType: "image/jpeg",
      });
      return asset._id;
    },

    async createIfNotExists(doc) {
      const result = await client
        .transaction()
        .createIfNotExists({
          _id: doc._id,
          _type: "galleryImage",
          title: doc.title,
          alt: doc.alt,
          event: doc.event,
          date: doc.date,
          sourceFolder: doc.sourceFolder,
          sourceFileId: doc.sourceFileId,
          image: {
            _type: "image",
            asset: { _type: "reference", _ref: doc.assetId },
          },
        })
        .commit();
      return result.results.some((r) => r.operation === "create");
    },

    async applyPatches(patches) {
      for (let start = 0; start < patches.length; start += PATCH_BATCH_SIZE) {
        const transaction = client.transaction();
        for (const patch of patches.slice(start, start + PATCH_BATCH_SIZE)) {
          transaction.patch(patch.docId, (p) => p.set(patch.set));
        }
        await transaction.commit();
      }
    },

    async remove(doc) {
      await client
        .transaction()
        .delete(doc._id)
        .delete(`drafts.${doc._id}`)
        .commit();
      if (doc.assetRef) await deleteAssetIfUnused(doc.assetRef);
    },

    deleteAssetIfUnused,
  };
}
