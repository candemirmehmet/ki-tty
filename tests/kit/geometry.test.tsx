// The geometry pictures: ShapeSvg, SolidSvg (the quarter turn), FoldView (fold, press, open) and NetFold, in calm mode too.
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FADE } from "../../src/ui/calm.tsx";
import { FoldView } from "../../src/play/kit/fold.tsx";
import type { FoldRun } from "../../src/play/kit/fold.tsx";
import { NetFold } from "../../src/play/kit/net-fold.tsx";
import { cubeNet } from "../../src/play/kit/net-math.ts";
import { rectangle, regularPolygon } from "../../src/play/kit/shape-math.ts";
import { ShapeSvg } from "../../src/play/kit/shape-svg.tsx";
import { SolidSvg } from "../../src/play/kit/solid-svg.tsx";
import { useWatching } from "../../src/play/kit/turn.tsx";
import { FLY_MS, SHOW_BEAT } from "../../src/play/kit/tuning.ts";
import { Stage } from "./stage.tsx";

function WatchProbe() {
  return <output data-testid="watch">{useWatching() ? "watching" : "free"}</output>;
}
const watching = () => screen.getByTestId("watch").textContent;

const CALM = "ki-tty.calm";
afterEach(() => window.localStorage.removeItem(CALM));

describe("kit ShapeSvg", () => {
  it("draws the outline with a name, and corner dots, right-angle marks, lit sides and side labels where asked", () => {
    const { container } = render(
      <Stage>
        <ShapeSvg
          points={rectangle(2, 1)}
          label={{ de: "Rechteck", tr: "dikdörtgen" }}
          dots={[0, 2]}
          marks={[1]}
          lit={[3]}
          sideLabels={["4 cm", null, null, { de: "2 cm", tr: "2 cm" }]}
        />
      </Stage>,
    );
    expect(screen.getByRole("img", { name: "Rechteck" })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-corner]")).toHaveLength(2);
    expect(container.querySelectorAll("[data-mark]")).toHaveLength(1);
    expect(container.querySelector('[data-side="3"]')).toHaveAttribute("data-lit", "true");
    expect(container.querySelector('[data-side="0"]')).toHaveAttribute("data-lit", "false");
    expect(screen.getByText("4 cm")).toBeInTheDocument();
    expect(screen.getByText("2 cm")).toBeInTheDocument();
  });

  it("without a label it is a picture only; the cutter look has no fill", () => {
    const { container } = render(
      <Stage>
        <ShapeSvg points={regularPolygon(6)} look="cutter" />
      </Stage>,
    );
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[data-outline]")).toHaveAttribute("fill", "none");
  });

  it("a dot pops in by scale, and only fades in calm mode", () => {
    const first = render(
      <Stage>
        <ShapeSvg points={rectangle(2, 1)} dots={[0]} />
      </Stage>,
    );
    expect(first.container.querySelector("[data-corner]")?.getAttribute("style") ?? "").toMatch(/scale/);
    first.unmount();
    window.localStorage.setItem(CALM, "on");
    const calm = render(
      <Stage>
        <ShapeSvg points={rectangle(2, 1)} dots={[0]} />
      </Stage>,
    );
    expect(calm.container.querySelector("[data-corner]")?.getAttribute("style") ?? "").not.toMatch(/scale/);
  });
});

