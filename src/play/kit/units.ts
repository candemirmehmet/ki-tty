// Measuring units per language: one table for every measuring story, so a pencil is "cm" and a glass "dl" in
// every story alike. Pure: a story's text.ts imports this file directly, and Node loads it for `voice:cues`.
// A rank is a unit's place in UNITS; NumberChoices takes ranks as options and sorts them, so a kind reads mm, cm, m.
import type { Bi, Lang } from "./types.ts";

export type UnitKind = "length" | "mass" | "volume" | "time" | "money";
export type UnitId = "mm" | "cm" | "dm" | "m" | "km" | "g" | "kg" | "t" | "ml" | "dl" | "l" | "s" | "min" | "h" | "minor" | "major";
/** A unit by its id or its rank. */
export type UnitRef = UnitId | number;
export type UnitBand = "normal" | "steep";

export interface Unit {
  readonly id: UnitId;
  readonly rank: number;
  readonly kind: UnitKind;
  /** How many of the kind's smallest unit (mm, g, ml, s, Rappen or kuruş) one of this is. */
  readonly per: number;
  /** Screen symbol per language; null where the language does not use the unit (Turkish dm, dl). */
  readonly symbol: Readonly<Record<Lang, string | null>>;
  /** German plural after a number other than 1 ("5 Tonnen"); Turkish keeps the singular. */
  readonly manyDe: string;
  /** The unit that stands in where a language lacks this one (dl to ml, dm to cm); itself otherwise. */
  readonly partner: UnitId;
  /** Where the unit first appears, per language; absent: never. */
  readonly band: Readonly<Partial<Record<Lang, UnitBand>>>;
}

type Row = readonly [id: UnitId, kind: UnitKind, per: number, de: string | null, tr: string | null, wordDe: string, manyDe: string, wordTr: string, bandDe: UnitBand, bandTr: UnitBand | null, partner?: UnitId];

// Bands as units.md section 2 lists them. Turkish (MEB class 3) has no dm and no dl; mm, t and mL are steep only
// there (owner questions 1 and 2); German mm is normal, s steep.
const ROWS: readonly Row[] = [
  ["mm", "length", 1, "mm", "mm", "Millimeter", "Millimeter", "milimetre", "normal", "steep"], // NEW
  ["cm", "length", 10, "cm", "cm", "Zentimeter", "Zentimeter", "santimetre", "normal", "normal"], // NEW
  ["dm", "length", 100, "dm", null, "Dezimeter", "Dezimeter", "desimetre", "steep", null, "cm"], // NEW
  ["m", "length", 1000, "m", "m", "Meter", "Meter", "metre", "normal", "normal"], // NEW
  ["km", "length", 1_000_000, "km", "km", "Kilometer", "Kilometer", "kilometre", "normal", "normal"], // NEW
  ["g", "mass", 1, "g", "g", "Gramm", "Gramm", "gram", "normal", "normal"], // NEW
  ["kg", "mass", 1000, "kg", "kg", "Kilogramm", "Kilogramm", "kilogram", "normal", "normal"], // NEW
  ["t", "mass", 1_000_000, "t", "t", "Tonne", "Tonnen", "ton", "steep", "steep"], // NEW
  ["ml", "volume", 1, "ml", "mL", "Milliliter", "Milliliter", "mililitre", "steep", "steep"], // NEW
  ["dl", "volume", 100, "dl", null, "Deziliter", "Deziliter", "desilitre", "steep", null, "ml"], // NEW
  ["l", "volume", 1000, "l", "L", "Liter", "Liter", "litre", "normal", "normal"], // NEW
  ["s", "time", 1, "s", "sn", "Sekunde", "Sekunden", "saniye", "steep", "normal"], // NEW
  ["min", "time", 60, "min", "dk", "Minute", "Minuten", "dakika", "normal", "normal"], // NEW
  ["h", "time", 3600, "h", "sa", "Stunde", "Stunden", "saat", "normal", "normal"], // NEW
  ["minor", "money", 1, "Rp.", "kr", "Rappen", "Rappen", "kuruş", "normal", "normal"], // NEW
  ["major", "money", 100, "Fr.", "TL", "Franken", "Franken", "lira", "normal", "normal"], // NEW
];

/** Every unit, smallest first inside each kind; kinds in the order length, mass, volume, time, money. */
export const UNITS: readonly Unit[] = Object.freeze(
  ROWS.map(([id, kind, per, de, tr, , manyDe, , bandDe, bandTr, partner], rank) =>
    Object.freeze({ id, rank, kind, per, symbol: { de, tr }, manyDe, partner: partner ?? id, band: bandTr ? { de: bandDe, tr: bandTr } : { de: bandDe } }),
  ),
);

/** The unit words, one recorded line each (like NUMBERS): said alone, as a unit choice's spoken name. */
export const UNIT_WORDS: Readonly<Record<UnitId, Bi>> = Object.freeze(
  Object.fromEntries(ROWS.map(([id, , , , , wordDe, , wordTr]) => [id, { de: wordDe, tr: wordTr }])) as Record<UnitId, Bi>,
);

