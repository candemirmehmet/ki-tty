// P3: a reworded line keeps its old file, which says the old words; that take turns stale until a new take.
import { describe, expect, it } from "vitest";
import { takeOf } from "../../scripts/voice/takes.ts";

describe("voice takes", () => {
  it("a recording first seen counts as made for its line", () => {
    expect(takeOf("aaaa", "Hallo", undefined, undefined)).toBe("aaaa");
    expect(takeOf("aaaa", "Hallo", "Hallo", undefined)).toBe("aaaa");
  });

  it("no file or the placeholder has no take", () => {
    expect(takeOf(null, "Hallo", "Hallo", "aaaa")).toBeUndefined();
  });

  it("a reworded line with the same file is stale, and stays stale on the next run", () => {
    const first = takeOf("aaaa", "Hallo du", "Hallo", "aaaa");
    expect(first).toBe("stale:aaaa");
    expect(takeOf("aaaa", "Hallo du", "Hallo du", first)).toBe("stale:aaaa");
  });

  it("a new take of the line clears it", () => {
    expect(takeOf("bbbb", "Hallo du", "Hallo du", "stale:aaaa")).toBe("bbbb");
    expect(takeOf("bbbb", "Hallo", "Hallo", "aaaa")).toBe("bbbb");
  });
});
