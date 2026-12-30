import { at } from "../../kit/at.ts";
// The board of one play of a trick, as plain data: where every piece is and which card is on.
// Pieces: "own" (her pile or the closed bag), "twin:j" (its copies), "extra" (Steiler C's last copy),
// "u:i" (a nut or a Fuenferpaeckli in the Schale), "row:r" (a frame row as one block, from Halbiere on).
// Places: "own", "twin:j", "bowl", "frame", "plate:i", "korb".

export type Unit = "one" | "five";
/** What the last card does: take the number away, read the bag (Steiler B), add the number (Steiler C). */
export type Last = "away" | "read" | "addOwn";
export type Phase = "double" | "add" | "halve" | "last" | "end";

export interface Cfg {
  /** An open pile (the first play) instead of a closed bag. */
  readonly open: boolean;
  /** The number in the pile or the bag. */
  readonly n: number;
  /** 1 doubles, 2 triples. */
  readonly copies: 1 | 2;
  readonly add: number;
  readonly units: readonly Unit[];
  readonly last: Last;
}

export interface Play {
  readonly cfg: Cfg;
  readonly phase: Phase;
  readonly at: Readonly<Record<string, string>>;
  /** The row each unit landed in. */
  readonly row: Readonly<Record<string, number>>;
}

export type Ev = "copy" | "doubled" | "unit" | "added" | "half" | "halved" | "done" | "wrongDouble" | "halfWrong" | "awayWrong" | "readBagStays" | "none";

/** Spot marks: "right" accepts with a ring, "wrong" accepts unmarked (a drop gets its own line). */
export type Mark = "no" | "right" | "wrong";

export const groups = (cfg: Cfg): number => cfg.copies + 1;
export const twinIds = (cfg: Cfg): string[] => Array.from({ length: cfg.copies }, (_, j) => `twin:${j}`);
export const rowIds = (cfg: Cfg): string[] => Array.from({ length: groups(cfg) }, (_, r) => `row:${r}`);
export const unitIds = (cfg: Cfg): string[] => cfg.units.map((_, i) => `u:${i}`);
export const isBag = (id: string): boolean => id === "own" || id === "extra" || id.startsWith("twin:");
/** What one share holds at the end of the add card. */
export const share = (cfg: Cfg): number => cfg.add / groups(cfg);

/** The Schale for an add-amount: singles up to 10 (or with three rows), else Fuenferpaeckli plus singles. */
export function unitsFor(add: number, rows: number, packTen = false): Unit[] {
  const ones = (k: number): Unit[] => Array<Unit>(k).fill("one");
  if (rows !== 2 || add < 10 || (add === 10 && !packTen)) return ones(add);
  if (add === 20) return ["five", "five", "five", "five"];
  return ["five", "five", ...ones(add - 10)];
}

export function start(cfg: Cfg): Play {
  const at: Record<string, string> = { own: "own" };
  for (const u of unitIds(cfg)) at[u] = "bowl";
  return { cfg, phase: "double", at, row: {} };
}

export function onPlate(p: Play, i: number): string[] {
  return Object.keys(p.at).filter((id) => p.at[id] === `plate:${i}`);
}

const has = (p: Play, i: number, bag: boolean) => onPlate(p, i).some((id) => isBag(id) === bag);

/** The units in row r, in the order they came. */
export function rowUnits(p: Play, r: number): Unit[] {
  return unitIds(p.cfg)
    .filter((u) => p.at[u] === "frame" && p.row[u] === r)
    .map((u) => at(p.cfg.units, Number(u.slice(2)), "unit"));
}

export const sumUnits = (u: readonly Unit[]): number => u.reduce((s, x) => s + (x === "five" ? 5 : 1), 0);

/** Cards done so far (the active card's index). */
export function progress(p: Play): number {
  return { double: 0, add: 1, halve: 2, last: 3, end: 4 }[p.phase];
}

function plateFull(p: Play, i: number): boolean {
  return has(p, i, true) && has(p, i, false);
}

/** One move. The board changes only when the move is right. */
export function move(p: Play, piece: string, spot: string): { play: Play; ev: Ev } {
  const { cfg } = p;
  const at = { ...p.at };
  const same = { play: p, ev: "none" as Ev };
  if (p.phase === "double") {
    if (piece !== "own") return same;
    if (spot.startsWith("twin:")) {
      if (p.at[spot] !== undefined) return same;
      at[spot] = spot;
      const all = twinIds(cfg).every((t) => at[t] !== undefined);
      return { play: { ...p, at, phase: all ? "add" : "double" }, ev: all ? "doubled" : "copy" };
    }
    if (spot === "frame" || spot.startsWith("plate:")) return { play: p, ev: "wrongDouble" };
    return same;
  }
  if (p.phase === "add") {
    if (!piece.startsWith("u:") || p.at[piece] !== "bowl" || spot !== "frame") return same;
    const kind = cfg.units[Number(piece.slice(2))];
    const before = unitIds(cfg).filter((u) => p.at[u] === "frame" && cfg.units[Number(u.slice(2))] === kind).length;
    at[piece] = "frame";
    const row = { ...p.row, [piece]: before % groups(cfg) };
    const empty = unitIds(cfg).every((u) => at[u] !== "bowl");
    if (!empty) return { play: { ...p, at, row }, ev: "unit" };
    for (const r of rowIds(cfg)) at[r] = "frame";
    return { play: { ...p, at, row, phase: "halve" }, ev: "added" };
  }
  if (p.phase === "halve") {
    const m = /^plate:(\d)$/.exec(spot);
    if (!m || (!isBag(piece) && !piece.startsWith("row:")) || p.at[piece]?.startsWith("plate:")) return same;
    const i = Number(m[1]);
    if (i >= groups(cfg)) return same;
    if (has(p, i, isBag(piece))) return { play: p, ev: "halfWrong" };
    at[piece] = spot;
    const next = { ...p, at };
    const all = Array.from({ length: groups(cfg) }, (_, j) => plateFull(next, j)).every(Boolean);
    if (!all) return { play: next, ev: "half" };
    if (cfg.last === "addOwn") at.extra = "twin:0";
    return { play: { ...next, at, phase: "last" }, ev: "halved" };
  }
  if (p.phase === "last") {
    if (cfg.last === "addOwn") {
      if (piece !== "extra" || spot !== "plate:0") return same;
      at.extra = "plate:0";
      return { play: { ...p, at, phase: "end" }, ev: "done" };
    }
    if (spot !== "korb" || p.at[piece] !== "plate:0") return same;
    const right = cfg.last === "away" ? isBag(piece) : piece.startsWith("row:");
    if (!right) return { play: p, ev: cfg.last === "away" ? "awayWrong" : "readBagStays" };
    at[piece] = "korb";
    return { play: { ...p, at, phase: "end" }, ev: "done" };
  }
  return same;
}

