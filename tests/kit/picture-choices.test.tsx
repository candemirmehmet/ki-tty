import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PictureChoices } from "../../src/play/kit/picture-choices.tsx";
import type { PictureOption } from "../../src/play/kit/picture-choices.tsx";
import { sfx } from "../../src/play/kit/sound.ts";
import { Stage } from "./stage.tsx";

vi.mock("../../src/play/kit/speech.ts", async (orig) => {
  const real = await orig<typeof import("../../src/play/kit/speech.ts")>();
  return { ...real, speakLine: () => undefined };
});

const bi = (de: string) => ({ de, tr: de });
const PICS: PictureOption<"cube" | "ball" | "tin" | "cone">[] = [
  { id: "cube", label: bi("Würfel"), picture: <svg data-testid="cube" /> },
  { id: "ball", label: bi("Kugel"), picture: <svg data-testid="ball" /> },
  { id: "tin", label: bi("Zylinder"), picture: <svg data-testid="tin" /> },
  { id: "cone", label: bi("Kegel"), picture: <svg data-testid="cone" /> },
];
const names = () => screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"));

describe("kit PictureChoices", () => {
  beforeEach(() => {
    vi.spyOn(sfx, "tap");
    vi.spyOn(sfx, "lookAgain");
  });
  afterEach(() => vi.restoreAllMocks());

  it("shows the right one and the first slips up to count, a decision by itself", () => {
    render(
      <Stage>
        <PictureChoices pictures={PICS} right="ball" choiceKey="t.pics.1" count={3} label={bi("Welche rollt?")} onPick={() => undefined} />
      </Stage>,
    );
    expect(names().sort()).toEqual(["Kugel", "Würfel", "Zylinder"]);
    expect(screen.getByRole("group", { name: "Welche rollt?" })).toHaveAttribute("data-decision");
  });

  it("the right one's place comes from the place rule: every place over many questions, never three times running", () => {
    const places: number[] = [];
    for (let t = 0; t < 60; t++) {
      const { unmount } = render(
        <Stage>
          <PictureChoices pictures={PICS} right="ball" choiceKey="t.pics.run" count={4} onPick={() => undefined} />
        </Stage>,
      );
      places.push(names().indexOf("Kugel"));
      unmount();
    }
    expect(new Set(places).size).toBe(4);
    for (let i = 2; i < places.length; i++) expect(places[i] === places[i - 1] && places[i] === places[i - 2]).toBe(false);
  });

  it("a kept order wins; the order holds over a re-render", () => {
    const { rerender } = render(
      <Stage>
        <PictureChoices pictures={PICS} right="ball" choiceKey="t.pics.2" order={["tin", "ball"]} onPick={() => undefined} />
      </Stage>,
    );
    expect(names()).toEqual(["Zylinder", "Kugel"]);
    rerender(
      <Stage>
        <PictureChoices pictures={PICS} right="ball" choiceKey="t.pics.2" order={["tin", "ball"]} picked="tin" onPick={() => undefined} />
      </Stage>,
    );
    expect(names()).toEqual(["Zylinder", "Kugel"]);
  });

  it("a tap gives the id with the tap sound; her pick carries the neutral mark only", () => {
    const onPick = vi.fn();
    render(
      <Stage>
        <PictureChoices pictures={PICS} right="ball" choiceKey="t.pics.3" order={["cube", "ball"]} picked="cube" onPick={onPick} />
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Kugel" }));
    expect(onPick).toHaveBeenCalledWith("ball");
    expect(sfx.tap).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Würfel" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Kugel" })).toHaveAttribute("aria-pressed", "false");
    for (const b of screen.getAllByRole("button")) expect(b).not.toHaveAttribute("data-right");
  });

  it("disabled answers a tap with the help and gives nothing; every button is at least 48 px", () => {
    const onPick = vi.fn();
    render(
      <Stage>
        <PictureChoices pictures={PICS} right="ball" choiceKey="t.pics.4" disabled size={20} onPick={onPick} />
      </Stage>,
    );
    const b = screen.getAllByRole("button")[0] as HTMLElement;
    fireEvent.click(b);
    expect(onPick).not.toHaveBeenCalled();
    expect(sfx.lookAgain).toHaveBeenCalledTimes(1);
    expect(b.style.minHeight).toBe("48px");
    expect(b.style.minWidth).toBe("48px");
  });
});
