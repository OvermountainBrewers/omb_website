import { test } from "node:test";
import assert from "node:assert/strict";
import { fileSummary, siteName } from "./resources.ts";

test("names a link's site without www or the path", () => {
  assert.equal(
    siteName("https://www.americancraftbeer.com/some/page?x=1"),
    "americancraftbeer.com",
  );
  assert.equal(siteName("http://foodnetwork.com"), "foodnetwork.com");
  assert.equal(siteName("not a url"), "not a url");
});

test("describes a file by type and size", () => {
  assert.equal(fileSummary("pdf", 240_400), "PDF · 240 KB");
  assert.equal(fileSummary("pdf", 1_534_000), "PDF · 1.5 MB");
  assert.equal(fileSummary("docx", 12_600_000), "DOCX · 13 MB");
  assert.equal(fileSummary("txt", 512), "TXT · 512 bytes");
  assert.equal(fileSummary("pdf"), "PDF");
  assert.equal(fileSummary(undefined, undefined), "");
});
