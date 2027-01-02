// Pure parts of the units story: the thing pool, the practice draws and their options. No React and no text
// values: the node tests and voice:cues load it. A unit is a rank in kit/units.ts; a thing keeps one amount and
// each language shows it in its own unit (partnerOf: 1 dm is 10 cm in Turkish), so a switch keeps the round.
import { at } from "../../kit/at.ts";
import { pictureOrder, poolOptions } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";
import type { ThingId } from "../../kit/things.tsx";
import type { Lang } from "../../kit/types.ts";
import { convert, partnerOf, unitAt, unitRank, unitsOf } from "../../kit/units.ts";
import type { UnitId, UnitKind } from "../../kit/units.ts";

export type ItemId =
  | "pencil" | "eraser" | "book" | "door" | "bed" | "classroom" | "pool" | "schoolway" | "village"
  | "ant" | "rice" | "hand" | "banana" | "trip"
  | "apple" | "chocolate" | "clip" | "flour" | "cat" | "watermelon" | "schoolbag" | "car" | "elephant"
  | "bathtub" | "bucket" | "milk" | "glass" | "bottle" | "spoon"
  | "sneeze" | "teeth" | "movie" | "sleep"
  | "coinSmall" | "coinBig" | "note";

export interface Amount {
  readonly n: number;
  readonly unit: UnitId;
}

export interface Item {
  readonly id: ItemId;
  readonly kind: UnitKind;
  readonly band: Band;
  readonly amount: Amount;
  /** Turkish money: its own coin or note (kuruş and lira), never a converted Franken amount. */
  readonly tr?: Amount;
  /** The picture: a kit thing, or a money piece by its key per language. */
  readonly pic: ThingId | { readonly de: string; readonly tr: string };
  /** The Turkish picture where the local thing differs: the çay bardağı (D4, kit smallGlass). */
  readonly trPic?: ThingId;
}

const I = (id: ItemId, kind: UnitKind, band: Band, n: number, unit: UnitId, pic: Item["pic"], tr?: Amount): Item => ({ id, kind, band, amount: { n, unit }, pic, ...(tr ? { tr } : {}) });

// Everyday estimates (plan section 4, owner or teacher check). Normal things use only units of both languages'
// normal band; mm, dm, t, dl, ml and s things are steep (D3: no mm or mL on the Turkish main path).
export const ITEMS: readonly Item[] = [
  I("pencil", "length", "normal", 18, "cm", "pencil"),
  I("eraser", "length", "normal", 4, "cm", "eraser"),
  I("book", "length", "normal", 25, "cm", "book"),
  I("door", "length", "normal", 2, "m", "door"),
  I("bed", "length", "normal", 2, "m", "bed"),
  I("classroom", "length", "normal", 9, "m", "classroom"),
  I("pool", "length", "normal", 25, "m", "pool"),
  I("schoolway", "length", "normal", 1, "km", "way"),
  I("village", "length", "normal", 5, "km", "way"),
  I("ant", "length", "steep", 5, "mm", "ant"),
  I("rice", "length", "steep", 6, "mm", "rice"),
  I("hand", "length", "steep", 1, "dm", "hand"),
  I("banana", "length", "steep", 2, "dm", "banana"),
  I("trip", "length", "steep", 100, "km", "train"),
  I("apple", "mass", "normal", 200, "g", "apple"),
  I("chocolate", "mass", "normal", 100, "g", "chocolate"),
  I("clip", "mass", "normal", 1, "g", "clip"),
  I("flour", "mass", "normal", 1, "kg", "flour"),
  I("cat", "mass", "normal", 4, "kg", "cat"),
  I("watermelon", "mass", "normal", 5, "kg", "watermelon"),
  I("schoolbag", "mass", "normal", 3, "kg", "schoolbag"),
  I("car", "mass", "steep", 1, "t", "car"),
  I("elephant", "mass", "steep", 5, "t", "elephant"),
  I("bathtub", "volume", "normal", 150, "l", "bathtub"),
  I("bucket", "volume", "normal", 10, "l", "bucket"),
  I("milk", "volume", "normal", 1, "l", "milk"),
  // The small glass of liquids and the dl card: 1 dl (100 mL), a çay bardağı in Turkish.
  { ...I("glass", "volume", "steep", 1, "dl", "glass"), trPic: "teaGlass" },
  I("bottle", "volume", "steep", 5, "dl", "bottle"),
  I("spoon", "volume", "steep", 5, "ml", "spoon"),
  I("sneeze", "time", "steep", 1, "s", "tissue"),
  I("teeth", "time", "normal", 3, "min", "toothbrush"),
  I("movie", "time", "normal", 2, "h", "film"),
  I("sleep", "time", "normal", 10, "h", "moon"),
  I("coinSmall", "money", "normal", 20, "minor", { de: "c20", tr: "c50" }, { n: 50, unit: "minor" }),
  I("coinBig", "money", "steep", 5, "major", { de: "c500", tr: "c100" }, { n: 1, unit: "major" }),
  I("note", "money", "normal", 20, "major", { de: "n2000", tr: "n2000" }, { n: 20, unit: "major" }),
];

