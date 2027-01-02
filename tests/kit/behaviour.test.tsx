// The kit's behaviour pieces from the 2026-12-29 audit: Weiter, the back pill, the tap rule for story buttons, her
// wrong pick, one sound per moment, focus recovery, the language switch, misses and pool options.
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFocusRecovery } from "../../src/play/kit/focus.ts";
import { useLangChange } from "../../src/play/kit/lang-change.ts";
import { celebrate, useKitty } from "../../src/play/kit/kitty.tsx";
import type { Kitty } from "../../src/play/kit/kitty.tsx";
import { afterMisses, poolOptions, useMisses } from "../../src/play/kit/practice.ts";
import { setSoundEnabled, sfx } from "../../src/play/kit/sound.ts";
import { MotionTapButton, TapButton } from "../../src/play/kit/targets.tsx";
import { useWatch } from "../../src/play/kit/turn.tsx";
import { MISS_HELP_AT, SECOND_TAP_MS, WRONG_PICK } from "../../src/play/kit/tuning.ts";
import { BackPill, NextButton, StartButton } from "../../src/play/kit/ui.tsx";
import { useLanguage } from "../../src/ui/language.tsx";
import { Stage } from "./stage.tsx";

function Watching({ on, children }: { on: boolean; children: ReactNode }) {
  useWatch(on);
  return <>{children}</>;
}

describe("kit NextButton (B3)", () => {
  beforeEach(() => vi.spyOn(sfx, "tap"));
  afterEach(() => vi.restoreAllMocks());

  it("reads Weiter, is the hand's target, and is locked while KI-tty shows something", () => {
    const go = vi.fn();
    const { rerender } = render(
      <Stage>
        <Watching on>
          <NextButton onClick={go} />
        </Watching>
      </Stage>,
    );
    const b = screen.getByRole("button", { name: "Weiter ▶" });
    expect(b).toHaveAttribute("data-guide", "tap");
    expect(b).not.toHaveAttribute("data-pop");
    expect(b).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(b);
    expect(go).not.toHaveBeenCalled();
    // The nudge is a tap sound of its own.
    expect(sfx.tap).toHaveBeenCalledTimes(1);
    rerender(
      <Stage>
        <Watching on={false}>
          <NextButton onClick={go} />
        </Watching>
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Weiter ▶" }));
    expect(go).toHaveBeenCalledTimes(1);
    expect(sfx.tap).toHaveBeenCalledTimes(2);
  });

  it("guide={false} leaves the hand off; StartButton is always the hand's target", () => {
    render(
      <Stage>
        <NextButton guide={false} onClick={() => {}} />
        <StartButton onClick={() => {}} />
      </Stage>,
    );
    expect(screen.getByRole("button", { name: "Weiter ▶" })).not.toHaveAttribute("data-guide");
    expect(screen.getByRole("button", { name: /Los geht/ })).toHaveAttribute("data-guide", "tap");
  });
});

describe("kit BackPill (B4)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows ◀ Zurück like the story pills, turns the page and is never locked by a show", () => {
    vi.spyOn(sfx, "page");
    const back = vi.fn();
    render(
      <Stage>
        <Watching on>
          <BackPill onClick={back} />
        </Watching>
      </Stage>,
    );
    const b = screen.getByRole("button", { name: "Zurück" });
    expect(b).toHaveTextContent("◀ Zurück");
    expect(b).toHaveClass("pl-back-pill");
    fireEvent.click(b);
    expect(back).toHaveBeenCalledTimes(1);
    expect(sfx.page).toHaveBeenCalledTimes(1);
  });
});

