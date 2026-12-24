// What the Worker says in each street. The money street (X01) has its own line wherever a line names a piece, the
// Rappenhaus or the Frankenhaus; money places 2 and 3 are the block street's Zehnerhaus and Hunderterhaus, so the
// block lines for places 1 and 2 are reused there.
import { pick } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import type { Phase } from "./logic.ts";
import { T } from "./text.ts";

export type StreetKind = "blocks" | "money";
type Kind = Phase["k"];

export interface Lines {
  readonly startPlus: Bi;
  readonly startMinus: Bi;
  readonly carried: Bi;
  bring(p: number): Bi;
  over(p: number): Bi;
  carryGo(p: number): Bi;
  carryTo(p: number): Bi;
  digitAsk(p: number): Bi;
  digitGentle(p: number): Bi;
  need(p: number): Bi;
  /** Keyed house * 10 + lender. */
  empty(key: number): Bi;
  borrowGo(from: number): Bi;
  openGo(at: number): Bi;
  opened(at: number): Bi;
  payGo(p: number): Bi;
  leadZero(p: number): Bi;
  readonly hint: Readonly<Record<Exclude<Kind, "done">, Bi>>;
  readonly help: Readonly<Record<Exclude<Kind, "done">, Bi>>;
  readonly bundleBtn: Bi;
  readonly openBtn: Bi;
  houseLabel(p: number, n: number): Bi;
  cartLabel(p: number, n: number): Bi;
  bagLabel(p: number, n: number): Bi;
  passLabel(p: number): Bi;
  payLabel(p: number, n: number): Bi;
}

const BLOCKS: Lines = {
  startPlus: T.startPlus,
  startMinus: T.startMinus,
  carried: T.carried,
  bring: (p) => pick(T.bring, p),
  over: (p) => pick(T.over, p),
  carryGo: (p) => pick(T.carryGo, p),
  carryTo: (p) => pick(T.carryTo, p),
  digitAsk: (p) => pick(T.digitAsk, p),
  digitGentle: (p) => pick(T.digitGentle, p),
  need: (p) => pick(T.need, p),
  empty: (key) => pick(T.empty, key),
  borrowGo: (from) => pick(T.borrowGo, from),
  openGo: (at) => pick(T.openGo, at),
  opened: (at) => pick(T.opened, at),
  payGo: (p) => pick(T.payGo, p),
  leadZero: (p) => pick(T.leadZero, p),
  hint: T.hint,
  help: T.help,
  bundleBtn: T.bundleBtn,
  openBtn: T.openBtn,
  houseLabel: T.houseLabel,
  cartLabel: T.cartLabel,
  bagLabel: T.bagLabel,
  passLabel: T.bundleLabel,
  payLabel: T.payLabel,
};

const W = T.money.work;
const L = T.money.label;
/** The money line of a place, else the block line one place to the right (same house name). */
const own = (table: Readonly<Record<number, Bi>>, block: (p: number) => Bi) => (p: number): Bi => table[p] ?? block(p - 1);
const fixed = (table: Readonly<Record<number, Bi>>, fallback: Bi) => (p: number): Bi => table[p] ?? fallback;

const MONEY: Lines = {
  startPlus: W.startPlus,
  startMinus: W.startMinus,
  carried: W.carried,
  bring: own(W.bring, BLOCKS.bring),
  over: fixed(W.over, W.over[2]),
  carryGo: fixed(W.carryGo, W.carryGo[2]),
  carryTo: fixed(W.carryTo, W.carryTo[2]),
  digitAsk: own(W.digitAsk, BLOCKS.digitAsk),
  digitGentle: own(W.digitGentle, BLOCKS.digitGentle),
  need: own(W.need, BLOCKS.need),
  // Key 13: the Zehnerhaus is empty and asks the Hunderterhaus, the block street's key 2.
  empty: (key) => (key === 13 ? BLOCKS.empty(2) : (W.empty as Readonly<Record<number, Bi>>)[key] ?? W.empty[3]),
  borrowGo: fixed(W.borrowGo, W.borrowGo[3]),
  openGo: fixed(W.openGo, W.openGo[2]),
  opened: fixed(W.opened, W.opened[2]),
  payGo: own(W.payGo, BLOCKS.payGo),
  // The Franken digit is always written, so only an empty Zehnerhaus or Hunderterhaus in front is left out.
  leadZero: (p) => BLOCKS.leadZero(p - 1),
  hint: { ...T.hint, bundle: W.hintSwap, carry: W.hintCarry, borrow: W.hintBorrow, open: W.hintOpen },
  help: { ...T.help, bundle: W.helpSwap, carry: W.helpCarry, borrow: W.helpBorrow, open: W.helpOpen },
  bundleBtn: W.btnSwap,
  openBtn: W.btnOpen,
  houseLabel: L.house,
  cartLabel: L.cart,
  bagLabel: L.bag,
  passLabel: L.pass,
  payLabel: L.pay,
};

export const linesFor = (street: StreetKind): Lines => (street === "money" ? MONEY : BLOCKS);
