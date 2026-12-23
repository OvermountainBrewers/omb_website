/// Turns one Drive image into the JPEG the gallery stores.
///
/// Moved from the retired Google Cloud Function (`importDrivePhotos.ts`): sharp
/// rotates by EXIF, flattens transparency onto white and writes a quality-90
/// mozjpeg. sharp's prebuilt binary cannot decode HEIC or camera raws, so for
/// those, and for any file sharp fails on, Drive's own 2400px JPEG rendering
/// is used. That rendering goes through the same sharp step.

import sharp from "sharp";
import { needsDriveRendering } from "./image_kinds.ts";
import type { DriveImage } from "./types.ts";

export interface ConvertedImage {
  data: Buffer;
  filename: string;
  /// True when the JPEG came from Drive's rendering, not the original file.
  fromRendering: boolean;
}

/// Where the converter gets bytes from. The Drive reader provides both.
export interface ImageSource {
  download(fileId: string): Promise<Buffer>;
  fetchRendering(thumbnailLink: string): Promise<Buffer>;
}

export type ImageConverter = (
  file: DriveImage,
  source: ImageSource,
) => Promise<ConvertedImage>;

async function toGalleryJpeg(input: Buffer): Promise<Buffer> {
  return sharp(input, {
    // Keeps decoding partially corrupt photos, as the old function did.
    failOn: "none",
    limitInputPixels: 0,
    sequentialRead: true,
    pages: 1,
  })
    .rotate()
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .jpeg({ quality: 90, force: true, mozjpeg: true })
    .toBuffer();
}

/// Most camera raws are TIFF containers. One that Drive labelled neither by
/// MIME type nor by extension would still decode, as its small embedded
/// preview, so a TIFF that does not say it is one is treated as a raw.
async function assertNotHiddenRaw(input: Buffer, file: DriveImage) {
  const { format } = await sharp(input).metadata();
  if (format === "tiff" && file.mimeType.toLowerCase() !== "image/tiff") {
    throw new Error("TIFF data under another type: likely a camera raw");
  }
}

function jpegName(name: string): string {
  return name.replace(/\.[^/.]+$/, "") + ".jpg";
}

export const convertImage: ImageConverter = async (file, source) => {
  const filename = jpegName(file.name);

  if (!needsDriveRendering(file)) {
    try {
      const original = await source.download(file.id);
      await assertNotHiddenRaw(original, file);
      return {
        data: await toGalleryJpeg(original),
        filename,
        fromRendering: false,
      };
    } catch (error) {
      if (!file.thumbnailLink) throw error;
      console.warn(
        `Photo sync: decoding ${file.name} failed, using Drive's rendering`,
      );
    }
  }

  if (!file.thumbnailLink) {
    throw new Error("Drive has no rendering for this file");
  }
  const rendering = await source.fetchRendering(file.thumbnailLink);
  return {
    data: await toGalleryJpeg(rendering),
    filename,
    fromRendering: true,
  };
};