describe("kit TapButton (B6)", () => {
  beforeEach(() => {
    vi.spyOn(sfx, "tap");
    vi.spyOn(sfx, "lookAgain");
  });
  afterEach(() => vi.restoreAllMocks());

  it("during a show a tap does nothing; after it, the tap sound and onClick; notYet answers with the help", () => {
    const go = vi.fn();
    const { rerender } = render(
      <Stage>
        <Watching on>
          <TapButton className="mine" onClick={go}>
            seg
          </TapButton>
        </Watching>
      </Stage>,
    );
    const b = screen.getByRole("button", { name: "seg" });
    expect(b).toHaveAttribute("aria-disabled", "true");
    expect(b).toHaveClass("mine");
    fireEvent.click(b);
    expect(go).not.toHaveBeenCalled();
    // The nudge is a tap sound of its own.
    expect(sfx.tap).toHaveBeenCalledTimes(1);
    rerender(
      <Stage>
        <Watching on={false}>
          <TapButton className="mine" onClick={go}>
            seg
          </TapButton>
          <TapButton notYet onClick={go}>
            later
          </TapButton>
        </Watching>
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "seg" }));
    expect(go).toHaveBeenCalledTimes(1);
    expect(sfx.tap).toHaveBeenCalledTimes(2);
    // A tap of its own, not the second click of a double tap.
    const now = vi.spyOn(performance, "now").mockReturnValue(performance.now() + SECOND_TAP_MS);
    fireEvent.click(screen.getByRole("button", { name: "later" }));
    now.mockRestore();
    expect(go).toHaveBeenCalledTimes(1);
    expect(sfx.lookAgain).toHaveBeenCalledTimes(1);
  });

  it("the second click of a double tap, on a not-yet button that took the choice's place, says nothing", () => {
    const go = vi.fn();
    render(
      <Stage>
        <TapButton onClick={go}>pick</TapButton>
        <TapButton notYet onClick={go}>
          later
        </TapButton>
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "pick" }));
    fireEvent.click(screen.getByRole("button", { name: "later" }));
    expect(go).toHaveBeenCalledTimes(1);
    expect(sfx.lookAgain).not.toHaveBeenCalled();
    const now = vi.spyOn(performance, "now").mockReturnValue(performance.now() + SECOND_TAP_MS);
    fireEvent.click(screen.getByRole("button", { name: "later" }));
    now.mockRestore();
    expect(sfx.lookAgain).toHaveBeenCalledTimes(1);
  });

  it("MotionTapButton keeps the same rule: locked during a show, onClick after it", () => {
    const go = vi.fn();
    const { rerender } = render(
      <Stage>
        <Watching on>
          <MotionTapButton onClick={go} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            card
          </MotionTapButton>
        </Watching>
      </Stage>,
    );
    const b = screen.getByRole("button", { name: "card" });
    expect(b).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(b);
    expect(go).not.toHaveBeenCalled();
    rerender(
      <Stage>
        <Watching on={false}>
          <MotionTapButton onClick={go} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            card
          </MotionTapButton>
        </Watching>
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "card" }));
    expect(go).toHaveBeenCalledTimes(1);
  });
});

describe("her wrong pick (B1) and her right answer (B7)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("k.react('wrongPick') sets WRONG_PICK's mood and plays lookAgain only with WRONG_PICK.sound", () => {
    vi.spyOn(sfx, "lookAgain");
    const { result } = renderHook(() => useKitty(), { wrapper: Stage });
    act(() => result.current.react("wrongPick"));
    expect(result.current.mood).toBe(WRONG_PICK.mood);
    expect(sfx.lookAgain).toHaveBeenCalledTimes(WRONG_PICK.sound ? 1 : 0);
  });

  it("celebrate: a step plays done; a task is the cheer", () => {
    vi.spyOn(sfx, "done");
    const react = vi.fn();
    const k = { react } as unknown as Kitty;
    celebrate(k, "step");
    expect(sfx.done).toHaveBeenCalledTimes(1);
    expect(react).not.toHaveBeenCalled();
    celebrate(k, "task");
    expect(react).toHaveBeenCalledWith("cheer");
    expect(sfx.done).toHaveBeenCalledTimes(1);
  });
});