export const ITEM: Readonly<Record<ItemId, Item>> = Object.fromEntries(ITEMS.map((t) => [t.id, t])) as Record<ItemId, Item>;
export const POOL: Readonly<Record<Band, readonly ItemId[]>> = {
  normal: ITEMS.filter((t) => t.band === "normal").map((t) => t.id),
  steep: ITEMS.filter((t) => t.band === "steep").map((t) => t.id),
};

/** The amount as `lang` shows it: its number and unit rank (3 dm is 30 cm in Turkish; Turkish money is its own). */
export function amountIn(lang: Lang, id: ItemId): { readonly n: number; readonly rank: number } {
  const t = ITEM[id];
  const a = lang === "tr" && t.tr ? t.tr : t.amount;
  const rank = partnerOf(lang, a.unit);
  return { n: convert(a.n, a.unit, rank), rank };
}

/** The kit picture of a thing in `lang`, or null for a money thing. */
export function thingPic(lang: Lang, id: ItemId): ThingId | null {
  const t = ITEM[id];
  if (typeof t.pic !== "string") return null;
  return lang === "tr" && t.trPic ? t.trPic : t.pic;
}

/** The money piece key of a money thing in `lang`, or null for a kit thing. */
export function moneyKey(lang: Lang, id: ItemId): string | null {
  const p = ITEM[id].pic;
  return typeof p === "string" ? null : p[lang];
}

// ---- Options -------------------------------------------------------------------------------------------------

/** The question kinds in the order the option buttons show them (the ranks of a kind round). */
export const KINDS: readonly UnitKind[] = ["length", "mass", "volume", "time", "money"];
/** The other kind her slip comes from ("200 m" for the apple), then a second one for a kind with few units. */
const OTHER: Readonly<Record<UnitKind, readonly [UnitKind, UnitKind]>> = {
  length: ["mass", "volume"],
  mass: ["length", "volume"],
  volume: ["mass", "length"],
  time: ["length", "mass"],
  money: ["mass", "length"],
};

function other(lang: Lang, band: Band, kind: UnitKind, place: number): number {
  const ranks = unitsOf(lang, band, kind);
  return at(ranks, Math.min(place, ranks.length - 1), "other-kind unit");
}

/**
 * Her likely slips for a thing's unit, first slip first: the neighbour below, the neighbour above, then units of
 * other kinds (at the same place in their row), so a kind with one or two units in her band still gives three.
 */
export function unitSlips(lang: Lang, id: ItemId, band: Band): number[] {
  const { rank } = amountIn(lang, id);
  const kind = ITEM[id].kind;
  const ranks = unitsOf(lang, band, kind);
  const i = ranks.indexOf(rank);
  const near = [ranks[i - 1], ranks[i + 1]].filter((r): r is number => r !== undefined);
  const far = OTHER[kind].map((k) => other(lang, band, k, i));
  return [...near, ...far];
}

/** Three unit ranks for a thing, the right one among them, its place under `key` (B15). */
export function unitOptions(lang: Lang, id: ItemId, band: Band, key: string, rand?: () => number): number[] {
  return poolOptions(amountIn(lang, id).rank, unitSlips(lang, id, band), { count: 3, key, rand });
}

