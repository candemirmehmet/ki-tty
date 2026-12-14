// The rules of Papa's number machine: pure maths, no React and no kit, so text.ts can use the type and the
// voice script can still load the text in Node.

/** One rule card: plus n, minus n, mal k, mal k plus b, or "mal sich selbst". */
export type Rule =
  | { readonly kind: "plus"; readonly n: number }
  | { readonly kind: "minus"; readonly n: number }
  | { readonly kind: "mal"; readonly k: number }
  | { readonly kind: "malplus"; readonly k: number; readonly b: number }
  | { readonly kind: "square" };

/** One line of the in/out table. */
export interface Row {
  readonly x: number;
  readonly y: number;
}

export const plus = (n: number): Rule => ({ kind: "plus", n });
export const minus = (n: number): Rule => ({ kind: "minus", n });
export const mal = (k: number): Rule => ({ kind: "mal", k });
export const malplus = (k: number, b: number): Rule => ({ kind: "malplus", k, b });
export const SQUARE: Rule = { kind: "square" };

/** What the card makes of x. */
export function apply(r: Rule, x: number): number {
  switch (r.kind) {
    case "plus":
      return x + r.n;
    case "minus":
      return x - r.n;
    case "mal":
      return x * r.k;
    case "malplus":
      return x * r.k + r.b;
    case "square":
      return x * x;
  }
}

/** A stable id for a card: piece ids and React keys. */
export function ruleKey(r: Rule): string {
  switch (r.kind) {
    case "plus":
      return `plus-${r.n}`;
    case "minus":
      return `minus-${r.n}`;
    case "mal":
      return `mal-${r.k}`;
    case "malplus":
      return `mp-${r.k}-${r.b}`;
    case "square":
      return "sq";
  }
}

export const sameRule = (a: Rule | null, b: Rule | null): boolean => a !== null && b !== null && ruleKey(a) === ruleKey(b);

export const fitsRow = (r: Rule, row: Row): boolean => apply(r, row.x) === row.y;

/** The first row the card misses, or null when it fits every row. */
export function firstMiss(r: Rule, rows: readonly Row[]): Row | null {
  return rows.find((row) => !fitsRow(r, row)) ?? null;
}

export const fitsAll = (r: Rule, rows: readonly Row[]): boolean => firstMiss(r, rows) === null;

/** The last number written on the card (Turkish "de" or "da" follows it); null for "mal sich selbst". */
export function lastNumber(r: Rule): number | null {
  switch (r.kind) {
    case "plus":
    case "minus":
      return r.n;
    case "mal":
      return r.k;
    case "malplus":
      return r.b;
    case "square":
      return null;
  }
}

/** Fixed display order of a tray: plus, minus, mal, mal plus, each ascending. */
export function trayOrder(a: Rule, b: Rule): number {
  const rank = (r: Rule) => ({ plus: 0, minus: 1, mal: 2, malplus: 3, square: 4 })[r.kind];
  const first = (r: Rule) => (r.kind === "plus" || r.kind === "minus" ? r.n : r.kind === "mal" || r.kind === "malplus" ? r.k : 0);
  const second = (r: Rule) => (r.kind === "malplus" ? r.b : 0);
  return rank(a) - rank(b) || first(a) - first(b) || second(a) - second(b);
}

/** The table with one more row; a number already in it is not written twice. */
export function addRow(rows: readonly Row[], row: Row): readonly Row[] {
  return rows.some((r) => r.x === row.x) ? rows : [...rows, row];
}