/** The board after every card, as if she had played it: for a jump with the step bar. */
export function finished(cfg: Cfg): Play {
  let p = start(cfg);
  const go = (piece: string, spot: string) => {
    p = move(p, piece, spot).play;
  };
  for (const t of twinIds(cfg)) go("own", t);
  for (const u of unitIds(cfg)) go(u, "frame");
  ["own", ...twinIds(cfg)].forEach((b, i) => go(b, `plate:${i}`));
  rowIds(cfg).forEach((r, i) => go(r, `plate:${i}`));
  if (cfg.last === "addOwn") go("extra", "plate:0");
  else {
    const mine = onPlate(p, 0).find((id) => (cfg.last === "away" ? isBag(id) : !isBag(id)));
    if (mine) go(mine, "korb");
  }
  return p;
}

/** Can this piece be taken now? */
export function movable(p: Play, piece: string): boolean {
  const where = p.at[piece];
  if (p.phase === "double") return piece === "own";
  if (p.phase === "add") return where === "bowl";
  if (p.phase === "halve") return (isBag(piece) || piece.startsWith("row:")) && !where?.startsWith("plate:");
  if (p.phase === "last") return p.cfg.last === "addOwn" ? piece === "extra" : where === "plate:0";
  return false;
}

/** The piece the show-me hand takes next. */
export function nextPiece(p: Play): string | null {
  if (p.phase === "double") return "own";
  if (p.phase === "add") return unitIds(p.cfg).find((u) => p.at[u] === "bowl") ?? null;
  if (p.phase === "halve") return ["own", ...twinIds(p.cfg), ...rowIds(p.cfg)].find((id) => movable(p, id)) ?? null;
  if (p.phase === "last") {
    if (p.cfg.last === "addOwn") return "extra";
    return onPlate(p, 0).find((id) => (p.cfg.last === "away" ? isBag(id) : !isBag(id))) ?? null;
  }
  return null;
}

export function mark(p: Play | null, spot: string): Mark {
  if (!p) return "no";
  if (p.phase === "double") {
    if (spot.startsWith("twin:")) return p.at[spot] === undefined && Number(spot.slice(5)) < p.cfg.copies ? "right" : "no";
    return spot === "frame" || spot.startsWith("plate:") ? "wrong" : "no";
  }
  if (p.phase === "add") return spot === "frame" ? "right" : "no";
  if (p.phase === "halve") {
    const m = /^plate:(\d)$/.exec(spot);
    if (!m) return "no";
    return plateFull(p, Number(m[1])) ? "wrong" : "right";
  }
  if (p.phase === "last") {
    if (p.cfg.last === "addOwn") return spot === "plate:0" ? "right" : "no";
    return spot === "korb" ? "right" : "no";
  }
  return "no";
}

/** The place the show-me hand ends at. */
export function guideSpot(p: Play | null): string | null {
  if (!p) return null;
  if (p.phase === "double") return twinIds(p.cfg).find((t) => p.at[t] === undefined) ?? null;
  if (p.phase === "add") return "frame";
  if (p.phase === "halve") {
    const next = nextPiece(p);
    if (!next) return null;
    const i = Array.from({ length: groups(p.cfg) }, (_, j) => j).find((j) => !has(p, j, isBag(next)));
    return i === undefined ? null : `plate:${i}`;
  }
  if (p.phase === "last") return p.cfg.last === "addOwn" ? "plate:0" : "korb";
  return null;
}

/** A chip of the picture trail: some bags and some loose nuts, or a plain number. */
export interface Chip {
  readonly bags: number;
  readonly plus: number;
}

/** The open numbers after each card: n, 2n, 2n + add, n + share, end. */
export function numberTrail(cfg: Cfg): number[] {
  const m = groups(cfg);
  const k = share(cfg);
  const end = cfg.last === "away" ? k : cfg.last === "read" ? cfg.n : 2 * cfg.n + k;
  return [cfg.n, m * cfg.n, m * cfg.n + cfg.add, cfg.n + k, end];
}

export function pictureTrail(cfg: Cfg): Chip[] {
  const m = groups(cfg);
  const k = share(cfg);
  const end: Chip = cfg.last === "away" ? { bags: 0, plus: k } : cfg.last === "read" ? { bags: 1, plus: 0 } : { bags: 2, plus: k };
  return [{ bags: 1, plus: 0 }, { bags: m, plus: 0 }, { bags: m, plus: cfg.add }, { bags: 1, plus: k }, end];
}
