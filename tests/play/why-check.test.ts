import { describe, expect, it } from "vitest";
import { whyGiveaway } from "../../src/play/kit/why-check.ts";

const card = (id: string, de: string, tr = de) => ({ id, text: { de, tr } });
describe("whyGiveaway", () => {
  it("flags a right card more than 25 % longer than the shortest", () => {
    expect(whyGiveaway([card("a", "x".repeat(20)), card("b", "x".repeat(22)), card("r", "x".repeat(26))], "r")).toBe("length");
    expect(whyGiveaway([card("a", "x".repeat(20)), card("r", "x".repeat(25))], "r")).toBeNull();
  });
  it("checks Turkish too", () => {
    expect(whyGiveaway([card("a", "x".repeat(20), "y".repeat(10)), card("r", "x".repeat(20), "y".repeat(13))], "r")).toBe("length");
  });
  it("flags the only card with a digit", () => {
    expect(whyGiveaway([card("a", "weil es mehr sind"), card("r", "weil 3 und 2 gleich")], "r")).toBe("digit");
    expect(whyGiveaway([card("a", "weil 5 mehr sind"), card("r", "weil 3 und 2 gleich")], "r")).toBeNull();
  });
  it("lets a short right card pass", () => {
    expect(whyGiveaway([card("a", "x".repeat(30)), card("r", "x".repeat(10))], "r")).toBeNull();
  });
  it("ignores an unknown right id", () => {
    expect(whyGiveaway([card("a", "x"), card("b", "x".repeat(9))], "zz")).toBeNull();
  });
  it("flags a right card that alone lacks the first word the others share", () => {
    const c = (id: string, de: string, tr: string) => ({ id, text: { de, tr } });
    expect(whyGiveaway([c("a", "Denn beide messen den Weg.", "Zira ikisi de yolu ölçer."), c("b", "Weil Opa lange arbeitet.", "Çünkü dede uzun çalışıyor."), c("c", "Weil drei und zehn rund sind.", "Çünkü üç ile on yuvarlak.")], "a")).toBe("first-word");
    expect(whyGiveaway([c("a", "Weil beide den Weg messen.", "Çünkü ikisi de yolu ölçer."), c("b", "Weil Opa lange arbeitet.", "Çünkü dede uzun çalışıyor."), c("c", "Weil drei und zehn rund sind.", "Çünkü üç ile on yuvarlak.")], "a")).toBeNull();
  });
});
