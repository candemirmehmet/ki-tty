// The kit's button labels for check, done and the verdict pair (D6, D13), and the legible unit "l".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KIT } from "../../src/play/kit/text.ts";

describe("KIT labels", () => {
  it("has Prüfen and Fertig in both languages", () => {
    expect(KIT.check).toEqual({ de: "Prüfen", tr: "Kontrol et" });
    expect(KIT.done).toEqual({ de: "Fertig", tr: "Bitti" });
  });

  it("has the one verdict pair every claim uses", () => {
    expect(KIT.yes).toEqual({ de: "Ja, das stimmt", tr: "Evet, doğru" });
    expect(KIT.no).toEqual({ de: "Nein, es ist anders", tr: "Hayır, farklı" });
  });
});

describe(".pl-unit", () => {
  const css = readFileSync(new URL("../../src/play/kit/play.css", import.meta.url), "utf8");
  const rule = /\.pl-unit\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";

  it("draws the unit in a serif face, so 1 l never reads as 11 in Nunito", () => {
    expect(rule).toMatch(/font-family:[^;]*serif/);
  });

  it("keeps the unit upright and in the line's size and weight", () => {
    expect(rule).toMatch(/font-style:\s*normal/);
    expect(rule).not.toMatch(/font-size/);
  });
});
