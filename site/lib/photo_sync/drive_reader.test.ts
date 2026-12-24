import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createDriveReader, renderingUrl } from "./drive_reader.ts";
import { SyncAborted } from "./errors.ts";

const FOLDER_MIME = "application/vnd.google-apps.folder";

type Route = (url: URL) => Response | undefined;

/// A fake Drive API: each request goes to the first route that answers.
function fakeDrive(...routes: Route[]) {
  const requests: URL[] = [];
  const fetch = async (url: string, init?: RequestInit) => {
    const parsed = new URL(url);
    requests.push(parsed);
    assert.equal(
      new Headers(init?.headers).get("authorization"),
      "Bearer test-token",
    );
    for (const route of routes) {
      const response = route(parsed);
      if (response) return response;
    }
    return new Response("not found", { status: 404 });
  };
  const reader = createDriveReader({
    getAccessToken: async () => "test-token",
    fetch,
  });
  return { reader, requests };
}

const rootOk: Route = (url) =>
  url.pathname.endsWith("/files/root1")
    ? Response.json({ id: "root1", mimeType: FOLDER_MIME, trashed: false })
    : undefined;

const oneFolder: Route = (url) =>
  url.searchParams.get("q")?.startsWith("'root1' in parents")
    ? Response.json({ files: [{ id: "f1", name: "Brew Day" }] })
    : undefined;

function imagePages(pages: number): Route {
  return (url) => {
    if (!url.searchParams.get("q")?.startsWith("'f1' in parents")) return;
    const page = Number(url.searchParams.get("pageToken") ?? "0");
    return Response.json({
      files: [{ id: `img${page}`, name: `${page}.jpg` }],
      nextPageToken: page + 1 < pages ? String(page + 1) : undefined,
    });
  };
}

describe("DriveReader.readListing", () => {
  it("follows nextPageToken to the last page", async () => {
    const { reader } = fakeDrive(rootOk, oneFolder, imagePages(3));
    const result = await reader.readListing("root1");
    assert.deepEqual(
      result.folders[0].images.map((i) => i.id),
      ["img0", "img1", "img2"],
    );
  });

  it("asks for the camera's time and passes it on as cameraTime", async () => {
    const withMetadata: Route = (url) => {
      if (!url.searchParams.get("q")?.startsWith("'f1' in parents")) return;
      assert.match(
        url.searchParams.get("fields")!,
        /imageMediaMetadata\(time\)/,
      );
      return Response.json({
        files: [
          {
            id: "a",
            name: "a.jpg",
            imageMediaMetadata: { time: "2012:03:17 14:05:09" },
          },
          { id: "b", name: "b.jpg", imageMediaMetadata: {} },
          { id: "c", name: "c.jpg" },
        ],
      });
    };
    const { reader } = fakeDrive(rootOk, oneFolder, withMetadata);
    const [a, b, c] = (await reader.readListing("root1")).folders[0].images;
    assert.equal(a.cameraTime, "2012:03:17 14:05:09");
    assert.equal("imageMediaMetadata" in a, false);
    assert.equal(b.cameraTime, undefined);
    assert.equal(c.cameraTime, undefined);
  });

  it("asks only for untrashed files", async () => {
    const { reader, requests } = fakeDrive(rootOk, oneFolder, imagePages(1));
    await reader.readListing("root1");
    const queries = requests
      .map((r) => r.searchParams.get("q"))
      .filter(Boolean);
    assert.equal(queries.length, 2);
    for (const q of queries) assert.match(q!, /trashed=false/);
  });

  it("aborts when a later page fails", async () => {
    const failSecondPage: Route = (url) =>
      url.searchParams.get("pageToken") === "1"
        ? new Response("boom", { status: 500 })
        : undefined;
    const { reader } = fakeDrive(
      rootOk,
      oneFolder,
      failSecondPage,
      imagePages(3),
    );
    await assert.rejects(
      reader.readListing("root1"),
      (e: unknown) => e instanceof SyncAborted && e.reason === "listing-failed",
    );
  });

  it("aborts when the root cannot be read", async () => {
    const { reader } = fakeDrive(oneFolder);
    await assert.rejects(
      reader.readListing("root1"),
      (e: unknown) =>
        e instanceof SyncAborted && e.reason === "root-unreadable",
    );
  });

  it("refuses a root ID that is not a Drive ID", async () => {
    const { reader, requests } = fakeDrive(rootOk);
    await assert.rejects(reader.readListing("x' or '1'='1"));
    assert.equal(requests.length, 0);
  });
});

describe("DriveReader.getFileStatus", () => {
  it("reports 404 as gone, other errors as unknown", async () => {
    const { reader } = fakeDrive((url) =>
      url.pathname.endsWith("/broken")
        ? new Response("", { status: 500 })
        : url.pathname.endsWith("/here")
          ? Response.json({ trashed: true, parents: ["f1"] })
          : undefined,
    );
    assert.deepEqual(await reader.getFileStatus("missing"), { kind: "gone" });
    assert.deepEqual(await reader.getFileStatus("broken"), { kind: "unknown" });
    assert.deepEqual(await reader.getFileStatus("here"), {
      kind: "present",
      trashed: true,
      parents: ["f1"],
    });
  });
});

describe("renderingUrl", () => {
  it("asks for a 2400px rendering", () => {
    assert.equal(
      renderingUrl("https://lh3.googleusercontent.com/abc=s220"),
      "https://lh3.googleusercontent.com/abc=s2400",
    );
    assert.equal(
      renderingUrl("https://lh3.googleusercontent.com/abc=s220-c"),
      "https://lh3.googleusercontent.com/abc=s2400",
    );
    assert.equal(
      renderingUrl("https://lh3.googleusercontent.com/abc"),
      "https://lh3.googleusercontent.com/abc=s2400",
    );
  });

  it("sends the token to Google hosts only", async () => {
    const { reader, requests } = fakeDrive();
    await assert.rejects(reader.fetchRendering("https://evil.example/x=s220"));
    assert.equal(requests.length, 0);
  });
});
