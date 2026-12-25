import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  RESUME_KEY,
  RESUME_STEPS,
  decodeResume,
  encodeResume,
  forgetResume,
  noteStep,
  openStart,
  readResume,
  resumeValues,
  setOpenStory,
  startIndex,
} from "../../src/play/kit/resume.ts";

const g = globalThis as { window?: unknown };
let store: Map<string, string>;

beforeEach(() => {
  store = new Map();
  const localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
  };
  g.window = { localStorage };
  setOpenStory(null);
});

afterEach(() => {
  delete g.window;
});

describe("resume", () => {
  it("encodes and decodes one story and step", () => {
    expect(encodeResume({ story: "apples", step: 2 })).toBe("apples:2");
    expect(decodeResume("apples:2")).toEqual({ story: "apples", step: 2 });
    for (const bad of ["apples:99", "apples:-1", "apples:1.5", "apples:", ":2", "", undefined]) expect(decodeResume(bad)).toBeNull();
  });

  it("allows each story id with 0 to RESUME_STEPS - 1", () => {
    expect(resumeValues(["apples", "garden"])).toHaveLength(2 * RESUME_STEPS);
  });

  it("reopens the last step of a story longer than 9 steps (coins 12, neighbours 10)", () => {
    expect(decodeResume("coins:11")).toEqual({ story: "coins", step: 11 });
    expect(decodeResume("neighbours:9")).toEqual({ story: "neighbours", step: 9 });
    expect(decodeResume("coins:12")).toBeNull();
    setOpenStory("neighbours");
    noteStep(9);
    expect(readResume(["neighbours"])).toEqual({ story: "neighbours", step: 9 });
  });

  it("a stored index the story does not have opens step 1", () => {
    expect(startIndex(5, 3)).toBe(0);
    expect(startIndex(2, 9)).toBe(2);
    expect(startIndex(-1, 9)).toBe(0);
  });

  it("stores only the open story and its step, and forgets it", () => {
    setOpenStory("apples");
    noteStep(2);
    expect(readResume(["apples"])).toEqual({ story: "apples", step: 2 });
    expect(readResume(["garden"])).toBeNull();
    forgetResume();
    expect(readResume(["apples"])).toBeNull();
    setOpenStory(null);
    noteStep(4);
    expect(readResume(["apples"])).toBeNull();
  });

  it("writes nothing but the one key, as <id>:<index> or empty", () => {
    setOpenStory("garden", 3);
    expect(openStart()).toBe(3);
    noteStep(3);
    forgetResume();
    // Opening a story also marks it seen (U02, seen.test.ts); U01 itself keeps the one key.
    expect([...store.keys()].filter((key) => !key.startsWith("ki-tty.seen."))).toEqual([RESUME_KEY]);
    expect(store.get(RESUME_KEY)).toBe("");
    expect(readResume(["apples"])).toBeNull();
    store.set(RESUME_KEY, "nope:1");
    expect(readResume(["apples"])).toBeNull();
  });
});
