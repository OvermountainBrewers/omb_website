import { createCronHandler } from "@/lib/photo_sync/cron_handler";

/// Copies new photos from the shared Google Drive folder into the gallery.
/// Called by Vercel's daily cron (site/vercel.json) and the hourly GitHub
/// workflow (.github/workflows/photo-sync.yml). `?dryRun=1` returns the plan
/// without writing. See "Photo sync" in the README.

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export const GET = createCronHandler({
  getSecret: () => process.env.CRON_SECRET,
  run: async ({ dryRun }) => {
    // Loaded only after the caller is authorized.
    const { runProductionSync } = await import("@/lib/photo_sync/production");
    return runProductionSync({ dryRun });
  },
});
