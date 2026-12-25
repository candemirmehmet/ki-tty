// The practice draws and the maths of the steep round (crates of 100, bundles of 10, single fish), without React,
// so the tests load it in node.
import type { PracticeSpec } from "../../kit/practice.ts";

export type Col = "h" | "t" | "o";
/** Part a: big minus small (fish are left). Part b: the other order (the plate runs empty). */
export type Part = "a" | "b";

/** Piece ids on the plate per column, and how many crates, bundles and fish KI-tty still wants. */
export interface Pv {
  readonly h: readonly string[];
  readonly t: readonly string[];
  readonly o: readonly string[];
  readonly nh: number;
  readonly nt: number;
  readonly no: number;
}

// Normal: two or more each, so German never needs "1 Fische". Steep: big minus small where the ones
// run short, so a bundle has to be opened (123 - 14); the round then swaps them.
export const PRACTICE: PracticeSpec<"have" | "want"> = {
  normal: { have: [2, 9], want: [2, 9] },
  steep: { have: [101, 199], want: [11, 99] },
  where: (n, band) => band === "normal" || n.have % 10 < n.want % 10,
};

export const VALUE: Readonly<Record<Col, number>> = { h: 100, t: 10, o: 1 };

const ids = (p: string, n: number) => Array.from({ length: n }, (_, i) => `${p}${i}`);
const digits = (n: number) => ({ nh: Math.floor(n / 100), nt: Math.floor(n / 10) % 10, no: n % 10 });

/** `have` on the plate as crates, bundles and fish, and `want` as the need; `tag` keeps the piece ids apart. */
export function split(have: number, want: number, tag: string): Pv {
  return {
    h: ids(`${tag}h`, Math.floor(have / 100)),
    t: ids(`${tag}t`, Math.floor(have / 10) % 10),
    o: ids(`${tag}o`, have % 10),
    ...digits(want),
  };
}

export const needTotal = (p: Pv): number => p.nh * 100 + p.nt * 10 + p.no;
export const plateTotal = (p: Pv): number => p.h.length * 100 + p.t.length * 10 + p.o.length;

// Part a: an opener shows only when it is the next thing to do, the column she needs is empty.
export const needTen = (p: Pv): boolean => p.no > 0 && p.o.length === 0 && p.t.length > 0;
export const needHundred = (p: Pv): boolean => p.h.length > 0 && p.t.length === 0 && (p.nt > 0 || (p.no > 0 && p.o.length === 0));

/** Which box or bundle to open next in part a; part b never opens anything (every piece can be eaten). */
export function opening(p: Pv, part: Part): "h" | "t" | null {
  if (part === "b") return null;
  return needHundred(p) ? "h" : needTen(p) ? "t" : null;
}

/** Part a eats column by column; part b eats any piece while the total she still wants is at least its value. */
export function canEat(p: Pv, c: Col, part: Part): boolean {
  if (p[c].length === 0) return false;
  if (part === "b") return needTotal(p) >= VALUE[c];
  return (c === "h" ? p.nh : c === "t" ? p.nt : p.no) > 0;
}

/** Eat piece `id` of column `c`. Part a counts down that column; part b counts down the total and splits it again. */
export function eat(p: Pv, c: Col, id: string, part: Part): Pv {
  const rest = { ...p, [c]: p[c].filter((x) => x !== id) };
  if (part === "b") return { ...rest, ...digits(needTotal(p) - VALUE[c]) };
  return {
    ...rest,
    nh: c === "h" ? p.nh - 1 : p.nh,
    nt: c === "t" ? p.nt - 1 : p.nt,
    no: c === "o" ? p.no - 1 : p.no,
  };
}

/** Open one crate into 10 bundles or one bundle into 10 fish; `n` keeps the new ids apart. */
export function open(p: Pv, c: "h" | "t", n: number): Pv {
  return c === "t" ? { ...p, t: p.t.slice(0, -1), o: [...p.o, ...ids(`x${n}o`, 10)] } : { ...p, h: p.h.slice(0, -1), t: [...p.t, ...ids(`x${n}t`, 10)] };
}

/** Part a is over when KI-tty wants nothing more; part b when the plate is empty. */
export function over(p: Pv, part: Part): boolean {
  return part === "a" ? needTotal(p) === 0 : plateTotal(p) === 0;
}
