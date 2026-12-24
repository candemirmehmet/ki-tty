// Dot 3 ("worked"): two written sums on one step, no React, so the test loads it in node.
import type { Op } from "./logic.ts";

export interface WorkedSum {
  readonly a: number;
  readonly b: number;
  readonly op: Op;
}

/** Index 0: KI-tty shows the first bundle-and-carry. Index 1: she shows the first borrow-and-open. */
export const WORKED: readonly [WorkedSum, WorkedSum] = [
  { a: 123, b: 89, op: "+" },
  { a: 1234, b: 534, op: "−" },
];

/**
 * Which sum dot 3 opens on entry, from the step entered before it: back from the claim opens the subtraction she
 * has just finished, from its start; every other entry opens the addition from its start.
 */
export const workedEntry = (prev: string): 0 | 1 => (prev === "decide" ? 1 : 0);
