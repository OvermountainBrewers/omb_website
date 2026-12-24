/// Reads the photo folder through Drive's REST API (v3), with a read-only
/// token from `google_auth.ts`. Plain `fetch`, so the site does not carry the
/// `googleapis` package.

import { SyncAborted } from "./errors.ts";
import { runPool } from "./pool.ts";
import type {
  DriveImage,
  DriveListing,
  EventFolder,
  FileStatus,
} from "./types.ts";

export interface DriveReader {
  /// Every event folder under the root and every image in each. Throws
  /// `SyncAborted` if the root, or any page of any listing, can't be read.
  readListing(rootFolderId: string): Promise<DriveListing>;
  /// Asks Drive about one file directly, to confirm it is really gone.
  getFileStatus(fileId: string): Promise<FileStatus>;
  /// The original file's bytes.
  download(fileId: string): Promise<Buffer>;
  /// Drive's own 2400px JPEG rendering of a file.
  fetchRendering(thumbnailLink: string): Promise<Buffer>;
}

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

interface DriveReaderOptions {
  getAccessToken: () => Promise<string>;
  fetch?: Fetch;
  /// How many folders to list at once.
  concurrency?: number;
}

const API = "https://www.googleapis.com/drive/v3/files";
const FOLDER_MIME = "application/vnd.google-apps.folder";
const IMAGE_FIELDS =
  "nextPageToken, files(id, name, mimeType, createdTime, md5Checksum, thumbnailLink, imageMediaMetadata(time))";

/// An image as Drive lists it, before it becomes a `DriveImage`.
type ListedImage = Omit<DriveImage, "cameraTime"> & {
  imageMediaMetadata?: { time?: string };
};

function toDriveImage({ imageMediaMetadata, ...file }: ListedImage) {
  const image: DriveImage = file;
  if (imageMediaMetadata?.time) image.cameraTime = imageMediaMetadata.time;
  return image;
}
const REQUEST_TIMEOUT_MS = 60_000;

/// Drive IDs hold only letters, digits, `-` and `_`. Checked before an ID goes
/// into a query string, so a strange value can't change the query.
function assertDriveId(id: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("Not a Drive ID");
  return id;
}

/// `thumbnailLink` ends in a size suffix such as `=s220`. Asking for `=s2400`
/// returns a 2400px JPEG, which Drive renders even for HEIC and camera raws.
export function renderingUrl(thumbnailLink: string): string {
  const sizeSuffix = /=s\d+[^=/]*$/;
  return sizeSuffix.test(thumbnailLink)
    ? thumbnailLink.replace(sizeSuffix, "=s2400")
    : `${thumbnailLink}=s2400`;
}

export function createDriveReader(options: DriveReaderOptions): DriveReader {
  const fetchFn: Fetch = options.fetch ?? ((url, init) => fetch(url, init));
  const concurrency = options.concurrency ?? 3;

  async function get(url: string): Promise<Response> {
    const token = await options.getAccessToken();
    return fetchFn(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  }

  /// Follows `nextPageToken` to the end. Any failed page fails the listing:
  /// a partial listing would make present photos look deleted.
  async function listAll<T>(q: string, fields: string): Promise<T[]> {
    const items: T[] = [];
    let pageToken: string | undefined;
    do {
      const params = new URLSearchParams({
        q,
        fields,
        pageSize: "1000",
        supportsAllDrives: "true",
        includeItemsFromAllDrives: "true",
      });
      if (pageToken) params.set("pageToken", pageToken);
      const response = await get(`${API}?${params}`);
      if (!response.ok) {
        throw new SyncAborted("listing-failed", {
          cause: new Error(`Drive list answered ${response.status}`),
        });
      }
      const body = (await response.json()) as {
        files?: T[];
        nextPageToken?: string;
      };
      items.push(...(body.files ?? []));
      pageToken = body.nextPageToken || undefined;
    } while (pageToken);
    return items;
  }

  async function assertRootReadable(rootId: string): Promise<void> {
    let response: Response;
    try {
      response = await get(
        `${API}/${rootId}?fields=id,mimeType,trashed&supportsAllDrives=true`,
      );
    } catch (error) {
      throw new SyncAborted("root-unreadable", { cause: error });
    }
    if (!response.ok) throw new SyncAborted("root-unreadable");
    const root = (await response.json()) as {
      mimeType?: string;
      trashed?: boolean;
    };
    if (root.mimeType !== FOLDER_MIME || root.trashed) {
      throw new SyncAborted("root-unreadable");
    }
  }

  return {
    async readListing(rootFolderId) {
      const rootId = assertDriveId(rootFolderId);
      await assertRootReadable(rootId);

      let folders: { id: string; name: string }[];
      try {
        folders = await listAll(
          `'${rootId}' in parents and mimeType='${FOLDER_MIME}' and trashed=false`,
          "nextPageToken, files(id, name)",
        );
      } catch (error) {
        if (error instanceof SyncAborted) throw error;
        throw new SyncAborted("listing-failed", { cause: error });
      }

      const result: EventFolder[] = new Array(folders.length);
      try {
        await runPool(folders, concurrency, async (folder, index) => {
          const listed = await listAll<ListedImage>(
            `'${assertDriveId(folder.id)}' in parents and mimeType contains 'image/' and trashed=false`,
            IMAGE_FIELDS,
          );
          result[index] = {
            id: folder.id,
            name: folder.name,
            images: listed.map(toDriveImage),
          };
        });
      } catch (error) {
        if (error instanceof SyncAborted) throw error;
        throw new SyncAborted("listing-failed", { cause: error });
      }
      return { folders: result };
    },

    async getFileStatus(fileId) {
      try {
        const response = await get(
          `${API}/${assertDriveId(fileId)}?fields=id,trashed,parents&supportsAllDrives=true`,
        );
        if (response.status === 404) return { kind: "gone" };
        if (!response.ok) return { kind: "unknown" };
        const file = (await response.json()) as {
          trashed?: boolean;
          parents?: string[];
        };
        return {
          kind: "present",
          trashed: file.trashed === true,
          parents: file.parents ?? [],
        };
      } catch {
        return { kind: "unknown" };
      }
    },

    async download(fileId) {
      const response = await get(
        `${API}/${assertDriveId(fileId)}?alt=media&supportsAllDrives=true`,
      );
      if (!response.ok) {
        throw new Error(`Drive download answered ${response.status}`);
      }
      return Buffer.from(await response.arrayBuffer());
    },

    async fetchRendering(thumbnailLink) {
      const url = new URL(renderingUrl(thumbnailLink));
      // The token goes only to Google's own hosts.
      if (url.protocol !== "https:" || !isGoogleHost(url.hostname)) {
        throw new Error("Unexpected rendering host");
      }
      const response = await get(url.toString());
      if (!response.ok) {
        throw new Error(`Drive rendering answered ${response.status}`);
      }
      return Buffer.from(await response.arrayBuffer());
    },
  };
}

function isGoogleHost(hostname: string): boolean {
  return (
    hostname === "googleusercontent.com" ||
    hostname.endsWith(".googleusercontent.com") ||
    hostname === "googleapis.com" ||
    hostname.endsWith(".googleapis.com") ||
    hostname.endsWith(".google.com")
  );
}
