import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Piece, PickPlace } from "../../src/play/kit/drag.tsx";
import { forgetClicks } from "../../src/play/kit/guide.tsx";
import { FreeTargets } from "../../src/play/kit/free-targets.tsx";
import type { FreeTarget } from "../../src/play/kit/free-targets.tsx";
import { sfx } from "../../src/play/kit/sound.ts";
import { useWatch } from "../../src/play/kit/turn.tsx";
import { Stage } from "./stage.tsx";

vi.mock("../../src/play/kit/speech.ts", async (orig) => {
  const real = await orig<typeof import("../../src/play/kit/speech.ts")>();
  return { ...real, speakLine: () => undefined };
});

const bi = (de: string) => ({ de, tr: de });
const CORNERS: FreeTarget[] = [
  { id: "a", label: bi("Ecke A"), at: { x: 10, y: 10 } },
  { id: "b", label: bi("Ecke B"), at: { x: 90, y: 10 } },
  { id: "c", label: bi("Ecke C"), at: { x: 90, y: 90 } },
];

function Watching({ on, children }: { on: boolean; children: ReactNode }) {
  useWatch(on);
  return <>{children}</>;
}

const btn = (name: string) => screen.getByRole("button", { name });

describe("kit FreeTargets (tap)", () => {
  beforeEach(() => {
    vi.spyOn(sfx, "tap");
    vi.spyOn(sfx, "lookAgain");
  });
  afterEach(() => vi.restoreAllMocks());

  it("a point target is a 48 px box centred on its point, scaled from the view", () => {
    render(
      <Stage>
        <FreeTargets targets={CORNERS} size={{ w: 200, h: 200 }} view={{ w: 100, h: 100 }} onTap={() => undefined} />
      </Stage>,
    );
    const b = btn("Ecke B");
    // Centred on 180, 20 it would reach past the picture's top and right; it is moved inside.
    expect(b.style.left).toBe("152px");
    expect(b.style.top).toBe("0px");
    expect(btn("Ecke C").style.left).toBe("152px");
    expect(b.style.width).toBe("48px");
    expect(b.style.height).toBe("48px");
  });

  it("a line target runs along its line, 48 px across, turned to its angle", () => {
    render(
      <Stage>
        <FreeTargets targets={[{ id: "v", label: bi("Achse"), at: { from: { x: 50, y: 0 }, to: { x: 50, y: 100 } } }]} size={{ w: 100, h: 100 }} onTap={() => undefined} />
      </Stage>,
    );
    const b = btn("Achse");
    expect(b.style.width).toBe("100px");
    expect(b.style.height).toBe("48px");
    expect(b.style.transform).toBe("rotate(90deg)");
    expect(b).toHaveAttribute("data-line");
  });

  it("one tab stop; the arrow keys move it, Up and Down too, Home and End jump", () => {
    render(
      <Stage>
        <FreeTargets targets={CORNERS} size={{ w: 100, h: 100 }} onTap={() => undefined} />
      </Stage>,
    );
    expect(CORNERS.map((c) => btn(c.label.de).tabIndex)).toEqual([0, -1, -1]);
    btn("Ecke A").focus();
    fireEvent.keyDown(btn("Ecke A"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(btn("Ecke B"));
    fireEvent.keyDown(btn("Ecke B"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(btn("Ecke C"));
    fireEvent.keyDown(btn("Ecke C"), { key: "ArrowUp" });
    expect(document.activeElement).toBe(btn("Ecke B"));
    fireEvent.keyDown(btn("Ecke B"), { key: "Home" });
    expect(document.activeElement).toBe(btn("Ecke A"));
    expect(btn("Ecke A").tabIndex).toBe(0);
  });

  it("a tap gives its id with the tap sound; a notYet target reads the help and gives nothing", () => {
    const onTap = vi.fn();
    render(
      <Stage>
        <FreeTargets targets={[...CORNERS.slice(0, 2), { ...(CORNERS[2] as FreeTarget), notYet: true }]} size={{ w: 100, h: 100 }} onTap={onTap} />
      </Stage>,
    );
    fireEvent.click(btn("Ecke B"));
    expect(onTap).toHaveBeenCalledWith("b");
    expect(sfx.tap).toHaveBeenCalledTimes(1);
    // A tap right after another counts as the second tap of a double tap: start afresh.
    forgetClicks();
    fireEvent.click(btn("Ecke C"));
    expect(onTap).toHaveBeenCalledTimes(1);
    expect(sfx.lookAgain).toHaveBeenCalledTimes(1);
    expect(btn("Ecke C")).toHaveAttribute("aria-disabled", "true");
  });

  it("during KI-tty's show a tap gives nothing", () => {
    const onTap = vi.fn();
    render(
      <Stage>
        <Watching on>
          <FreeTargets targets={CORNERS} size={{ w: 100, h: 100 }} onTap={onTap} />
        </Watching>
      </Stage>,
    );
    fireEvent.click(btn("Ecke A"));
    expect(onTap).not.toHaveBeenCalled();
    expect(btn("Ecke A")).toHaveAttribute("aria-disabled", "true");
  });

  it("pressed is a neutral mark; badge shows a count; guide points the hand unless it is a decision", () => {
    const targets: FreeTarget[] = [
      { ...(CORNERS[0] as FreeTarget), pressed: true, badge: 1, guide: true },
      { ...(CORNERS[1] as FreeTarget), pressed: false },
    ];
    const { rerender } = render(
      <Stage>
        <FreeTargets targets={targets} size={{ w: 100, h: 100 }} label={bi("Ecken")} onTap={() => undefined} />
      </Stage>,
    );
    expect(btn("Ecke A")).toHaveAttribute("aria-pressed", "true");
    expect(btn("Ecke B")).toHaveAttribute("aria-pressed", "false");
    expect(btn("Ecke A")).toHaveTextContent("1");
    expect(btn("Ecke A")).toHaveAttribute("data-guide", "tap");
    expect(screen.getByRole("group", { name: "Ecken" })).not.toHaveAttribute("data-decision");
    rerender(
      <Stage>
        <FreeTargets targets={targets} size={{ w: 100, h: 100 }} label={bi("Ecken")} decision onTap={() => undefined} />
      </Stage>,
    );
    expect(screen.getByRole("group", { name: "Ecken" })).toHaveAttribute("data-decision");
    expect(btn("Ecke A")).not.toHaveAttribute("data-guide");
  });

  it("badges sit at free points without a target; the picture goes under the targets", () => {
    render(
      <Stage>
        <FreeTargets targets={[]} size={{ w: 100, h: 100 }} badges={[{ at: { x: 20, y: 30 }, n: 4 }]}>
          <svg data-testid="pic" />
        </FreeTargets>
      </Stage>,
    );
    expect(screen.getByTestId("pic")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });
});

describe("kit FreeTargets (drop)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("drop targets are Spots at their boxes: the one open spot takes the piece", () => {
    const onPlace = vi.fn(() => true);
    render(
      <Stage>
        <PickPlace onPlace={onPlace}>
          <Piece id="ball" label={bi("Knete")}>
            o
          </Piece>
          <FreeTargets
            drop
            targets={[
              { id: "a", label: bi("Ecke A"), at: { x: 10, y: 10 } },
              { id: "b", label: bi("Ecke B"), at: { x: 90, y: 10 }, accepts: false },
            ]}
            size={{ w: 100, h: 100 }}
          />
        </PickPlace>
      </Stage>,
    );
    expect(btn("Ecke A").style.width).toBe("48px");
    fireEvent.click(btn("Knete"));
    expect(onPlace).toHaveBeenCalledWith("ball", "a");
  });
});
