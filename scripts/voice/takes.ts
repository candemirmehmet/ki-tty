// The take record of voice-cues.json (P3), apart from extract-cues.ts so a test can load it without running it.
export const STALE = "stale:";

/**
 * What a cue's take is now. A recording first seen counts as made for its text (the files made before this field
 * existed). A text edit leaves the same file behind: that take turns stale until a new take changes the signature.
 */
export function takeOf(sig: string | null, text: string, oldText: string | undefined, oldTake: string | undefined): string | undefined {
  if (!sig) return undefined;
  if (oldTake === undefined || oldText === undefined) return sig;
  const was = oldTake.startsWith(STALE) ? oldTake.slice(STALE.length) : oldTake;
  if (sig !== was) return sig;
  if (text !== oldText) return `${STALE}${sig}`;
  return oldTake;
}
