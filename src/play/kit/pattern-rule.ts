import { at } from "./at.ts";

// The rule of a pattern on a strip, pure: no React, so a story's draws (and its unit test in Node) can use it.
export type PatternRule =
  | { readonly kind: "repeat"; readonly core: readonly string[] }
  | { readonly kind: "add"; readonly start: number; readonly jump: number };

/** The item at place n (1-based). Repeat wraps both ways, so place 0 is the core's last item. */
export function ruleAt<T extends string>(rule: { readonly kind: "repeat"; readonly core: readonly T[] }, n: number): T;
export function ruleAt(rule: { readonly kind: "add"; readonly start: number; readonly jump: number }, n: number): number;
export function ruleAt(rule: PatternRule, n: number): string | number;
export function ruleAt(rule: PatternRule, n: number): string | number {
  if (rule.kind === "add") return rule.start + (n - 1) * rule.jump;
  const L = rule.core.length;
  return at(rule.core, (((n - 1) % L) + L) % L, "pattern core");
}
