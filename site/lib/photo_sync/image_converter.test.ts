import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sharp from "sharp";
import { convertImage, type ImageSource } from "./image_converter.ts";
import { image } from "./test_fixtures.ts";

async function picture(format: "png" | "tiff" | "jpeg", width = 40) {
  return sharp({
    create: {
      width,
      height: 20,
      channels: 4,
      background: { r: 200, g: 100, b: 0, alpha: 0.5 },
    },
  })
    .toFormat(format)
    .toBuffer();
}

function source(original: Buffer | Error, rendering: Buffer) {
  const calls: string[] = [];
  const src: ImageSource = {
    async download() {
      calls.push("download");
      if (original instanceof Error) throw original;
      return original;
    },
    async fetchRendering(link) {
      calls.push(`rendering:${link}`);
      return rendering;
    },
  };
  return { src, calls };
}

describe("convertImage", () => {
  it("converts a decodable original to an opaque JPEG", async () => {
    const { src, calls } = source(await picture("png"), Buffer.alloc(0));
    const result = await convertImage(
      image({ name: "a.png", mimeType: "image/png" }),
      src,
    );
    const meta = await sharp(result.data).metadata();
    assert.equal(meta.format, "jpeg");
    assert.equal(meta.hasAlpha, false);
    assert.equal(result.filename, "a.jpg");
    assert.equal(result.fromRendering, false);
    assert.deepEqual(calls, ["download"]);
  });

  it("uses Drive's rendering for HEIC and camera raws, never the original", async () => {
    for (const file of [
      image({ name: "IMG_1.HEIC", mimeType: "image/heic" }),
      image({ name: "IMG_2.CR2", mimeType: "image/x-canon-cr2" }),
    ]) {
      const { src, calls } = source(
        await picture("tiff"),
        await picture("jpeg", 2400),
      );
      const result = await convertImage(file, src);
      assert.equal(result.fromRendering, true);
      assert.equal((await sharp(result.data).metadata()).width, 2400);
      assert.deepEqual(calls, [`rendering:${file.thumbnailLink}`]);
    }
  });

  it("falls back to the rendering when the original does not decode", async () => {
    const { src } = source(Buffer.from("not an image"), await picture("jpeg"));
    const result = await convertImage(image(), src);
    assert.equal(result.fromRendering, true);
  });

  it("treats TIFF data under another type as a raw", async () => {
    const { src } = source(await picture("tiff"), await picture("jpeg", 2400));
    const result = await convertImage(
      image({ name: "odd.jpg", mimeType: "image/jpeg" }),
      src,
    );
    assert.equal(result.fromRendering, true);
  });

  it("fails the photo when there is no rendering to fall back to", async () => {
    const { src } = source(new Error("download failed"), Buffer.alloc(0));
    await assert.rejects(
      convertImage(image({ thumbnailLink: undefined }), src),
    );
  });
});