describe("kit SolidSvg", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("draws hidden edges dashed: a cube has 3 of 12", () => {
    const { container } = render(
      <Stage>
        <SolidSvg kind="cube" label={{ de: "Würfel", tr: "küp" }} />
      </Stage>,
    );
    expect(screen.getByRole("img", { name: "Würfel" })).toBeInTheDocument();
    const edges = [...container.querySelectorAll("[data-edge]")];
    expect(edges).toHaveLength(12);
    const dashed = edges.filter((e) => e.getAttribute("data-hidden") === "true");
    expect(dashed).toHaveLength(3);
    for (const e of dashed) expect(e).toHaveAttribute("stroke-dasharray");
  });

  it("a quarter turn runs as a show: she watches, then onTurned, and the new face is in front", () => {
    const done = vi.fn();
    const shown = (c: HTMLElement) =>
      [...c.querySelectorAll('[data-face][data-hidden="false"]')].map((f) => f.getAttribute("data-face")).sort();
    const { container, rerender } = render(
      <Stage>
        <WatchProbe />
        <SolidSvg kind="cube" turn={0} onTurned={done} />
      </Stage>,
    );
    expect(shown(container)).toEqual(["front", "right", "top"]);
    rerender(
      <Stage>
        <WatchProbe />
        <SolidSvg kind="cube" turn={1} onTurned={done} />
      </Stage>,
    );
    expect(watching()).toBe("watching");
    act(() => vi.advanceTimersByTime(FLY_MS + 20));
    expect(done).toHaveBeenCalledTimes(1);
    expect(watching()).toBe("free");
    expect(shown(container)).toEqual(["back", "right", "top"]);
  });

  it("in calm mode a turn jumps: the new faces at once", () => {
    window.localStorage.setItem(CALM, "on");
    const done = vi.fn();
    const { container, rerender } = render(
      <Stage>
        <SolidSvg kind="cube" turn={0} onTurned={done} />
      </Stage>,
    );
    rerender(
      <Stage>
        <SolidSvg kind="cube" turn={1} onTurned={done} />
      </Stage>,
    );
    expect(container.querySelector('[data-face="back"]')).toHaveAttribute("data-hidden", "false");
    act(() => vi.advanceTimersByTime(FADE.duration * 1000 + 20));
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("curved solids draw a dashed back rim and no corners", () => {
    const { container } = render(
      <Stage>
        <SolidSvg kind="cylinder" />
      </Stage>,
    );
    expect(container.querySelectorAll("[data-edge]")).toHaveLength(0);
    expect(container.querySelector('[data-arc="back"]')).toHaveAttribute("stroke-dasharray");
  });
});

describe("kit FoldView", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const view = (run: FoldRun | null) => (
    <Stage>
      <WatchProbe />
      <FoldView width={400} height={300} line={{ axis: "vertical" }} run={run}>
        <p>Bild</p>
      </FoldView>
    </Stage>
  );
  const phase = (c: HTMLElement) => c.querySelector("[data-fold]")?.getAttribute("data-fold");

  it("folds, holds the pressed beat, opens again and then calls onDone; she watches meanwhile", () => {
    const done = vi.fn();
    const { container, rerender } = render(view(null));
    expect(phase(container)).toBe("open");
    expect(container.querySelectorAll("p")).toHaveLength(1);
    rerender(view({ key: 1, onDone: done }));
    expect(phase(container)).toBe("closing");
    expect(watching()).toBe("watching");
    // The flap is a copy she cannot reach.
    expect(container.querySelector("[data-flap]")).toHaveAttribute("aria-hidden", "true");
    act(() => vi.advanceTimersByTime(FLY_MS + 5));
    expect(phase(container)).toBe("pressed");
    act(() => vi.advanceTimersByTime(SHOW_BEAT.beat));
    expect(phase(container)).toBe("opening");
    expect(done).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(FLY_MS + 5));
    expect(phase(container)).toBe("open");
    expect(done).toHaveBeenCalledTimes(1);
    expect(watching()).toBe("free");
    expect(container.querySelector("[data-flap]")).toBeNull();
  });

  it("the flap starts flat at 0 degrees and turns over, it does not snap", () => {
    const { container, rerender } = render(view(null));
    rerender(view({ key: 1 }));
    const flap = container.querySelector<HTMLElement>("[data-flap]");
    expect(flap?.style.transform).toMatch(/, 0deg\)/);
  });

  it("steps 'fold' stays folded until an 'open' run; a new key ends the old run at once", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { container, rerender } = render(view({ key: "a", steps: "fold", onDone: first }));
    act(() => vi.advanceTimersByTime(FLY_MS + SHOW_BEAT.beat + 10));
    expect(phase(container)).toBe("folded");
    expect(first).toHaveBeenCalledTimes(1);
    rerender(view({ key: "b", steps: "open", onDone: second }));
    expect(phase(container)).toBe("opening");
    act(() => vi.advanceTimersByTime(FLY_MS + 5));
    expect(phase(container)).toBe("open");
    expect(second).toHaveBeenCalledTimes(1);
    const third = vi.fn();
    rerender(view({ key: "c", onDone: third }));
    const fourth = vi.fn();
    rerender(view({ key: "d", onDone: fourth }));
    expect(third).toHaveBeenCalledTimes(1);
  });

  it("in calm mode the folded picture fades in over the other half and the fold still ends", () => {
    window.localStorage.setItem(CALM, "on");
    const done = vi.fn();
    const { container, rerender } = render(view(null));
    rerender(view({ key: 1, onDone: done }));
    const flap = container.querySelector("[data-flap]");
    expect(flap).toHaveAttribute("data-calm", "true");
    const ms = FADE.duration * 1000;
    act(() => vi.advanceTimersByTime(ms + ms + SHOW_BEAT.beat + 20));
    expect(done).toHaveBeenCalledTimes(1);
    expect(phase(container)).toBe("open");
  });
});

