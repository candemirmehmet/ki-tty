// Which stories she has opened: one flag per story, value "1" only. No counts, dates or order.
import { readStored, writeStored } from "../../ui/storage.ts";

export const SEEN_PREFIX = "ki-tty.seen.";

// Also holds what a refused write could not keep, so the paw stays for this visit.
const seen = new Set<string>();

export function seenKey(id: string): string {
  return SEEN_PREFIX + id;
}

export function markSeen(id: string): void {
  seen.add(id);
  writeStored(seenKey(id), "1");
}

/** Anything stored but "1" (a tampered "yes", "2", "") reads as unseen. */
export function wasSeen(id: string): boolean {
  return seen.has(id) || readStored(seenKey(id), ["1"]) === "1";
}
