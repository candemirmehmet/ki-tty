// The seen helper keeps a module Set, so every case imports fresh modules after vi.resetModules().
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const g = globalThis as { window?: unknown };
let store: Map<string, string>;
let refuse = false;

async function load() {
  vi.resetModules();
  const seen = await import("../../src/play/kit/seen.ts");
  const resume = await import("../../src/play/kit/resume.ts");
  return { ...seen, setOpenStory: resume.setOpenStory };
}

beforeEach(() => {
  store = new Map();
  refuse = false;
  const localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (refuse) throw new Error("QuotaExceededError");
      store.set(k, String(v));
    },
  };
  g.window = { localStorage };
});

afterEach(() => {
  delete g.window;
});

describe("seen", () => {
  it("a story is unseen on empty storage and seen once it opens", async () => {
    const m = await load();
    expect(m.wasSeen("balance")).toBe(false);
    m.setOpenStory("balance");
    expect(m.wasSeen("balance")).toBe(true);
    expect(store.get("ki-tty.seen.balance")).toBe("1");
  });

  it("Home and the doors (null) store nothing", async () => {
    const m = await load();
    m.setOpenStory(null);
    expect([...store.keys()]).toEqual([]);
  });

  it("a stored value other than 1 reads as unseen", async () => {
    for (const bad of ["yes", "2", ""]) {
      store.set("ki-tty.seen.balance", bad);
      const m = await load();
      expect(m.wasSeen("balance"), JSON.stringify(bad)).toBe(false);
    }
  });

  it("a refused write does not throw and keeps the story seen for this visit", async () => {
    const m = await load();
    refuse = true;
    expect(() => m.setOpenStory("balance")).not.toThrow();
    expect(m.wasSeen("balance")).toBe(true);
    expect(store.size).toBe(0);
  });

  it("storage that throws on read reads as unseen", async () => {
    g.window = {
      localStorage: {
        getItem: () => {
          throw new Error("SecurityError");
        },
        setItem: () => {
          throw new Error("SecurityError");
        },
      },
    };
    const m = await load();
    expect(m.wasSeen("balance")).toBe(false);
  });

  it("markSeen adds one key, ki-tty.seen.<id>, with the value 1", async () => {
    const m = await load();
    expect(m.SEEN_PREFIX).toBe("ki-tty.seen.");
    expect(m.seenKey("apples")).toBe("ki-tty.seen.apples");
    m.markSeen("balance");
    expect([...store.entries()]).toEqual([["ki-tty.seen.balance", "1"]]);
  });
});