const BY_ID = new Map(UNITS.map((u) => [u.id, u]));

export function unitAt(ref: UnitRef): Unit {
  const u = typeof ref === "number" ? UNITS[ref] : BY_ID.get(ref);
  if (!u) throw new RangeError(`units: no unit ${ref}`);
  return u;
}

export function unitRank(id: UnitId): number {
  return unitAt(id).rank;
}

export function usedIn(lang: Lang, ref: UnitRef): boolean {
  return unitAt(ref).symbol[lang] !== null;
}

/** The rank to show in `lang`: the unit itself, or its partner where the language lacks it (for useLangChange). */
export function partnerOf(lang: Lang, ref: UnitRef): number {
  const u = unitAt(ref);
  return usedIn(lang, u.rank) ? u.rank : unitRank(u.partner);
}

/** "cm", "L", "Fr.": the symbol of the unit, or of its partner in a language that lacks it. */
export function unitSymbol(lang: Lang, ref: UnitRef): string {
  return unitAt(partnerOf(lang, ref)).symbol[lang] ?? "";
}

/** The spoken name, singular: "Zentimeter" / "santimetre". */
export function unitWord(ref: UnitRef): Bi {
  return UNIT_WORDS[unitAt(ref).id];
}

/** The ranks a language uses in a band, smallest first; steep holds the normal ones too. */
export function unitsOf(lang: Lang, band: UnitBand, kind?: UnitKind): readonly number[] {
  return UNITS.filter((u) => {
    const b = u.band[lang];
    return b !== undefined && (band === "steep" || b === "normal") && (kind === undefined || u.kind === kind);
  }).map((u) => u.rank);
}

function whole(n: number, what: string): void {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError(`units: ${what} ${n} is not a whole number >= 0`);
}

/** n of one unit in another of the same kind: convert(2, "m", "cm") is 200. Throws when the result is not whole. */
export function convert(n: number, from: UnitRef, to: UnitRef): number {
  whole(n, "amount");
  const a = unitAt(from);
  const b = unitAt(to);
  if (a.kind !== b.kind) throw new RangeError(`units: ${a.id} and ${b.id} are not one kind`);
  const base = n * a.per;
  if (base % b.per !== 0) throw new RangeError(`units: ${n} ${a.id} is no whole number of ${b.id}`);
  return base / b.per;
}

/** n small units as big and rest: splitUnits(205, "m", "cm") is { big: 2, small: 5 }. */
export function splitUnits(n: number, big: UnitRef, small: UnitRef): { readonly big: number; readonly small: number } {
  whole(n, "amount");
  const k = convert(1, big, small);
  if (k <= 1) throw new RangeError(`units: ${unitAt(big).id} is not bigger than ${unitAt(small).id}`);
  return { big: Math.floor(n / k), small: n % k };
}

/** The amount in the unit `lang` shows: 3 dl stays 3 dl in German and is 300 mL in Turkish. */
function shown(lang: Lang, n: number, ref: UnitRef): { n: number; rank: number } {
  const rank = partnerOf(lang, ref);
  return { n: convert(n, ref, rank), rank };
}

/** Screen text: "30 cm", "1300 mL", "5 Fr.". Never a thousands separator. */
export function unitText(lang: Lang, n: number, ref: UnitRef): string {
  const s = shown(lang, n, ref);
  return `${s.n} ${unitSymbol(lang, s.rank)}`;
}

/** For labels and screen readers, never spoken by KI-tty: "5 Tonnen", "5 ton", "1 Tonne". */
export function unitWords(lang: Lang, n: number, ref: UnitRef): string {
  const s = shown(lang, n, ref);
  const u = unitAt(s.rank);
  const word = lang === "tr" ? UNIT_WORDS[u.id].tr : s.n === 1 ? UNIT_WORDS[u.id].de : u.manyDe;
  return `${s.n} ${word}`;
}

function mixed(lang: Lang, n: number, big: UnitRef, small: UnitRef, one: (lang: Lang, n: number, ref: UnitRef) => string): string {
  const p = splitUnits(n, big, small);
  if (p.big === 0) return one(lang, p.small, small);
  if (p.small === 0) return one(lang, p.big, big);
  return `${one(lang, p.big, big)} ${one(lang, p.small, small)}`;
}

/** n small units in two units: mixedText("de", 230, "m", "cm") is "2 m 30 cm"; 200 is "2 m", 30 is "30 cm". */
export function mixedText(lang: Lang, n: number, big: UnitRef, small: UnitRef): string {
  return mixed(lang, n, big, small, unitText);
}

/** The same in words: "2 Meter 5 Zentimeter" / "2 metre 5 santimetre". */
export function mixedWords(lang: Lang, n: number, big: UnitRef, small: UnitRef): string {
  return mixed(lang, n, big, small, unitWords);
}

/** Centimetres in metres and centimetres: "2 m 5 cm". */
export function mcm(lang: Lang, cm: number): string {
  return mixedText(lang, cm, "m", "cm");
}
