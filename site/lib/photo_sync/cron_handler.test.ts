import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createCronHandler } from "./cron_handler.ts";
import { SyncAborted } from "./errors.ts";
import type { SyncReport } from "./runner.ts";

const URL_BASE = "https://example.test/api/cron/photo-sync";

function handler(
  secret: string | undefined,
  run: (o: { dryRun: boolean }) => Promise<SyncReport> = async ({ dryRun }) =>
    ({ dryRun, imported: 0 }) as SyncReport,
) {
  const calls: { dryRun: boolean }[] = [];
  const GET = createCronHandler({
    getSecret: () => secret,
    run: async (options) => {
      calls.push(options);
      return run(options);
    },
  });
  return { GET, calls };
}

function request(auth?: string, query = "") {
  return new Request(URL_BASE + query, {
    headers: auth ? { Authorization: auth } : {},
  });
}

describe("cron handler", () => {
  it("answers 500 and runs nothing when CRON_SECRET is unset", async () => {
    const { GET, calls } = handler(undefined);
    const response = await GET(request("Bearer anything"));
    assert.equal(response.status, 500);
    assert.equal(calls.length, 0);
  });

  it("answers 401 to a missing or wrong secret", async () => {
    const { GET, calls } = handler("s3cret");
    for (const auth of [undefined, "Bearer wrong", "s3cret", "Bearer s3cre"]) {
      const response = await GET(request(auth));
      assert.equal(response.status, 401, String(auth));
    }
    assert.equal(calls.length, 0);
  });

  it("runs the sync for the right secret, never cached", async () => {
    const { GET, calls } = handler("s3cret");
    const response = await GET(request("Bearer s3cret"));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(calls, [{ dryRun: false }]);
    assert.equal((await response.json()).ok, true);
  });

  it("passes ?dryRun=1 through", async () => {
    const { GET, calls } = handler("s3cret");
    await GET(request("Bearer s3cret", "?dryRun=1"));
    assert.deepEqual(calls, [{ dryRun: true }]);
  });

  it("answers 500 with only the abort code when the sync aborts", async () => {
    const { GET } = handler("s3cret", async () => {
      throw new SyncAborted("listing-failed", {
        cause: new Error("file 1AbCdEf secret-ish detail"),
      });
    });
    const response = await GET(request("Bearer s3cret"));
    assert.equal(response.status, 500);
    const text = await response.text();
    assert.deepEqual(JSON.parse(text), {
      ok: false,
      dryRun: false,
      aborted: "listing-failed",
    });
    assert.ok(!text.includes("1AbCdEf"));
  });

  it("hides the message of an unexpected error", async () => {
    const { GET } = handler("s3cret", async () => {
      throw new Error("token abc123 leaked");
    });
    const response = await GET(request("Bearer s3cret"));
    assert.equal(response.status, 500);
    assert.ok(!(await response.text()).includes("abc123"));
  });
});
