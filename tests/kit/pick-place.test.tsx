import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BalanceScale } from "../../src/play/kit/balance-scale.tsx";
import { Piece, PickPlace, Spot } from "../../src/play/kit/drag.tsx";
import type { OnPlace } from "../../src/play/kit/drag.tsx";
import { Decision } from "../../src/play/kit/guide.tsx";
import { sfx } from "../../src/play/kit/sound.ts";
import { useWatch } from "../../src/play/kit/turn.tsx";
import { WRONG_PICK } from "../../src/play/kit/tuning.ts";
import { Stage } from "./stage.tsx";

const bi = (de: string) => ({ de, tr: de });

function Board({ onPlace, spots, disabled = false, watch = false }: { onPlace: OnPlace; spots: string[]; disabled?: boolean; watch?: boolean }) {
  useWatch(watch);
  return (
    <PickPlace onPlace={onPlace}>
      <Piece id="p" label={bi("Apfel")} disabled={disabled}>
        🍎
      </Piece>
      {spots.map((s) => (
        <Spot key={s} id={s} label={bi(`Korb ${s}`)} />
      ))}
    </PickPlace>
  );
}

const piece = () => screen.getByRole("button", { name: "Apfel" });
const spot = (s: string) => screen.getByRole("button", { name: `Korb ${s}` });

describe("kit PickPlace, Piece and Spot (click to place)", () => {
  beforeEach(() => {
    for (const k of ["place", "lookAgain", "pickUp", "tap"] as const) vi.spyOn(sfx, k);
  });
  afterEach(() => vi.restoreAllMocks());

  it("with exactly one open Spot, a click on the Piece puts it there; true plays place", () => {
    const onPlace = vi.fn(() => true);
    render(
      <Stage>
        <Board onPlace={onPlace} spots={["a"]} />
      </Stage>,
    );
    fireEvent.click(piece());
    expect(onPlace).toHaveBeenCalledWith("p", "a");
    expect(sfx.place).toHaveBeenCalledTimes(1);
  });

  it("false refuses as her wrong pick (lookAgain only with WRONG_PICK.sound); nothing returned plays no kit sound", () => {
    const onPlace = vi.fn<OnPlace>(() => false);
    const wrong = WRONG_PICK.sound ? 1 : 0;
    const { rerender } = render(
      <Stage>
        <Board onPlace={onPlace} spots={["a"]} />
      </Stage>,
    );
    fireEvent.click(piece());
    expect(sfx.place).not.toHaveBeenCalled();
    expect(sfx.lookAgain).toHaveBeenCalledTimes(wrong);
    onPlace.mockImplementation(() => undefined);
    rerender(
      <Stage>
        <Board onPlace={onPlace} spots={["a"]} />
      </Stage>,
    );
    fireEvent.click(piece());
    expect(sfx.place).not.toHaveBeenCalled();
    expect(sfx.lookAgain).toHaveBeenCalledTimes(wrong);
  });

  it("with two Spots, a click holds the Piece, the Spots show ready, a Spot click puts it down", () => {
    const onPlace = vi.fn(() => true);
    render(
      <Stage>
        <Board onPlace={onPlace} spots={["a", "b"]} />
      </Stage>,
    );
    fireEvent.click(piece());
    expect(onPlace).not.toHaveBeenCalled();
    expect(piece()).toHaveAttribute("aria-pressed", "true");
    expect(spot("b")).toHaveClass("is-ready");
    fireEvent.click(spot("b"));
    expect(onPlace).toHaveBeenCalledWith("p", "b");
    expect(piece()).toHaveAttribute("aria-pressed", "false");
  });

  it("Escape drops what is held", () => {
    const onPlace = vi.fn(() => true);
    render(
      <Stage>
        <Board onPlace={onPlace} spots={["a", "b"]} />
      </Stage>,
    );
    fireEvent.click(piece());
    fireEvent.keyDown(window, { key: "Escape" });
    expect(piece()).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(spot("a"));
    expect(onPlace).not.toHaveBeenCalled();
  });

  it("a disabled Piece stays tappable, answers with lookAgain and is never held", () => {
    const onPlace = vi.fn(() => true);
    render(
      <Stage>
        <Board onPlace={onPlace} spots={["a"]} disabled />
      </Stage>,
    );
    expect(piece()).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(piece());
    expect(onPlace).not.toHaveBeenCalled();
    expect(sfx.lookAgain).toHaveBeenCalledTimes(1);
  });

  it("while KI-tty shows something every Piece is locked and no Spot is open", () => {
    const onPlace = vi.fn(() => true);
    render(
      <Stage>
        <Board onPlace={onPlace} spots={["a"]} watch />
      </Stage>,
    );
    expect(piece()).toHaveAttribute("aria-disabled", "true");
    expect(spot("a")).toHaveAttribute("data-open", "false");
    fireEvent.click(piece());
    expect(onPlace).not.toHaveBeenCalled();
    expect(sfx.tap).toHaveBeenCalledTimes(1);
  });

  it("a Piece outside a PickPlace is an error", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <Stage>
          <Piece id="p" label={bi("Apfel")}>
            🍎
          </Piece>
        </Stage>,
      ),
    ).toThrow(/PickPlace/);
  });
});

describe("kit Decision", () => {
  it("marks its choices as one decision, with the kit class unless the story gives its own", () => {
    const { container } = render(
      <>
        <Decision>
          <button type="button">x</button>
        </Decision>
        <Decision className="own">
          <button type="button">y</button>
        </Decision>
      </>,
    );
    const d = container.querySelectorAll("[data-decision]");
    expect(d).toHaveLength(2);
    expect(d[0]).toHaveClass("pl-decision");
    expect(d[1]).toHaveClass("own");
  });
});

describe("kit BalanceScale under chips", () => {
  const scale = (under?: { left?: ReactNode; right?: ReactNode }) =>
    render(
      <Stage>
        <BalanceScale left={<i>L</i>} right={<i>R</i>} tilt={1} label={bi("Waage")} under={under} />
      </Stage>,
    ).container;

  it("a pan holds only its load and its dish; the chips have their own row after the stand", () => {
    const c = scale({ left: <b>3</b>, right: <b>5</b> });
    const pans = c.querySelectorAll(".pl-scale-pans > .pl-scale-pan");
    expect(pans).toHaveLength(2);
    for (const p of pans) expect(p.querySelector(".pl-scale-under")).toBeNull();
    const parts = [...c.querySelector(".pl-scale")!.children].map((e) => e.className);
    expect(parts.indexOf("pl-scale-unders")).toBeGreaterThan(parts.indexOf("pl-scale-stand"));
    const chips = c.querySelectorAll(".pl-scale-unders > .pl-scale-under");
    expect([...chips].map((e) => e.textContent)).toEqual(["3", "5"]);
  });

  it("without under there is no chip row", () => {
    expect(scale().querySelector(".pl-scale-unders")).toBeNull();
  });
});
