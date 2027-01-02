// The measuring parts: the ruler look of NumberLine, LevelGauge, SlidePiece and EstimateCard.
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PickPlace, Piece } from "../../src/play/kit/drag.tsx";
import { EstimateCard } from "../../src/play/kit/estimate-card.tsx";
import { LevelGauge } from "../../src/play/kit/level-gauge.tsx";
import { NumberLine } from "../../src/play/kit/number-line.tsx";
import { SlidePiece } from "../../src/play/kit/slide-piece.tsx";
import { sfx } from "../../src/play/kit/sound.ts";
import { useWatch } from "../../src/play/kit/turn.tsx";
import { Stage } from "./stage.tsx";

const bi = (de: string) => ({ de, tr: de });

function Watching({ on, children }: { on: boolean; children: ReactNode }) {
  useWatch(on);
  return <>{children}</>;
}

beforeEach(() => {
  for (const k of ["tap", "pickUp", "place", "lookAgain"] as const) vi.spyOn(sfx, k).mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("kit NumberLine, ruler look", () => {
  const ruler = (extra: Partial<Parameters<typeof NumberLine>[0]> = {}) =>
    render(
      <Stage>
        <NumberLine look="ruler" sub={10} view={{ from: 0, to: 200, step: 10 }} width={660} label={bi("Lineal")} name={(v) => bi(`${v / 10} Zentimeter`)} format={(v) => String(v / 10)} {...extra} />
      </Stage>,
    );

  it("draws a ruler body, a number on every cm and the mm between", () => {
    const { container } = ruler();
    expect(container.querySelector(".pl-nl-body")).not.toBeNull();
    const labels = [...container.querySelectorAll("text")].map((t) => t.textContent);
    expect(labels).toEqual(Array.from({ length: 21 }, (_, i) => String(i)));
    // 21 cm ticks and 9 mm between each pair: 201 marks.
    expect(container.querySelectorAll("line[data-size]")).toHaveLength(201);
    expect(container.querySelector(".pl-nl")).toHaveStyle({ height: "110px" });
  });
  it("cm ticks are targets with the NumberLine rules: one tab stop, 48 px, staggered rows", () => {
    const onTick = vi.fn();
    ruler({ onTick });
    const ticks = screen.getAllByRole("button");
    expect(ticks).toHaveLength(21);
    expect(ticks.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    for (const b of ticks) {
      expect(parseFloat(b.style.width)).toBeGreaterThanOrEqual(48);
      expect(parseFloat(b.style.height)).toBeGreaterThanOrEqual(48);
    }
    fireEvent.click(screen.getByRole("button", { name: "12 Zentimeter" }));
    expect(onTick).toHaveBeenCalledWith(120);
  });
  it("the mm zoom is a finer view of the same ruler: 11 mm ticks, numbers at the cm ends", () => {
    const { container } = render(
      <Stage>
        <NumberLine look="ruler" view={{ from: 30, to: 40, step: 1 }} width={660} label={bi("Lineal")} name={(v) => bi(`${v} Millimeter`)} format={(v) => String(v / 10)} onTick={() => {}} />
      </Stage>,
    );
    expect(screen.getAllByRole("button")).toHaveLength(11);
    expect([...container.querySelectorAll("text")].map((t) => t.textContent)).toEqual(["3", "4"]);
    expect(container.querySelectorAll('line[data-size="mid"]')).toHaveLength(1);
  });
});

describe("kit NumberLine, default look", () => {
  it("draws the old line: no ruler body, long ticks 28 px, short ticks 16 px", () => {
    const { container } = render(
      <Stage>
        <NumberLine view={{ from: 0, to: 20, step: 1 }} width={660} label={bi("Zahlenstrahl")} name={(v) => bi(String(v))} />
      </Stage>,
    );
    expect(container.querySelector(".pl-nl-body")).toBeNull();
    const ticks = [...container.querySelectorAll("line")].filter((l) => l.getAttribute("x1") === l.getAttribute("x2"));
    const len = (l: Element | undefined) => Number(l?.getAttribute("y2")) - Number(l?.getAttribute("y1"));
    expect(ticks).toHaveLength(21);
    expect(len(ticks[0])).toBe(28);
    expect(len(ticks[1])).toBe(16);
    expect(len(ticks[10])).toBe(28);
  });
});

describe("kit LevelGauge (the measuring jug)", () => {
  it("is a picture named with its amount; the level follows the prop", () => {
    const props = { view: { from: 0, to: 10, step: 1 }, label: bi("Messbecher"), name: (n: number) => bi(`${n} Deziliter`) };
    const { rerender, container } = render(
      <Stage>
        <LevelGauge {...props} level={3} />
      </Stage>,
    );
    expect(screen.getByRole("img", { name: "Messbecher, 3 Deziliter" })).toBeInTheDocument();
    expect(container.querySelectorAll("line[data-size]")).toHaveLength(11);
    rerender(
      <Stage>
        <LevelGauge {...props} level={7} arrow={5} />
      </Stage>,
    );
    expect(screen.getByRole("img", { name: "Messbecher, 7 Deziliter" })).toBeInTheDocument();
    expect(container.querySelector(".pl-gauge-arrow")).not.toBeNull();
  });
  it("with onTap it is one button under the tap rule", () => {
    const onTap = vi.fn();
    const props = { view: { from: 0, to: 10, step: 1 }, label: bi("Messbecher"), name: (n: number) => bi(`${n} Deziliter`), level: 4, onTap };
    const { rerender } = render(
      <Stage>
        <LevelGauge {...props} />
      </Stage>,
    );
    const jug = screen.getByRole("button", { name: "Messbecher, 4 Deziliter" });
    expect(parseFloat(jug.style.width)).toBeGreaterThanOrEqual(48);
    fireEvent.click(jug);
    expect(onTap).toHaveBeenCalledTimes(1);
    rerender(
      <Stage>
        <LevelGauge {...props} locked />
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Messbecher, 4 Deziliter" }));
    expect(onTap).toHaveBeenCalledTimes(1);
  });
});

describe("kit LevelGauge, two on one board and as a drop place", () => {
  const props = { view: { from: 0, to: 10, step: 1 }, label: bi("Messbecher"), name: (n: number) => bi(`${n} Deziliter`) };

  it("two identical jugs each clip their liquid with their own id", () => {
    const { container } = render(
      <Stage>
        <LevelGauge {...props} level={2} />
        <LevelGauge {...props} level={3} />
      </Stage>,
    );
    const ids = [...container.querySelectorAll("clipPath")].map((c) => c.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    const uses = [...container.querySelectorAll("g[clip-path]")].map((g) => g.getAttribute("clip-path"));
    expect(uses).toEqual(ids.map((id) => `url(#${id})`));
  });

  it("with `spot` it is a Spot: a piece poured on it reaches onPlace, a tap with nothing held runs onClick", () => {
    const onPlace = vi.fn(() => true);
    const onClick = vi.fn();
    render(
      <Stage>
        <PickPlace onPlace={onPlace}>
          <Piece id="glass" label={bi("Glas")}>
            <span>Glas</span>
          </Piece>
          <LevelGauge {...props} level={4} spot={{ id: "jug", onClick }} />
        </PickPlace>
      </Stage>,
    );
    const jug = screen.getByRole("button", { name: "Messbecher, 4 Deziliter" });
    expect(jug).toHaveAttribute("data-open", "true");
    fireEvent.click(jug);
    expect(onClick).toHaveBeenCalledTimes(1);
    // The one open place: a tap on the piece pours it at once.
    fireEvent.click(screen.getByRole("button", { name: "Glas" }));
    expect(onPlace).toHaveBeenCalledWith("glass", "jug");
  });

  it("a closed spot takes nothing and shows no open ring", () => {
    render(
      <Stage>
        <PickPlace onPlace={() => true}>
          <LevelGauge {...props} level={0} spot={{ id: "jug", accepts: false }} />
        </PickPlace>
      </Stage>,
    );
    expect(screen.getByRole("button", { name: "Messbecher, 0 Deziliter" })).toHaveAttribute("data-open", "false");
  });
});

describe("kit SlidePiece", () => {
  const view = { from: 0, to: 200, step: 10 };
  const piece = (extra: Partial<Parameters<typeof SlidePiece>[0]> = {}, watching = false) => {
    const onMove = vi.fn();
    render(
      <Stage>
        <Watching on={watching}>
          <SlidePiece view={view} at={20} span={70} width={660} label={bi("Wachsstift")} valueText={(v) => bi(`bei ${v / 10}`)} onMove={onMove} {...extra}>
            <span>Stift</span>
          </SlidePiece>
        </Watching>
      </Stage>,
    );
    return { onMove, el: screen.getByRole("slider", { name: "Wachsstift" }) };
  };

  it("one tab stop, a slider with its value, at least 48 px", () => {
    const { el } = piece();
    expect(el.tabIndex).toBe(0);
    expect(el).toHaveAttribute("aria-valuenow", "20");
    expect(el).toHaveAttribute("aria-valuetext", "bei 2");
    expect(el).toHaveAttribute("aria-valuemin", "0");
    expect(el).toHaveAttribute("aria-valuemax", "130");
    expect(parseFloat(el.style.height)).toBeGreaterThanOrEqual(48);
  });
  it("arrows move it tick by tick, Home and End to the ends of its range", () => {
    const { el, onMove } = piece();
    fireEvent.keyDown(el, { key: "ArrowLeft" });
    expect(onMove).toHaveBeenLastCalledWith(10);
    fireEvent.keyDown(el, { key: "ArrowRight" });
    expect(onMove).toHaveBeenLastCalledWith(30);
    fireEvent.keyDown(el, { key: "Home" });
    expect(onMove).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(el, { key: "End" });
    expect(onMove).toHaveBeenLastCalledWith(130);
  });
  it("a drag along the axis snaps to the nearest tick", () => {
    const { el, onMove } = piece();
    // 660 px over 20 gaps: 30.6 px a tick; 64 px is about two ticks.
    fireEvent.pointerDown(el, { clientX: 100, clientY: 10, pointerId: 1, button: 0 });
    fireEvent.pointerMove(el, { clientX: 164, clientY: 80, pointerId: 1 });
    fireEvent.pointerUp(el, { clientX: 164, clientY: 80, pointerId: 1 });
    expect(onMove).toHaveBeenCalledWith(40);
    expect(sfx.place).toHaveBeenCalled();
  });
  it("locked or during a show it stays put", () => {
    const a = piece({ locked: true });
    fireEvent.keyDown(a.el, { key: "ArrowRight" });
    expect(a.onMove).not.toHaveBeenCalled();
    expect(a.el).toHaveAttribute("aria-disabled", "true");
  });
  it("during a show it stays put too", () => {
    const b = piece({}, true);
    fireEvent.keyDown(b.el, { key: "ArrowRight" });
    fireEvent.pointerDown(b.el, { clientX: 100, pointerId: 1, button: 0 });
    fireEvent.pointerMove(b.el, { clientX: 200, pointerId: 1 });
    fireEvent.pointerUp(b.el, { clientX: 200, pointerId: 1 });
    expect(b.onMove).not.toHaveBeenCalled();
  });
  it("a slider element, not a button with a slider role", () => {
    const { el } = piece();
    expect(el.tagName).not.toBe("BUTTON");
  });
  it("a locked piece with onTap: one tap gives the help once", () => {
    const onTap = vi.fn();
    const { el } = piece({ locked: true, onTap });
    fireEvent.pointerDown(el, { clientX: 100, pointerId: 1, button: 0 });
    fireEvent.pointerUp(el, { clientX: 100, pointerId: 1 });
    fireEvent.click(el);
    expect(sfx.lookAgain).toHaveBeenCalledTimes(1);
    expect(onTap).not.toHaveBeenCalled();
  });
  it("during a show, one tap with onTap nudges once", () => {
    const onTap = vi.fn();
    const { el } = piece({ onTap }, true);
    fireEvent.pointerDown(el, { clientX: 100, pointerId: 1, button: 0 });
    fireEvent.pointerUp(el, { clientX: 100, pointerId: 1 });
    fireEvent.click(el);
    expect(sfx.tap).toHaveBeenCalledTimes(1);
    expect(onTap).not.toHaveBeenCalled();
  });
  it("Enter and Space tap it; an arrow at the end of its range plays no sound", () => {
    const onTap = vi.fn();
    const { el, onMove } = piece({ onTap, at: 0 });
    fireEvent.keyDown(el, { key: "Enter" });
    fireEvent.keyDown(el, { key: " " });
    expect(onTap).toHaveBeenCalledTimes(2);
    vi.mocked(sfx.tap).mockClear();
    fireEvent.keyDown(el, { key: "ArrowLeft" });
    expect(sfx.tap).not.toHaveBeenCalled();
    expect(onMove).not.toHaveBeenCalled();
  });
  it("a tap without a drag calls onTap", () => {
    const onTap = vi.fn();
    const { el, onMove } = piece({ onTap });
    fireEvent.click(el);
    expect(onTap).toHaveBeenCalledTimes(1);
    expect(onMove).not.toHaveBeenCalled();
  });
});

describe("kit EstimateCard", () => {
  it("shows geschätzt beside gemessen, the same look for both, never a verdict", () => {
    const { container, rerender } = render(
      <Stage>
        <EstimateCard estimate={{ text: bi("8 dl"), name: bi("8 Deziliter") }} measured={null} />
      </Stage>,
    );
    expect(screen.getByRole("group", { name: "geschätzt 8 Deziliter" })).toBeInTheDocument();
    expect(screen.getByText("?")).toBeInTheDocument();
    rerender(
      <Stage>
        <EstimateCard estimate={{ text: bi("8 dl"), name: bi("8 Deziliter") }} measured={{ text: bi("6 dl"), name: bi("6 Deziliter") }} />
      </Stage>,
    );
    expect(screen.getByRole("group", { name: "geschätzt 8 Deziliter, gemessen 6 Deziliter" })).toBeInTheDocument();
    const boxes = container.querySelectorAll(".pl-est-box");
    expect(boxes).toHaveLength(2);
    expect(boxes[0]?.className).toBe(boxes[1]?.className);
    expect(container.querySelector("button")).toBeNull();
    expect(container.innerHTML).not.toMatch(/data-right|data-wrong|✓|✗/);
  });
});
