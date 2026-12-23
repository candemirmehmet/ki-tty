import { describe, expect, it } from "vitest";
import { isBenignError } from "../../src/play/shell-errors.ts";

describe("isBenignError (K10)", () => {
  it("lets refused or interrupted audio pass", () => {
    expect(isBenignError({ reason: new DOMException("interrupted", "AbortError") })).toBe(true);
    expect(isBenignError({ reason: new DOMException("not allowed", "NotAllowedError") })).toBe(true);
  });
  it("lets the ResizeObserver note and cross-origin script errors pass", () => {
    expect(isBenignError({ message: "ResizeObserver loop completed with undelivered notifications." })).toBe(true);
    expect(isBenignError({ message: "ResizeObserver loop limit exceeded" })).toBe(true);
    expect(isBenignError({ message: "Script error." })).toBe(true);
  });
  it("sends a real story error Home", () => {
    expect(isBenignError({ message: "Uncaught Error: drawNumbers: no draw fits the ranges and the rule", error: new Error("x") })).toBe(false);
    expect(isBenignError({ reason: new Error("dev crash: rejection") })).toBe(false);
    expect(isBenignError({ reason: new DOMException("bad", "SyntaxError") })).toBe(false);
  });
});
