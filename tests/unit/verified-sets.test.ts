// Task 0004: a set file names its verifier; loading re-runs the verifier on every entry and fails
// naming the set and its first wrong entry. The toy verifier is registered only here.
import { describe, expect, it } from "vitest";
import { loadSet, PracticeError, verifiers } from "../../src/practice/index.ts";
import { setFixture, toySumIsTen } from "../helpers/practice-fixtures.ts";

const testVerifiers = { ...verifiers, "toy-sum-is-ten": toySumIsTen };

function errorOf(run: () => unknown): PracticeError {
  try {
    run();
  } catch (error) {
    if (error instanceof PracticeError) return error;
    throw error;
  }
  throw new Error("expected a PracticeError");
}

describe("loadSet", () => {
  it("loads a set whose every entry passes its verifier", () => {
    const set = loadSet("toy-good", setFixture("toy-good"), testVerifiers);
    expect(set.name).toBe("toy-good");
    expect(set.verifier).toBe("toy-sum-is-ten");
    expect(set.entries).toEqual([[1, 9], [2, 8], [3, 7], [4, 6], [5, 5]]);
  });

  it("loads a set of whole numbers", () => {
    const data = { verifier: "is-ten", entries: [10, 10] };
    expect(loadSet("tens", data, { "is-ten": (entry) => entry === 10 }).entries).toEqual([10, 10]);
  });

  it("re-runs the verifier on every entry", () => {
    const checked: unknown[] = [];
    loadSet("toy-good", setFixture("toy-good"), {
      "toy-sum-is-ten": (entry) => {
        checked.push(entry);
        return toySumIsTen(entry);
      },
    });
    expect(checked).toHaveLength(5);
  });

  it("fails on a set with one wrong entry, naming the set and that entry", () => {
    const error = errorOf(() => loadSet("toy-broken", setFixture("toy-broken"), testVerifiers));
    expect(error.kind).toBe("set-entry");
    expect(error.setName).toBe("toy-broken");
    expect(error.entryIndex).toBe(2);
    expect(error.message).toContain("toy-broken");
    expect(error.message).toContain("[3,6]");
    expect(error.message).toContain("toy-sum-is-ten");
  });

  it("names the first wrong entry when there are several", () => {
    const data = { verifier: "toy-sum-is-ten", entries: [[1, 9], [1, 1], [2, 2]] };
    expect(errorOf(() => loadSet("two-wrong", data, testVerifiers)).entryIndex).toBe(1);
  });

  it("fails on a verifier that is not registered, naming the set and the verifier", () => {
    const error = errorOf(() => loadSet("toy-good", setFixture("toy-good"), verifiers));
    expect(error.kind).toBe("unknown-verifier");
    expect(error.message).toContain("toy-good");
    expect(error.message).toContain("toy-sum-is-ten");
  });

  it("does not take a name from the object prototype as a verifier", () => {
    const data = { verifier: "toString", entries: [[1, 9]] };
    expect(errorOf(() => loadSet("proto", data, testVerifiers)).kind).toBe("unknown-verifier");
  });

  it.each([
    ["an unknown key", { verifier: "toy-sum-is-ten", entries: [[1, 9]], note: "x" }],
    ["no verifier", { entries: [[1, 9]] }],
    ["no entries", { verifier: "toy-sum-is-ten", entries: [] }],
    ["a fractional number", { verifier: "toy-sum-is-ten", entries: [[1.5, 8.5]] }],
    ["word entries", { verifier: "toy-sum-is-ten", entries: ["plus", "minus"] }],
    ["numbers and lists mixed", { verifier: "toy-sum-is-ten", entries: [10, [1, 9]] }],
    ["an empty list as an entry", { verifier: "toy-sum-is-ten", entries: [[]] }],
    ["a number beyond the safe range", { verifier: "toy-sum-is-ten", entries: [[2 ** 53, 1]] }],
  ])("refuses a set file with %s, naming the set", (_label, data) => {
    const error = errorOf(() => loadSet("bad-file", data, testVerifiers));
    expect(error.kind).toBe("set-file");
    expect(error.message).toContain("bad-file");
  });

  it("ships no verifier yet: the toy verifier is registered only in tests", () => {
    expect(Object.keys(verifiers)).not.toContain("toy-sum-is-ten");
  });
});
