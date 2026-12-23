/// Why a sync stopped before writing anything. These codes are the only detail
/// the cron route returns about an abort: its response is printed in a public
/// workflow log, so it must never carry a Drive ID or an error message that
/// might contain one.
export type AbortReason =
  | "root-unreadable"
  | "listing-failed"
  | "no-event-folders"
  | "gallery-unreadable"
  | "config-missing";

export class SyncAborted extends Error {
  readonly reason: AbortReason;

  constructor(reason: AbortReason, options?: { cause?: unknown }) {
    super(`Photo sync aborted: ${reason}`, options);
    this.name = "SyncAborted";
    this.reason = reason;
  }
}
