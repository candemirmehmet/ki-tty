// The money pictures (kit/art.tsx): a coin can leave its unit word off for a question whose answer is the unit.
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MoneyPic } from "../../src/play/kit/art.tsx";
import { pieceFromKey } from "../../src/play/kit/index.ts";

function textOf(lang: "de" | "tr", key: string, numberOnly?: boolean): string {
  const piece = pieceFromKey(key);
  if (!piece) throw new Error(`no piece ${key}`);
  const { container } = render(<MoneyPic lang={lang} piece={piece} numberOnly={numberOnly} />);
  return Array.from(container.querySelectorAll("text"), (t) => t.textContent ?? "").join(" ");
}

describe("kit MoneyPic numberOnly", () => {
  it("a coin says its number and unit like the real one by default", () => {
    expect(textOf("tr", "c50")).toBe("50 kuruş");
    expect(textOf("tr", "c100")).toBe("1 TL");
    expect(textOf("de", "c500")).toBe("5 Fr.");
    expect(textOf("de", "c20")).toBe("20");
  });

  it("numberOnly leaves the unit word off", () => {
    expect(textOf("tr", "c50", true)).toBe("50");
    expect(textOf("tr", "c100", true)).toBe("1");
    expect(textOf("de", "c500", true)).toBe("5");
    expect(textOf("de", "c20", true)).toBe("20");
  });
});
