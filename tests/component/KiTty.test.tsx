// Task 0016: KI-tty as layered SVG with six moods and three cats (D1: peach, calico, lavender), chosen
// by the `cat` and `mood` props; alive outside calm mode (blink, breathing), still in calm mode with a
// fade on a mood change (ADR-0018). Nothing comes from prototype/.
import { act, cleanup, render, screen } from "@testing-library/react";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CalmModeProvider } from "../../src/ui/calm.tsx";
import { CATS, KiTty, MOODS } from "../../src/ui/KiTty.tsx";
import type { CatId } from "../../src/ui/KiTty.tsx";
import type { Mood } from "../../src/schemas/story.ts";
import { stubReducedMotion } from "./shell-fixture.ts";

const root = resolve(import.meta.dirname, "../..");

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

function draw(cat: CatId, mood: Mood, calm = false) {
  stubReducedMotion(calm);
  return render(
    <CalmModeProvider>
      <KiTty cat={cat} mood={mood} />
    </CalmModeProvider>,
  );
}
const kitty = () => screen.getByRole("img", { name: "KI-tty" });
const layers = () => [...kitty().querySelectorAll("[data-layer]")];
const part = (name: string) => {
  const found = kitty().querySelectorAll(`[data-part="${name}"]`);
  expect(found, `one ${name} part`).toHaveLength(1);
  return found[0]!;
};
const pause = (ms: number) => act(() => new Promise((done) => setTimeout(done, ms)));

// The drawing alone, still: in calm mode nothing moves, so the markup of a mood is stable.
function still(cat: CatId, mood: Mood): string {
  const { unmount } = draw(cat, mood, true);
  const svg = kitty().querySelector("svg")?.outerHTML ?? "";
  unmount();
  return svg;
}

describe("KI-tty's drawing", () => {
  it("has the three D1 cats and the six moods of SPEC section 8", () => {
    expect(CATS).toEqual(["peach", "calico", "lavender"]);
    expect(MOODS).toEqual(["curious", "thinking", "confused", "happy", "proud", "sleepy"]);
  });

  describe.each(CATS)("the %s cat", (cat) => {
    it.each(MOODS)("draws %s as layered SVG, chosen by the props", (mood) => {
      draw(cat, mood);
      const img = kitty();
      expect(img).toHaveAttribute("data-cat", cat);
      expect(img).toHaveAttribute("data-mood", mood);
      const svg = img.querySelector("svg");
      expect(svg).not.toBeNull();
      expect(svg).toHaveAttribute("aria-hidden", "true");
      for (const name of ["tail", "body", "head", "face"]) expect(part(name).tagName.toLowerCase()).toBe("g");
      // The drawing carries no words: every text she reads comes from data.
      expect(img.textContent).toBe("");
      expect(img.querySelector("text")).toBeNull();
    });

    it("draws each mood differently", () => {
      const drawings = MOODS.map((mood) => still(cat, mood));
      expect(new Set(drawings).size).toBe(MOODS.length);
    });
  });

  it.each(MOODS)("in the %s mood each cat is its own drawing", (mood) => {
    const drawings = CATS.map((cat) => still(cat, mood));
    expect(new Set(drawings).size).toBe(CATS.length);
  });

  it("changes mood and cat when the props change", () => {
    stubReducedMotion(false);
    const { rerender } = render(<CalmModeProvider><KiTty cat="peach" mood="curious" /></CalmModeProvider>);
    rerender(<CalmModeProvider><KiTty cat="lavender" mood="sleepy" /></CalmModeProvider>);
    expect(kitty()).toHaveAttribute("data-cat", "lavender");
    expect(kitty()).toHaveAttribute("data-mood", "sleepy");
  });
});