/** Where a wrong unit lies from the right one: a bigger or smaller unit of the same kind, or another kind. */
export type Miss = "tooBig" | "tooSmall" | "otherKind";
export function missOf(right: number, pick: number): Miss {
  if (unitAt(right).kind !== unitAt(pick).kind) return "otherKind";
  return pick > right ? "tooBig" : "tooSmall";
}

/**
 * Three kinds for a thing in the order the buttons show them, the right one's place drawn under one key (B15):
 * kinds have no natural order, so they are not sorted. `j` turns which wrong kinds come first.
 */
export function kindOrder(id: ItemId, j: number, rand?: () => number): UnitKind[] {
  const right = ITEM[id].kind;
  const rest = KINDS.filter((k) => k !== right);
  const turned = rest.map((_, i) => at(rest, (i + j) % rest.length, "kind"));
  return pictureOrder(right, turned, { count: 3, key: "units.kind", rand });
}

/**
 * Her slips for the number of a thing in its unit, as factors of the right number: ten times, a tenth (when whole
 * in both languages), a hundred times. Factors keep one order across a language switch (1 dm is 10 cm).
 */
export function valueFactors(id: ItemId): number[] {
  const tenth = amountIn("de", id).n % 10 === 0 && amountIn("tr", id).n % 10 === 0;
  return [10, ...(tenth ? [0.1] : []), 100];
}

/** The factors in the order the buttons show them, 1 the right one; not sorted, or the answer would always stand first. */
export function valueOrder(id: ItemId, key: string, rand?: () => number): number[] {
  return pictureOrder(1, valueFactors(id), { count: 3, key, rand });
}

/** A value option in `lang`: the thing's number times the factor. */
export function valueAt(lang: Lang, id: ItemId, f: number): number {
  return Math.round(amountIn(lang, id).n * f);
}

/** KI-tty's wrong unit: the neighbour above (`big`) or below, the other one when that side has none; null for a lone unit. */
export function claimUnit(lang: Lang, id: ItemId, band: Band, big: boolean): { readonly rank: number; readonly big: boolean } | null {
  const { rank } = amountIn(lang, id);
  const ranks = unitsOf(lang, band, ITEM[id].kind);
  const i = ranks.indexOf(rank);
  const up = ranks[i + 1];
  const down = ranks[i - 1];
  if (big && up !== undefined) return { rank: up, big: true };
  if (!big && down !== undefined) return { rank: down, big: false };
  if (up !== undefined) return { rank: up, big: true };
  if (down !== undefined) return { rank: down, big: false };
  return null;
}

// ---- Practice ------------------------------------------------------------------------------------------------

/**
 * kind 1 which unit, 2 which question (normal) or which number (steep); a claim round replaces either when
 * claimRound drew true. `i` is the thing in the band's pool, `j` turns the wrong kinds of a kind round.
 * The avoid rules keep a thing away for three rounds and one quantity at most two rounds running (plan section 4).
 */
export type PKey = "kind" | "i" | "j";
const itemAt = (band: Band, i: number): ItemId => at(POOL[band], i % POOL[band].length, "pool thing");
export const PRACTICE: PracticeSpec<PKey> = {
  normal: { kind: [1, 2], i: [0, POOL.normal.length - 1], j: [0, 3] },
  steep: { kind: [1, 2], i: [0, POOL.steep.length - 1], j: [0, 3] },
  // No value round on a coin: the coin shows its number, so the number would be on the picture.
  where: (d, band) => !(band === "steep" && d.kind === 2 && ITEM[itemAt(band, d.i)].kind === "money"),
  avoid: [
    { by: (d, band) => itemAt(band, d.i), recent: 3 },
    { by: (d, band) => ITEM[itemAt(band, d.i)].kind, run: 2 },
  ],
};

export type RoundKind = "unit" | "kind" | "value" | "claim";

/** One practice round. It holds no language: each language shows the thing in its own unit. */
export interface UnRound {
  readonly kind: RoundKind;
  readonly item: ItemId;
  readonly band: Band;
  readonly j: number;
  /** claim: KI-tty's label is right; else she wrote the unit above (`big`) or below. */
  readonly truth: boolean;
  readonly big: boolean;
}

