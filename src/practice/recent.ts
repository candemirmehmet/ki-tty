// Recent draws (schema.md section 4, "Seeded"; plan 0001 3.4): the device keeps the parameter values
// of the last RECENT_DRAWS items per generator, and nextItem skips seeds that would repeat one. The
// store holds values only, never a count or a seed, and nothing of it is passed to the runner.
// The localStorage store is handed its storage, so this file uses no browser API itself.

import { isParamValue } from "./draw.ts";
import { instantiate } from "./instantiate.ts";
import type { InstantiateContext, PracticeItem } from "./instantiate.ts";
import type { Level, PracticeEntry } from "../schemas/story.ts";
import type { ParamValue } from "./types.ts";

/** Items per generator whose numbers the next item avoids. */
export const RECENT_DRAWS = 3;
/**
 * Seeds nextItem tries before it takes a repeat anyway: a generator with few possible draws (a
 * narrow band) must still give her an item rather than loop.
 */
export const MAX_SEED_TRIES = 50;
export const RECENT_DRAWS_KEY = "ki-tty.recent-draws";

export type SeedSource = () => number;
export type DrawnParams = Readonly<Record<string, ParamValue>>;

export interface RecentDraws {
  /** The last parameter values of a generator, oldest first. */
  recent(generator: string): DrawnParams[];
  remember(generator: string, params: DrawnParams): void;
}

/** The part of Web Storage the localStorage store uses. */
export interface StringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function memoryRecentDraws(): RecentDraws {
  return storeOver(new Map());
}

/**
 * Kept in `storage` (the app passes window.localStorage) under RECENT_DRAWS_KEY. Stored data that is
 * unreadable or of the wrong shape is ignored, and a refused write keeps the values in memory only.
 */
export function localStorageRecentDraws(storage: StringStorage | undefined): RecentDraws {
  return storeOver(read(storage), (kept) => {
    try {
      storage?.setItem(RECENT_DRAWS_KEY, JSON.stringify(Object.fromEntries(kept)));
    } catch {
      // Full or blocked storage: avoiding repeats is a nicety, never worth an error in front of her.
    }
  });
}

/** The item of the first seed whose parameters differ from the generator's recent ones. */
export function nextItem(
  entry: PracticeEntry,
  band: Level,
  seedSource: SeedSource,
  store: RecentDraws,
  context: InstantiateContext = {},
): PracticeItem {
  const recent = store.recent(entry.id);
  let item = instantiate(entry, band, seedSource(), context);
  for (let tries = 1; tries < MAX_SEED_TRIES && recent.some((params) => sameParams(params, item.params)); tries++) {
    item = instantiate(entry, band, seedSource(), context);
  }
  store.remember(entry.id, item.params);
  return item;
}

function storeOver(kept: Map<string, DrawnParams[]>, saved?: (kept: ReadonlyMap<string, DrawnParams[]>) => void): RecentDraws {
  return {
    recent: (generator) => (kept.get(generator) ?? []).map(copy),
    remember: (generator, params) => {
      kept.set(generator, [...(kept.get(generator) ?? []), copy(params)].slice(-RECENT_DRAWS));
      saved?.(kept);
    },
  };
}

function read(storage: StringStorage | undefined): Map<string, DrawnParams[]> {
  const kept = new Map<string, DrawnParams[]>();
  let data: unknown;
  try {
    const text = storage?.getItem(RECENT_DRAWS_KEY);
    if (text === null || text === undefined) return kept;
    data = JSON.parse(text);
  } catch {
    return kept;
  }
  if (!isRecord(data)) return kept;
  for (const [generator, list] of Object.entries(data)) {
    if (Array.isArray(list) && list.every(isDrawnParams)) kept.set(generator, list.slice(-RECENT_DRAWS).map(copy));
  }
  return kept;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDrawnParams(value: unknown): value is DrawnParams {
  return isRecord(value) && Object.values(value).every(isParamValue);
}

function copy(params: DrawnParams): DrawnParams {
  return Object.fromEntries(Object.entries(params).map(([name, value]) => [name, Array.isArray(value) ? [...value] : value]));
}

function sameParams(a: DrawnParams, b: DrawnParams): boolean {
  const names = Object.keys(a);
  return (
    names.length === Object.keys(b).length &&
    names.every((name) => Object.hasOwn(b, name) && sameValue(a[name], b[name]))
  );
}

function sameValue(a: ParamValue | undefined, b: ParamValue | undefined): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((n, i) => n === b[i]);
  return a === b;
}
