import { google } from "googleapis";
import type { drive_v3 } from "googleapis";
import { createClient } from "@sanity/client";

// Shared by the HTTP function (watchDriveChanges) and the backfill CLI
// (importDrivePhotos), so both write to Sanity and read Drive the same way.

export const sanityClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  useCdn: false,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION!,
  token: process.env.SANITY_API_WRITE_TOKEN!,
});

export function createDriveClient(): drive_v3.Drive {
  // googleapis accepts the GoogleAuth instance directly and resolves (and
  // caches) the underlying credential client on first request.
  const auth = new google.auth.GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });
  return google.drive({ version: "v3", auth });
}
