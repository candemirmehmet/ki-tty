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
  it("finds a right card that is much shorter", () => {
    expect(whyGiveaway([{ id: "a", text: "Weil." }, { id: "b", text: "Weil es zweimal so viele sind." }, { id: "c", text: "Weil die Reihe doppelt so lang ist." }].map((c) => card(c.id, c.text)), "a")).toBe("short");
    expect(whyGiveaway([card("a", "x".repeat(30)), card("r", "x".repeat(10))], "r")).toBe("short");
    expect(whyGiveaway([card("a", "x".repeat(30)), card("r", "x".repeat(10)), card("b", "x".repeat(12))], "r")).toBeNull();
    expect(whyGiveaway([card("a", "x".repeat(25)), card("r", "x".repeat(20))], "r")).toBeNull();
  });
  it("checks Turkish too for a short right card", () => {
    expect(whyGiveaway([card("a", "x".repeat(20), "y".repeat(30)), card("r", "x".repeat(20), "y".repeat(10))], "r")).toBe("short");
  });
  it("lets a single card pass", () => {
    expect(whyGiveaway([card("r", "x")], "r")).toBeNull();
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
