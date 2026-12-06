// What one practice entry did in one band over all test draws (task 0011), tallied during the
// test-draw pass (test-draws.ts) so the review sheet shows it without drawing a second time.
import type { PracticeItem } from "../../src/practice/index.ts";
import type { Task } from "../../src/schemas/story.ts";

/** One value over the draws: numbers by smallest and largest, yes/no by count, words and lists as seen. */
export interface Tally {
  min?: number;
  max?: number;
  yes: number;
  no: number;
  readonly words: Set<string>;
}

export interface DrawRanges {
  draws: number;
  /** Drawn parameters, then derived values, in the order of the first draw. */
  readonly values: Map<string, Tally>;
  /** Card texts by role: the right cards, each expected slip, and every other card. */
  readonly right: Tally;
  readonly slips: Tally[];
  readonly other: Tally;
  /** Draws with a claim, and those where it holds. */
  claims: number;
  claimHolds: number;
  /** How often each why reason was the right one, by option id. */
  readonly why: Map<string, number>;
}

export function newRanges(): DrawRanges {
  return { draws: 0, values: new Map(), right: newTally(), slips: [], other: newTally(), claims: 0, claimHolds: 0, why: new Map() };
}

function newTally(): Tally {
  return { yes: 0, no: 0, words: new Set() };
}

function add(tally: Tally, value: number | string | boolean | readonly number[]): void {
  if (typeof value === "boolean") value ? tally.yes++ : tally.no++;
  else if (typeof value === "number") {
    tally.min = Math.min(tally.min ?? value, value);
    tally.max = Math.max(tally.max ?? value, value);
  } else tally.words.add(typeof value === "string" ? value : `[${value.join(", ")}]`);
}

/** Adds one item; `task` is the item's task with its lines filled (renderItem). */
export function addDraw(ranges: DrawRanges, item: PracticeItem, task: Task): void {
  ranges.draws++;
  // The whole draw, not item.values, which holds only the names the item's lines show (task 0022).
  for (const [name, value] of Object.entries({ ...item.params, ...item.derived })) {
    const tally = ranges.values.get(name) ?? newTally();
    ranges.values.set(name, tally);
    add(tally, value);
  }
  for (const step of task.steps) {
    if (step.kind === "why") {
      for (const option of step.options) ranges.why.set(option.id, (ranges.why.get(option.id) ?? 0) + (option.correct ? 1 : 0));
      continue;
    }
    if (step.kind === "scene" || step.options === undefined) continue;
    const right = step.check.type === "CHOICE" ? [step.check.correct] : step.check.type === "MULTI" ? step.check.correct : [];
    const slips = (step.expectedSlips ?? []).map((slip) => [slip.answer].flat().map(String));
    for (const option of step.options ?? []) {
      // A card shows the same text in both languages unless a placeholder form differs; German counts.
      const value = /^\d+$/.test(option.text.de) ? Number(option.text.de) : option.text.de;
      let placed = false;
      if (right.includes(option.id)) {
        add(ranges.right, value);
        placed = true;
      }
      slips.forEach((ids, i) => {
        if (!ids.includes(option.id)) return;
        // Tallied under the entry's slip: a MULTI slip that picks no card is left out of the item.
        add((ranges.slips[item.slipSources[i] ?? i] ??= newTally()), value);
        placed = true;
      });
      if (!placed) add(ranges.other, value);
    }
    if (step.kittyWrong !== undefined) {
      ranges.claims++;
      if (!step.kittyWrong) ranges.claimHolds++;
    }
  }
}
