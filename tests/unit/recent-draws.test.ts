// Task 0009: the device keeps the parameter values of the last few items per generator, never a count
// and never shown, and the next item avoids them (schema.md section 4, "Seeded"; plan 0001 3.4).
import { describe, expect, it } from "vitest";
import { start, view } from "../../src/engine/runner/index.ts";
import {
  instantiate,
  localStorageRecentDraws,
  MAX_SEED_TRIES,
  memoryRecentDraws,
  nextItem,
  RECENT_DRAWS,
  RECENT_DRAWS_KEY,
} from "../../src/practice/index.ts";
import type { RecentDraws, SeedSource } from "../../src/practice/index.ts";
import type { PracticeEntry } from "../../src/schemas/story.ts";
import { practiceFixture } from "../helpers/practice-fixtures.ts";

const add = practiceFixture("add-choice");
const pairs = practiceFixture("pairs-choice");

/** A fixed seed source: 0, 1, 2, ... */
function counter(from = 0): SeedSource {
  let next = from;
  return () => next++;
}

/** A seed source that gives the listed seeds in order, then counts on from 1000. */
function listed(...seeds: number[]): SeedSource {
  const rest = counter(1000);
  return () => seeds.shift() ?? rest();
}

/** A Storage stand-in: the Web Storage methods the store uses, kept in a Map. */
class FakeStorage {
  readonly data = new Map<string, string>();
  failWrites = false;
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (this.failWrites) throw new Error("QuotaExceededError");
    this.data.set(key, value);
  }
}

describe("RECENT_DRAWS", () => {
  it("is a named whole number of items, at least one", () => {
    expect(Number.isInteger(RECENT_DRAWS)).toBe(true);
    expect(RECENT_DRAWS).toBeGreaterThanOrEqual(1);
  });
});

describe.each([
  ["memory", () => memoryRecentDraws()],
  ["localStorage", () => localStorageRecentDraws(new FakeStorage())],
] as const)("the %s store", (_name, make: () => RecentDraws) => {
  it("is empty for a generator it has not seen", () => {
    expect(make().recent("fixture.add-choice")).toEqual([]);
  });

  it("keeps the last RECENT_DRAWS parameter values of a generator, oldest first", () => {
    const store = make();
    for (let a = 0; a < RECENT_DRAWS + 2; a++) store.remember("g", { a });
    expect(store.recent("g")).toEqual(Array.from({ length: RECENT_DRAWS }, (_, i) => ({ a: i + 2 })));
  });

  it("keeps each generator apart", () => {
    const store = make();
    store.remember("one", { a: 1 });
    store.remember("two", { a: 2, cards: [1, 9], op: "plus" });
    expect(store.recent("one")).toEqual([{ a: 1 }]);
    expect(store.recent("two")).toEqual([{ a: 2, cards: [1, 9], op: "plus" }]);
  });

  it("is not changed by writing to what it returned or was given", () => {
    const store = make();
    const params = { a: 1, cards: [1, 9] };
    store.remember("g", params);
    params.cards.push(5);
    (store.recent("g") as { a: number }[]).push({ a: 7 });
    expect(store.recent("g")).toEqual([{ a: 1, cards: [1, 9] }]);
  });

  it("takes no name from the object prototype as a generator", () => {
    const store = make();
    expect(store.recent("__proto__")).toEqual([]);
    expect(store.recent("toString")).toEqual([]);
    store.remember("__proto__", { a: 1 });
    expect(store.recent("__proto__")).toEqual([{ a: 1 }]);
    expect(store.recent("other")).toEqual([]);
  });
});