describe("KI-tty is alive outside calm mode", () => {
  it("breathes: her body moves while nothing else happens", async () => {
    draw("peach", "curious");
    const body = part("body");
    const seen = new Set<string | null>();
    for (let i = 0; i < 8; i++) {
      await pause(50);
      seen.add(body.getAttribute("style"));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it.each(CATS)("the %s cat blinks: her eyes close for a moment and open again, again and again", (cat) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    draw(cat, "curious");
    const eyes = () => part("eyes").getAttribute("data-blink");
    expect(eyes()).toBe("open");
    const states: string[] = [];
    for (let t = 0; t < 12_000; t += 10) {
      act(() => vi.advanceTimersByTime(10));
      const now = eyes() ?? "";
      if (states.at(-1) !== now) states.push(now);
    }
    expect(states.filter((s) => s === "closed").length).toBeGreaterThanOrEqual(2);
    expect(states.at(-1) === "open" || states.at(-2) === "open").toBe(true);
    expect(states.every((s) => s === "open" || s === "closed")).toBe(true);
  });

  // Review blocker (fix round 1): a static x next to keyframed values took the looping transition too,
  // so outside calm mode the "z" and "?" signs slid in from the left edge on every loop.
  const across = (el: Element) => {
    let x = 0;
    for (let node: Element | null = el; node && node.tagName.toLowerCase() !== "svg"; node = node.parentElement) {
      x += Number(/translateX\((-?[\d.]+)px\)/.exec((node as SVGElement).style?.transform ?? "")?.[1] ?? 0);
      x += Number(/translate\(\s*(-?[\d.]+)/.exec(node.getAttribute("transform") ?? "")?.[1] ?? 0);
    }
    return Math.round(x * 100) / 100;
  };
  // The signs found by their drawing, not by a marker the fix adds: the three "z" paths, the "?" path.
  const signs = (mood: "sleepy" | "confused") =>
    [...kitty().querySelectorAll(mood === "sleepy" ? 'path[d^="M0 0 H"]' : 'path[d^="M-7 -10 C"]')];

  describe.each(CATS)("the %s cat", (cat) => {
    it.each(["sleepy", "confused"] as const)("keeps her %s signs in their place across her head: only y, opacity and rotate move", async (mood) => {
      draw(cat, mood, true);
      const place = signs(mood).map(across);
      cleanup();
      expect(place).toHaveLength(mood === "sleepy" ? 3 : 1);
      expect(place.every((x) => x > 100)).toBe(true); // by her right ear, never at the left edge
      draw(cat, mood);
      const moving = signs(mood);
      expect(moving).toHaveLength(place.length);
      for (let i = 0; i < 12; i++) {
        await pause(50);
        expect(moving.map(across)).toEqual(place);
      }
    });
  });

  it("a mood change outside calm mode keeps one drawing (no crossfade)", () => {
    stubReducedMotion(false);
    const { rerender } = render(<CalmModeProvider><KiTty cat="calico" mood="curious" /></CalmModeProvider>);
    rerender(<CalmModeProvider><KiTty cat="calico" mood="happy" /></CalmModeProvider>);
    expect(layers()).toHaveLength(1);
  });
});

describe("in calm mode", () => {
  it.each(CATS)("the %s cat runs no idle animation: nothing changes over time", async (cat) => {
    draw(cat, "curious", true);
    const snapshot = () => kitty().outerHTML;
    const first = snapshot();
    for (let i = 0; i < 6; i++) {
      await pause(50);
      expect(snapshot()).toBe(first);
    }
  });

  it("she never blinks", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    draw("peach", "curious", true);
    for (let t = 0; t < 30_000; t += 100) {
      act(() => vi.advanceTimersByTime(100));
      expect(part("eyes").getAttribute("data-blink")).toBe("open");
    }
  });

  it("a mood change is a fade: the new drawing starts from opacity 0 only, and the old one fades out", async () => {
    stubReducedMotion(true);
    const { rerender } = render(<CalmModeProvider><KiTty cat="lavender" mood="curious" /></CalmModeProvider>);
    expect(layers()).toHaveLength(1);
    rerender(<CalmModeProvider><KiTty cat="lavender" mood="proud" /></CalmModeProvider>);
    const during = layers();
    expect(during.map((l) => l.getAttribute("data-mood"))).toEqual(["curious", "proud"]);
    expect(during[1]).toHaveAttribute("style", "opacity: 0;");
    // Only opacity ever moves on a layer: no slide, no scale, no spring.
    for (const layer of during) expect(layer.getAttribute("style") ?? "").not.toMatch(/transform|translate|scale|rotate/);
    await pause(800);
    expect(layers().map((l) => l.getAttribute("data-mood"))).toEqual(["proud"]);
    expect(kitty()).toHaveAttribute("data-mood", "proud");
  });
});

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

describe("src/", () => {
  const fromPrototype = /(?:\bfrom\s*|\bimport\s*\(?\s*)["'][^"']*\bprototype\b/;

  it("the search would find an import from prototype/", () => {
    expect(fromPrototype.test('import { KiTty } from "../../prototype/src/KiTty";')).toBe(true);
    expect(fromPrototype.test('const c = await import("../prototype/src/d1/cats.tsx");')).toBe(true);
    expect(fromPrototype.test('import "../prototype/src/styles.css";')).toBe(true);
    expect(fromPrototype.test('import { KiTty } from "./KiTty.tsx";')).toBe(false);
  });

  it("imports nothing from prototype/", () => {
    const found = filesUnder(join(root, "src"))
      .filter((file) => fromPrototype.test(readFileSync(file, "utf8")))
      .map((file) => relative(root, file));
    expect(found).toEqual([]);
  });
});
