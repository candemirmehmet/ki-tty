// The routes model: a route is a list of cards, 1 = hop, 2 = jump.
import { at } from "../../kit/at.ts";

export type Card = 1 | 2;
export type Route = readonly Card[];
/** "fib": any hops and jumps. "opa": Opa's rule, a hop between two jumps. */
export type Rule = "fib" | "opa";

/** FIB[n] = routes for n steps (FIB[0] = 1, the empty route). */
export const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233] as const;
/** OPA[n] = routes under Opa's rule; OPA[n] = OPA[n-1] + OPA[n-3]. */
export const OPA = [1, 1, 2, 3, 4, 6, 9] as const;

/** FIB[n] and OPA[n], checked: a stair count outside the tables is a bug. */
export const fib = (n: number): number => at(FIB, n, "FIB");
export const opa = (n: number): number => at(OPA, n, "OPA");

export const ways = (n: number, rule: Rule): number => (rule === "opa" ? opa(n) : fib(n));

export const keyOf = (r: Route): string => r.join("");
export const sum = (r: Route): number => r.reduce<number>((a, c) => a + c, 0);
export const last = (r: Route): Card | undefined => r[r.length - 1];

/** Every route of n steps, in canonical order (hop before jump, card by card). */
export function routes(n: number, rule: Rule = "fib"): Route[] {
  if (n === 0) return [[]];
  const out: Route[] = [];
  for (const c of [1, 2] as const) {
    if (c > n) continue;
    for (const rest of routes(n - c, rule)) {
      if (rule === "opa" && c === 2 && rest[0] === 2) continue;
      out.push([c, ...rest]);
    }
  }
  return out;
}

/** Whether a route starts with these cards. */
export const startsWith = (r: Route, prefix: Route): boolean => prefix.every((c, i) => r[i] === c);

/**
 * The card the show-me hand should ring next: the next card of a route still missing that starts with
 * the row, or "undo" when no missing route starts with it (any finish would be refused).
 */
export function nextCardFor(missing: readonly Route[], row: Route, prefer?: Card): Card | "undo" {
  const live = missing.filter((r) => startsWith(r, row) && r.length > row.length);
  const aim = (prefer === undefined ? undefined : live.find((r) => r[row.length] === prefer)) ?? live[0];
  return aim?.[row.length] ?? "undo";
}

/** Whether a route keeps the rule (Opa: never two jumps in a row). */
export const keeps = (r: Route, rule: Rule): boolean => rule === "fib" || !r.some((c, i) => c === 2 && r[i + 1] === 2);
