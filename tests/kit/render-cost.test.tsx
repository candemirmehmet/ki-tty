// Render cost of the kit (audit P5, P8, P10): what she does not see change must not render again.
import { act, render } from "@testing-library/react";
import { Profiler, useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClockFace, useClock } from "../../src/play/kit/clock.tsx";
import { HundredBoard } from "../../src/play/kit/hundred-board.tsx";
import { KittyPanel, useKitty, useKittyControl } from "../../src/play/kit/kitty.tsx";
import type { Kitty } from "../../src/play/kit/kitty.tsx";
import { same } from "../../src/play/kit/same.ts";
import { useLanguage } from "../../src/ui/language.tsx";
import { Stage } from "./stage.tsx";

const LINE = { de: "Hallo", tr: "Merhaba" };

describe("KI-tty's lines do not re-render the story (P5)", () => {
  it("say, setMood and a cheer leave a story using useKitty alone; the language reaches it", () => {
    let renders = 0;
    let k: Kitty | null = null;
    let setLang: ((l: "de" | "tr") => void) | null = null;
    function Story() {
      renders += 1;
      k = useKitty();
      setLang = useLanguage().setLang;
      return null;
    }
    render(
      <Stage>
        <Story />
      </Stage>,
    );
    const before = renders;
    const first = k;
    act(() => {
      k!.say(LINE, { mood: "happy" });
      k!.setMood("thinking");
      k!.react("cheer");
    });
    expect(renders, "a line, a mood and a cheer").toBe(before);
    expect(k).toBe(first);
    expect(k!.mood, "mood is read when asked").toBe("happy");
    act(() => setLang!("tr"));
    expect(renders).toBeGreaterThan(before);
    expect(k!.lang).toBe("tr");
    expect(k!.t(LINE)).toBe("Merhaba");
  });

  it("a reset clears the cheer's hearts timer: nothing renders after it (P12)", () => {
    vi.useFakeTimers();
    let commits = 0;
    let k: Kitty | null = null;
    let control: { reset(): void } | null = null;
    function Grab() {
      k = useKitty();
      control = useKittyControl();
      return null;
    }
    render(
      <Stage>
        <Profiler id="panel" onRender={() => (commits += 1)}>
          <KittyPanel />
        </Profiler>
        <Grab />
      </Stage>,
    );
    act(() => k!.react("cheer"));
    act(() => control!.reset());
    const after = commits;
    // Past the 1.9 s hearts timer, before her first blink can come (2.2 s at the earliest), which also renders.
    act(() => vi.advanceTimersByTime(2000));
    expect(commits - after).toBe(0);
    vi.useRealTimers();
  });
});

describe("same(): props that would draw the same", () => {
  it("treats fresh JSX and fresh plain objects with equal contents as the same, functions only by identity", () => {
    expect(same(<b className="x">1</b>, <b className="x">1</b>)).toBe(true);
    expect(same(<b className="x">1</b>, <b className="y">1</b>)).toBe(false);
    expect(same({ id: "a", r: 1, c: 2 }, { id: "a", r: 1, c: 2 })).toBe(true);
    expect(same({ id: "a", r: 1 }, { id: "a", r: 2 })).toBe(false);
    expect(same([1, 2], [1, 2])).toBe(true);
    expect(same(() => 1, () => 1)).toBe(false);
  });
});

describe("ClockFace sweeps without re-rendering the face each frame (P8)", () => {
  let now = 0;
  let frames: FrameRequestCallback[] = [];
  beforeEach(() => {
    now = 0;
    frames = [];
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      frames.push(cb);
      return frames.length;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("a 1 s sweep moves the hand on every frame while the face renders only at its start and end", () => {
    let faceRenders = 0;
    // useClock() gets a new geometry object on every render of the face, so this counts the face's renders.
    function Probe() {
      useClock();
      faceRenders += 1;
      return null;
    }
    const labels = { face: { de: "Uhr", tr: "Saat" } };
    const done = vi.fn();
    const { container, rerender } = render(
      <Stage>
        <ClockFace size={200} value={0} labels={labels}>
          <Probe />
        </ClockFace>
      </Stage>,
    );
    const before = faceRenders;
    rerender(
      <Stage>
        <ClockFace size={200} value={30} labels={labels} sweep={{ key: 1, from: 0, ms: 1000, onDone: done }}>
          <Probe />
        </ClockFace>
      </Stage>,
    );
    const hand = () => container.querySelector(".pl-clock-svg")?.innerHTML ?? "";
    const seen = new Set<string>();
    for (let i = 1; i <= 20 && frames.length > 0; i++) {
      now = i * 50;
      const run = frames;
      frames = [];
      act(() => run.forEach((cb) => cb(now)));
      seen.add(hand());
    }
    expect(done).toHaveBeenCalledTimes(1);
    expect(seen.size, "the hand drawing changed frame by frame").toBeGreaterThan(10);
    // The new props, the sweep's start (watch, turning) and its end: a handful, not one per frame.
    expect(faceRenders - before).toBeLessThanOrEqual(6);
  });
});

describe("HundredBoard paints without re-rendering its 100 cells (P10)", () => {
  it("a 10-cell paint show commits quickly; measured, not asserted against a number", async () => {
    vi.useFakeTimers();
    let ms = 0;
    let commits = 0;
    const layer = { id: "p", cells: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], look: "fill" as const, color: "#ffd23f", state: { de: "bunt", tr: "boyalı" } };
    const label = { de: "Hundertertafel", tr: "Yüzlük tablo" };
    function Board({ paint }: { paint: boolean }) {
      const onTap = useRef(() => {}).current;
      return (
        <Profiler
          id="hb"
          onRender={(_id, phase, actual) => {
            if (phase === "update") {
              ms += actual;
              commits += 1;
            }
          }}
        >
          <HundredBoard pitch={48} label={label} layers={paint ? [layer] : []} onTap={onTap} paint={paint ? { key: 1, layer: "p", cells: layer.cells } : null} />
        </Profiler>
      );
    }
    const { container, rerender } = render(
      <Stage>
        <Board paint={false} />
      </Stage>,
    );
    rerender(
      <Stage>
        <Board paint />
      </Stage>,
    );
    for (let i = 0; i < 12; i++) act(() => vi.advanceTimersByTime(60));
    expect(container.querySelectorAll(".pl-grid-tap")).toHaveLength(100);
    // The figure for kit-notes.md: run with KIT_MEASURE=1.
    if (process.env.KIT_MEASURE) console.log(`[measure] HundredBoard paint: ${commits} commits, ${ms.toFixed(1)} ms React time`);
    expect(commits).toBeGreaterThan(5);
    vi.useRealTimers();
  });
});