describe("one sound per moment (B7, B17)", () => {
  const made = { oscillators: 0, sources: 0 };
  beforeEach(() => {
    made.oscillators = 0;
    made.sources = 0;
    // Any property, call or number of this node is fine: only the counts matter.
    const node = (): unknown =>
      new Proxy(function () {}, {
        get: (_t, key) => (key === Symbol.toPrimitive ? () => 0 : node()),
        apply: () => node(),
        set: () => true,
      });
    class FakeContext {
      currentTime = 0;
      sampleRate = 8000;
      state = "running";
      destination = node();
      createOscillator() {
        made.oscillators += 1;
        return node();
      }
      createBufferSource() {
        made.sources += 1;
        return node();
      }
      createGain = () => node();
      createBiquadFilter = () => node();
      createBuffer = () => ({ getChannelData: () => new Float32Array(4) });
      resume = () => Promise.resolve();
    }
    vi.stubGlobal("AudioContext", FakeContext);
    setSoundEnabled(true);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("a second page turn or rising chord at once is dropped; a later one sounds", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(10_000);
    sfx.page();
    const onePage = made.sources;
    expect(onePage).toBeGreaterThan(0);
    sfx.page();
    expect(made.sources).toBe(onePage);
    vi.setSystemTime(11_000);
    sfx.page();
    expect(made.sources).toBe(onePage * 2);

    sfx.done();
    const oneChord = made.oscillators;
    expect(oneChord).toBeGreaterThan(0);
    sfx.tada();
    expect(made.oscillators).toBe(oneChord);
  });
});

describe("focus, language switch, misses (B14, B2, B12)", () => {
  it("useFocusRecovery moves focus in only when the focused button left", () => {
    function Part({ phase }: { phase: number }) {
      const ref = useRef<HTMLDivElement>(null);
      useFocusRecovery(ref, "button", phase);
      return <div ref={ref}>{phase === 0 ? <button type="button">pick</button> : <button type="button">next</button>}</div>;
    }
    const { rerender } = render(<Part phase={0} />);
    screen.getByRole("button", { name: "pick" }).focus();
    rerender(<Part phase={1} />);
    expect(screen.getByRole("button", { name: "next" })).toHaveFocus();
  });

  it("useFocusRecovery finds a button that a measured board draws one render later", async () => {
    // PatternBoard draws its places only once it has measured its width, after the part's own effect has looked.
    function Board() {
      const [w, setW] = useState<number | null>(null);
      useLayoutEffect(() => setW(100), []);
      return w === null ? null : <button type="button">wagon</button>;
    }
    function Part() {
      const ref = useRef<HTMLDivElement>(null);
      useFocusRecovery(ref, "button", 0);
      return (
        <div ref={ref}>
          <Board />
        </div>
      );
    }
    function Round({ n }: { n: number }) {
      return n === 0 ? <button type="button">again</button> : <Part />;
    }
    const { rerender } = render(<Round n={0} />);
    screen.getByRole("button", { name: "again" }).focus();
    rerender(<Round n={1} />);
    await act(async () => new Promise((ok) => setTimeout(ok, 5)));
    expect(screen.getByRole("button", { name: "wagon" })).toHaveFocus();
  });

  it("useLangChange runs once per switch with both languages, never on mount", async () => {
    const seen: string[] = [];
    function Probe() {
      useLangChange((to, from) => seen.push(`${from}>${to}`));
      const { setLang } = useLanguage();
      return (
        <button type="button" onClick={() => setLang("tr")}>
          tr
        </button>
      );
    }
    render(
      <Stage>
        <Probe />
      </Stage>,
    );
    await act(async () => new Promise((ok) => setTimeout(ok, 5)));
    expect(seen).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "tr" }));
    await act(async () => new Promise((ok) => setTimeout(ok, 5)));
    expect(seen).toEqual(["de>tr"]);
  });

  it("useMisses counts per question; afterMisses switches at MISS_HELP_AT", () => {
    const { result, rerender } = renderHook(({ q }) => useMisses(q), { initialProps: { q: 1 } });
    for (let i = 0; i < MISS_HELP_AT; i++) act(() => void result.current.miss());
    expect(result.current.count).toBe(MISS_HELP_AT);
    expect(afterMisses(result.current.count, "normal", "stronger")).toBe("stronger");
    expect(afterMisses(MISS_HELP_AT - 1, "normal", "stronger")).toBe("normal");
    rerender({ q: 2 });
    expect(result.current.count).toBe(0);
  });
});

describe("poolOptions (D5)", () => {
  it("fillers come from the pool, the right one is among them, smallest first", () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 50; i++) {
      const o = poolOptions(45, [15, 30, 60, 90], { key: "test:pool", rand });
      expect(o).toHaveLength(3);
      expect(o).toContain(45);
      expect(o.every((n) => [15, 30, 45, 60, 90].includes(n))).toBe(true);
      expect([...o].sort((a, b) => a - b)).toEqual(o);
    }
    expect(poolOptions(5, [4, 6, 7, 8], { count: 4, key: "test:pool4" })).toHaveLength(4);
  });
});
