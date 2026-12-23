/// The HTTP side of the photo sync: checks the caller, runs the sync, and
/// answers with counts.
///
/// Vercel's cron and the GitHub workflow both call it with
/// `Authorization: Bearer $CRON_SECRET`. The GitHub workflow prints the
/// response in a public log, so the body holds counts, event names and fixed
/// abort codes only.

import { createHash, timingSafeEqual } from "node:crypto";
import { SyncAborted } from "./errors.ts";
import type { SyncReport } from "./runner.ts";

interface CronHandlerOptions {
  getSecret: () => string | undefined;
  run: (options: { dryRun: boolean }) => Promise<SyncReport>;
}

const NO_STORE = { "Cache-Control": "no-store" };

function json(body: unknown, status: number): Response {
  return Response.json(body, { status, headers: NO_STORE });
}

/// Compares hashes, so the comparison takes the same time whatever the
/// lengths or contents of the two values.
function secretsMatch(given: string, expected: string): boolean {
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function createCronHandler(options: CronHandlerOptions) {
  return async function GET(request: Request): Promise<Response> {
    const secret = options.getSecret();
    if (!secret) {
      console.error("Photo sync: CRON_SECRET is not set");
      return json({ ok: false, error: "not-configured" }, 500);
    }

    const header = request.headers.get("authorization") ?? "";
    const given = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!secretsMatch(given, secret)) {
      return json({ ok: false, error: "unauthorized" }, 401);
    }

    const dryRun = new URL(request.url).searchParams.get("dryRun") === "1";
    try {
      const report = await options.run({ dryRun });
      return json({ ok: true, ...report }, 200);
    } catch (error) {
      console.error("Photo sync failed:", error);
      const reason = error instanceof SyncAborted ? error.reason : "error";
      return json({ ok: false, dryRun, aborted: reason }, 500);
    }
  };
}