/**
 * The round for a draw. A claim needs a wrong unit in both languages (Turkish has L alone in the normal band), so
 * a claim on a lone unit stays the drawn kind.
 */
export function makeRound(d: Draw<PKey>, band: Band, o: { claim?: boolean; truth?: boolean; big?: boolean } = {}): UnRound {
  const item = itemAt(band, d.i);
  const big = o.big ?? true;
  const base = { item, band, j: d.j, truth: true, big };
  if (o.claim && claimUnit("de", item, band, big) && claimUnit("tr", item, band, big)) return { ...base, kind: "claim", truth: o.truth ?? true };
  if (d.kind === 1) return { ...base, kind: "unit" };
  return { ...base, kind: band === "normal" ? "kind" : "value" };
}

/** The unit KI-tty writes on her label in `lang`: the right one when she is right. */
export function claimedRank(lang: Lang, r: UnRound): number {
  if (r.truth) return amountIn(lang, r.item).rank;
  return claimUnit(lang, r.item, r.band, r.big)?.rank ?? amountIn(lang, r.item).rank;
}

/** The claim's wrong unit alternates between too big and too small from round to round (plan section 4). */
export function nextBig(last: boolean): boolean {
  return !last;
}

// ---- The story's fixed questions -----------------------------------------------------------------------------

/** Step 2: the six cards and the shelf each belongs on. */
export type AskId = "pencil" | "road" | "appleScale" | "flourScale" | "bathtub" | "bucket";
export type ShelfId = "length" | "mass" | "volume";
export const ASK_CARDS: readonly { readonly id: AskId; readonly shelf: ShelfId }[] = [
  { id: "pencil", shelf: "length" },
  { id: "road", shelf: "length" },
  { id: "appleScale", shelf: "mass" },
  { id: "flourScale", shelf: "mass" },
  { id: "bathtub", shelf: "volume" },
  { id: "bucket", shelf: "volume" },
];
export const SHELVES: readonly ShelfId[] = ["length", "mass", "volume"];

/** Step 4: the five labels in turn. */
export const FIT_ITEMS: readonly ItemId[] = ["pencil", "door", "village", "apple", "bathtub"];

/** Step 3: the reference cards per language (D3: no mm card on the Turkish main path; Turkish has yarım litre). */
export type RefId = "mm" | "cm" | "dm" | "m" | "km" | "g" | "kg" | "l" | "dl" | "half";
export function refCards(lang: Lang): readonly RefId[] {
  return lang === "tr" ? ["cm", "m", "km", "g", "kg", "l", "half"] : ["mm", "cm", "dm", "m", "km", "g", "kg", "l", "dl"];
}

/** The refs step in `lang`: the language's cards, how many she turned (turned kept by id across a switch), all done. */
export function refsState(lang: Lang, turned: readonly RefId[]): { readonly cards: readonly RefId[]; readonly turned: number; readonly done: boolean } {
  const cards = refCards(lang);
  const n = cards.filter((c) => turned.includes(c)).length;
  return { cards, turned: n, done: n === cards.length };
}

/** Step 5: KI-tty's beetle label, 3 m; the fitting unit is cm, offered among mm, cm and m. */
export const BEETLE = 3;
// km as a fourth slip lets the right one's place vary: among mm, cm and m sorted it would always stand in the middle.
export const beetleOptions = (rand?: () => number) => poolOptions(unitRank("cm"), [unitRank("mm"), unitRank("m"), unitRank("km")], { count: 3, key: "units.beetle", rand });

/** Example 1: the apple's number in grams, in button order (sorted, 200 would always stand in the middle). */
export const ex1Order = (rand?: () => number) => pictureOrder(200, [20, 2000], { count: 3, key: "units.ex1", rand });
/** Example 2: brushing teeth, 3 min, among s, min and h (steep: German seconds). */
export const ex2Options = (lang: Lang, rand?: () => number) => unitOptions(lang, "teeth", "steep", "units.ex2", rand);
/** Example 3: the small coin, Rappen or Franken (kuruş or lira). */
export const ex3Options = (lang: Lang, rand?: () => number) => poolOptions(amountIn(lang, "coinSmall").rank, [unitRank("major")], { count: 2, key: "units.ex3", rand });
