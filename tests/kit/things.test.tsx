// The shared everyday things (kit/things.tsx): one look and one name for every measuring story.
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { THING_IDS, THING_NAME, ThingPic, smallGlass } from "../../src/play/kit/things.tsx";
import type { ThingId } from "../../src/play/kit/things.tsx";

const NEEDED: readonly ThingId[] = [
  "pencil", "crayon", "eraser", "book", "clip", "finger", "hand", "step", "door", "bed", "ant", "banana", "way",
  "apple", "chocolate", "flour", "watermelon", "schoolbag", "car", "elephant",
  "milk", "glass", "teaGlass", "bottle", "jug", "bucket", "bathtub", "spoon", "bowl", "cup", "vase",
  "tin", "ball", "box", "cornet", "sugar", "tent",
  // units: the thing pool of the units story.
  "beetle", "rice", "classroom", "pool", "train", "cat", "toothbrush", "film", "moon", "tissue",
];

function svgOf(thing: ThingId, props: { size?: number; lang?: "de" | "tr" } = {}) {
  const { container } = render(<ThingPic thing={thing} {...props} />);
  const svg = container.querySelector("svg");
  if (!svg) throw new Error(`no svg for ${thing}`);
  return svg;
}

describe("kit things", () => {
  it("has every thing the measuring stories ask for", () => {
    for (const id of NEEDED) expect(THING_IDS).toContain(id);
  });

  it("names every thing in both languages, in the repo's spelling", () => {
    for (const id of THING_IDS) {
      const { de, tr } = THING_NAME[id];
      expect(de.length, id).toBeGreaterThan(1);
      expect(tr.length, id).toBeGreaterThan(1);
      expect(`${de} ${tr}`, id).not.toMatch(/[ß\u2013\u2014]/);
    }
  });

  it("draws every thing with its longer side at the asked size, 110 px by default", () => {
    for (const id of THING_IDS) {
      for (const size of [undefined, 64]) {
        const svg = svgOf(id, size === undefined ? {} : { size });
        const w = Number(svg.getAttribute("width"));
        const h = Number(svg.getAttribute("height"));
        expect(Math.max(w, h), id).toBe(size ?? 110);
        expect(Math.min(w, h), id).toBeGreaterThan(0);
        expect(svg.childElementCount, id).toBeGreaterThan(0);
      }
    }
  });

  it("is hidden from screen readers by default: the Piece or Spot around it carries the name", () => {
    const svg = svgOf("pencil");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("role")).toBeNull();
  });

  it("names itself in her language when it stands alone", () => {
    const de = svgOf("milk", { lang: "de" });
    expect(de.getAttribute("role")).toBe("img");
    expect(de.getAttribute("aria-label")).toBe(THING_NAME.milk.de);
    expect(de.getAttribute("aria-hidden")).toBeNull();
    expect(svgOf("milk", { lang: "tr" }).getAttribute("aria-label")).toBe(THING_NAME.milk.tr);
  });

  it("keeps SVG ids unique, so two things on one board never share a gradient", () => {
    const { container } = render(
      <>
        {THING_IDS.map((id) => (
          <ThingPic key={id} thing={id} />
        ))}
        <ThingPic thing="ball" />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives the small glass of each language: a glass in German, a çay bardağı in Turkish", () => {
    expect(smallGlass("de")).toBe("glass");
    expect(smallGlass("tr")).toBe("teaGlass");
    expect(THING_NAME.teaGlass.tr).toBe("Çay bardağı");
  });
});
