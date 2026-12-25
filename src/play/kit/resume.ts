// U01: the one value the app keeps about where she was, "<story id>:<step index>" under RESUME_KEY. No answers,
// numbers, times or counts. The shell says which story is open; useSteps reads the start and notes each step.
import { readStored, writeStored } from "../../ui/storage.ts";
import { markSeen } from "./seen.ts";

export const RESUME_KEY = "ki-tty.resume";
/** Steps a stored value may name: the longest story (coins, on the text-allow steps list) has 12, more than MAX_STEPS. */
export const RESUME_STEPS = 12;

export interface ResumeAt {
  readonly story: string;
  readonly step: number;
}

export function encodeResume(at: ResumeAt): string {
  return `${at.story}:${at.step}`;
}

/** Every value readStored may accept: each story id with 0 to RESUME_STEPS - 1. Anything else reads as nothing. */
export function resumeValues(storyIds: readonly string[]): readonly string[] {
  return storyIds.flatMap((story) => Array.from({ length: RESUME_STEPS }, (_, step) => encodeResume({ story, step })));
}

export function decodeResume(raw: string | undefined): ResumeAt | null {
  const m = raw === undefined ? null : /^(.+):(0|[1-9]\d*)$/.exec(raw);
  if (!m) return null;
  const step = Number(m[2]);
  return step < RESUME_STEPS ? { story: m[1] as string, step } : null;
}

/** A stored index the story does not have opens step 1 (index 0). */
export function startIndex(want: number, count: number): number {
  return Number.isInteger(want) && want >= 0 && want < count ? want : 0;
}

export function readResume(storyIds: readonly string[]): ResumeAt | null {
  return decodeResume(readStored(RESUME_KEY, resumeValues(storyIds)));
}

let open: string | null = null;
let start = 0;

/**
 * The shell says which story is open (null for Home and doors) and where it starts. useSteps reads both; nothing
 * else does. Every way into a story passes here (tile, resume tile, deep link, back button), so it marks it seen.
 */
export function setOpenStory(id: string | null, at = 0): void {
  open = id;
  start = id === null ? 0 : at;
  if (id !== null) markSeen(id);
}

/** Read only, so StrictMode's second initializer call reads the same value. */
export function openStart(): number {
  return start;
}

export function noteStep(index: number): void {
  if (open !== null) writeStored(RESUME_KEY, encodeResume({ story: open, step: index }));
}

export function forgetResume(): void {
  writeStored(RESUME_KEY, "");
}
