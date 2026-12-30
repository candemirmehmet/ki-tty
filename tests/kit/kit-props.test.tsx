// The kit's props, seen from outside: what reaches the button, and the motion each one is given.
import { fireEvent, render, screen } from "@testing-library/react";
import { createElement, forwardRef } from "react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sfx } from "../../src/play/kit/sound.ts";
import { StepNav, useSteps } from "../../src/play/kit/steps.tsx";
import { KIT } from "../../src/play/kit/text.ts";
import { useWatch } from "../../src/play/kit/turn.tsx";
import { BigButton, MoreExamples, StartButton } from "../../src/play/kit/ui.tsx";
import { Stage } from "./stage.tsx";

// Each motion.button render records its whileHover, which jsdom cannot show.
const hovers = vi.hoisted(() => [] as unknown[]);
vi.mock("motion/react", async (orig) => {
  const real = await orig<typeof import("motion/react")>();
  const Button = forwardRef<HTMLButtonElement, { whileHover?: unknown }>((p, ref) => {
    hovers.push(p.whileHover);
    return createElement(real.motion.button, { ...p, ref } as never);
  });
  return { ...real, motion: new Proxy(real.motion, { get: (t, k) => (k === "button" ? Button : Reflect.get(t, k)) }) };
});

function Watching({ children }: { children: ReactNode }) {
  useWatch(true);
  return <>{children}</>;
}

describe("kit BigButton hover", () => {
  it("lifts the button 3 px and keeps its size; a still button does not move (MB-2)", () => {
    hovers.length = 0;
    render(
      <Stage>
        <BigButton onClick={() => {}}>A</BigButton>
      </Stage>,
    );
    expect(hovers.at(-1)).toEqual({ y: -3 });
    hovers.length = 0;
    render(
      <Stage>
        <BigButton notYet onClick={() => {}}>B</BigButton>
      </Stage>,
    );
    expect(hovers.at(-1)).toBeUndefined();
  });
});

describe("kit StartButton and MoreExamples", () => {
  beforeEach(() => vi.spyOn(sfx, "tap"));
  afterEach(() => vi.restoreAllMocks());

  it("StartButton shows the start line; quiet and pop reach the button, both off by default", () => {
    const go = vi.fn();
    const { rerender } = render(
      <Stage>
        <StartButton onClick={go} />
      </Stage>,
    );
    const b = screen.getByRole("button", { name: new RegExp(KIT.start.de) });
    expect(b).not.toHaveAttribute("data-pop");
    fireEvent.click(b);
    expect(sfx.tap).toHaveBeenCalledTimes(1);
    rerender(
      <Stage>
        <Watching>
          <StartButton quiet pop onClick={go} />
        </Watching>
      </Stage>,
    );
    const p = screen.getByRole("button", { name: new RegExp(KIT.start.de) });
    expect(p).toHaveAttribute("data-pop");
    expect(p).toHaveAttribute("aria-disabled", "true");
    expect(go).toHaveBeenCalledTimes(1);
  });

  it("MoreExamples shows the story's line; quiet leaves the tap sound out", () => {
    const go = vi.fn();
    render(
      <Stage>
        <MoreExamples quiet line={{ de: "Noch eins", tr: "Bir daha" }} onClick={go} />
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Noch eins/ }));
    expect(go).toHaveBeenCalledTimes(1);
    expect(sfx.tap).not.toHaveBeenCalled();
  });

  it("MoreExamples shows the arrow by default and leaves it out with arrow={false}; lock follows her turn", () => {
    const go = vi.fn();
    const { rerender } = render(
      <Stage>
        <MoreExamples line={{ de: "Noch eins", tr: "Bir daha" }} onClick={go} />
      </Stage>,
    );
    expect(screen.getByRole("button", { name: "Noch eins ▶" })).toBeInTheDocument();
    rerender(
      <Stage>
        <Watching>
          <MoreExamples arrow={false} lock line={{ de: "Noch eins", tr: "Bir daha" }} onClick={go} />
        </Watching>
      </Stage>,
    );
    const b = screen.getByRole("button", { name: "Noch eins" });
    expect(b).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(b);
    expect(go).not.toHaveBeenCalled();
  });
});

describe("kit StepNav", () => {
  function Story({ children }: { children?: ReactNode }) {
    useSteps([{ id: "a", kind: "show" }, { id: "b", kind: "decide" }, { id: "c" }]);
    return <>{children}</>;
  }

  it("every step dot carries its step's kind", () => {
    const { container } = render(
      <Stage>
        <Story />
        <StepNav />
      </Stage>,
    );
    const dots = [...container.querySelectorAll(".pl-step-dot")];
    expect(dots.map((d) => d.getAttribute("data-kind"))).toEqual(["show", "decide", null]);
  });
});