describe("kit NetFold", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const cross = cubeNet([
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
    [1, 2],
  ]);

  it("nests each flap in its parent, marks folded flaps, and calls onFolded once the fold is over", () => {
    const folded = vi.fn();
    const tap = vi.fn();
    const { container, rerender } = render(
      <Stage>
        <NetFold net={cross} unit={64} folded={[]} onFaceTap={tap} faceLabel={() => ({ de: "Lasche", tr: "kapak" })} onFolded={folded} />
      </Stage>,
    );
    const f1 = container.querySelector('[data-face="f1"]');
    expect(container.querySelector('[data-face="f2"]')?.contains(f1 ?? null)).toBe(true);
    const buttons = screen.getAllByRole("button", { name: "Lasche" });
    expect(buttons).toHaveLength(6);
    for (const b of buttons) expect(parseFloat((b as HTMLElement).style.width)).toBeGreaterThanOrEqual(48);
    const f1Button = f1?.querySelector(":scope > button");
    if (!f1Button) throw new Error("f1 has no button");
    fireEvent.click(f1Button);
    expect(tap).toHaveBeenCalledWith("f1");
    rerender(
      <Stage>
        <NetFold net={cross} unit={64} folded={["f1"]} onFaceTap={tap} faceLabel={() => ({ de: "Lasche", tr: "kapak" })} onFolded={folded} />
      </Stage>,
    );
    expect(container.querySelector('[data-face="f1"]')).toHaveAttribute("data-folded", "true");
    expect(folded).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(FLY_MS + 20));
    expect(folded).toHaveBeenCalledTimes(1);
  });

  it("tappable faces: one tab stop, the arrows move it, aria-disabled during a show", () => {
    const tap = vi.fn();
    const net = (
      <Stage>
        <WatchProbe />
        <NetFold net={cross} unit={80} folded={[]} onFaceTap={tap} faceLabel={(id) => ({ de: id, tr: id })} />
      </Stage>
    );
    const { rerender } = render(net);
    const faces = screen.getAllByRole("button");
    expect(faces.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    const first = faces.find((b) => b.tabIndex === 0) as HTMLElement;
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).not.toBe(first);
    expect(screen.getAllByRole("button").filter((b) => b.tabIndex === 0)).toHaveLength(1);
    for (const b of faces) expect(b).not.toHaveAttribute("aria-disabled");
    rerender(
      <Stage>
        <WatchProbe />
        <NetFold net={cross} unit={80} folded={["f1"]} onFaceTap={tap} faceLabel={(id) => ({ de: id, tr: id })} />
      </Stage>,
    );
    expect(watching()).toBe("watching");
    for (const b of screen.getAllByRole("button")) expect(b).toHaveAttribute("aria-disabled", "true");
  });

  it("in calm mode a flap jumps and onFolded comes after the short fade", () => {
    window.localStorage.setItem(CALM, "on");
    const folded = vi.fn();
    const { rerender } = render(
      <Stage>
        <NetFold net={cross} unit={64} folded={[]} onFolded={folded} />
      </Stage>,
    );
    rerender(
      <Stage>
        <NetFold net={cross} unit={64} folded={["f1", "f3"]} onFolded={folded} />
      </Stage>,
    );
    act(() => vi.advanceTimersByTime(FADE.duration * 1000 + 20));
    expect(folded).toHaveBeenCalledTimes(1);
  });
});