describe("the localStorage store", () => {
  it("survives a reload: a new store on the same storage sees what the last one kept", () => {
    const storage = new FakeStorage();
    localStorageRecentDraws(storage).remember("g", { a: 3, op: "plus" });
    expect(localStorageRecentDraws(storage).recent("g")).toEqual([{ a: 3, op: "plus" }]);
  });

  it("stores only parameter values per generator: no counts, no seeds", () => {
    const storage = new FakeStorage();
    const store = localStorageRecentDraws(storage);
    store.remember("g", { a: 3 });
    store.remember("g", { a: 4 });
    expect(JSON.parse(storage.data.get(RECENT_DRAWS_KEY) ?? "null")).toEqual({ g: [{ a: 3 }, { a: 4 }] });
  });

  it.each([
    ["not JSON", "{"],
    ["not an object", "[1, 2]"],
    ["a generator holding no list", '{"g": 3}'],
    ["a list holding a count", '{"g": [3]}'],
    ["a value that is not a parameter", '{"g": [{"a": 2.5}]}'],
    ["a list value with a word", '{"g": [{"a": [1, "x"]}]}'],
  ])("starts afresh from stored data that is %s", (_what, stored) => {
    const storage = new FakeStorage();
    storage.data.set(RECENT_DRAWS_KEY, stored);
    const store = localStorageRecentDraws(storage);
    expect(store.recent("g")).toEqual([]);
    store.remember("g", { a: 1 });
    expect(store.recent("g")).toEqual([{ a: 1 }]);
  });

  it("keeps working when the storage refuses a write", () => {
    const storage = new FakeStorage();
    storage.failWrites = true;
    const store = localStorageRecentDraws(storage);
    expect(() => store.remember("g", { a: 1 })).not.toThrow();
    expect(store.recent("g")).toEqual([{ a: 1 }]);
  });

  it("keeps working without any storage", () => {
    const store = localStorageRecentDraws(undefined);
    store.remember("g", { a: 1 });
    expect(store.recent("g")).toEqual([{ a: 1 }]);
  });
});

describe("nextItem", () => {
  it("gives the item of the first seed when nothing is recent, and remembers its parameters", () => {
    const store = memoryRecentDraws();
    const item = nextItem(add, "warmup", listed(7), store);
    expect(item).toEqual(instantiate(add, "warmup", 7));
    expect(store.recent(add.id)).toEqual([item.params]);
  });

  it("skips a seed whose parameter values equal one of the last RECENT_DRAWS items", () => {
    const store = memoryRecentDraws();
    const first = nextItem(add, "warmup", listed(7), store);
    const second = nextItem(add, "warmup", listed(7, 7, 8), store);
    expect(second.seed).not.toBe(7);
    expect(second.params).not.toEqual(first.params);
  });

  it("skips a different seed that draws the same numbers", () => {
    const store = memoryRecentDraws();
    const first = nextItem(add, "warmup", listed(0), store);
    const same = Array.from({ length: 2000 }, (_, seed) => seed + 1).find((seed) =>
      JSON.stringify(instantiate(add, "warmup", seed).params) === JSON.stringify(first.params),
    );
    if (same === undefined) throw new Error("expected another seed with the same numbers");
    expect(nextItem(add, "warmup", listed(same), store).seed).not.toBe(same);
  });

  it.each([
    ["add-choice", add],
    ["pairs-choice", pairs],
  ] as const)("ten items in a row from %s never repeat the previous item's numbers", (_name, entry) => {
    const store = memoryRecentDraws();
    const seeds = counter();
    const items = Array.from({ length: 10 }, () => nextItem(entry, "warmup", seeds, store));
    items.slice(1).forEach((item, i) => expect(item.params, `item ${i + 2}`).not.toEqual(items[i]?.params));
    // And none of the last RECENT_DRAWS before it.
    items.forEach((item, i) => {
      for (const earlier of items.slice(Math.max(0, i - RECENT_DRAWS), i)) expect(item.params).not.toEqual(earlier.params);
    });
  });

  it("gives an item after MAX_SEED_TRIES seeds even when every draw is recent, rather than looping", () => {
    const entry: PracticeEntry = { ...add, bands: { warmup: { a: [3, 3], b: [4, 4] } } };
    const store = memoryRecentDraws();
    nextItem(entry, "warmup", counter(), store);
    let asked = 0;
    const seeds: SeedSource = () => asked++;
    const item = nextItem(entry, "warmup", seeds, store);
    expect(item.params).toEqual({ a: 3, b: 4 });
    expect(asked).toBe(MAX_SEED_TRIES);
  });

  it("refuses a seed source that gives something other than a seed", () => {
    expect(() => nextItem(add, "warmup", () => -1, memoryRecentDraws())).toThrow(/seed/);
  });

  it("puts nothing of the store, the seed or the generator into the runner's view", () => {
    const store = memoryRecentDraws();
    const seeds = counter(500);
    nextItem(add, "warmup", seeds, store);
    const item = nextItem(add, "warmup", seeds, store);
    const shown = view(start(item.task, { seed: item.seed, values: item.values }));
    for (const key of ["seed", "generator", "band", "recent", "params"]) expect(shown).not.toHaveProperty(key);
    expect(shown.values).toEqual(item.values);
    expect(JSON.stringify(shown)).not.toContain(add.id);
  });
});
