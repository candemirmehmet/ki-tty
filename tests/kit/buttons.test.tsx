import { at } from "../../src/play/kit/at.ts";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useWatch } from "../../src/play/kit/turn.tsx";
import { helpNow } from "../../src/play/kit/guide.tsx";
import { sfx } from "../../src/play/kit/sound.ts";
import { JudgeButtons } from "../../src/play/kit/decide.tsx";
import { BigButton, Hint } from "../../src/play/kit/ui.tsx";
import { spoken } from "./spoken.ts";
import { Stage } from "./stage.tsx";

vi.mock("../../src/play/kit/speech.ts", async (orig) => {
  const real = await orig<typeof import("../../src/play/kit/speech.ts")>();
  const { spoken } = await import("./spoken.ts");
  return { ...real, speakLine: (line: { de: string }, lang: string, opts?: Record<string, unknown>) => spoken.push({ text: line.de, lang, opts: opts ?? {} }) };
});

function Watching({ children }: { children: ReactNode }) {
  useWatch(true);
  return <>{children}</>;
}

describe("kit BigButton", () => {
  beforeEach(() => {
    vi.spyOn(sfx, "tap");
    vi.spyOn(sfx, "lookAgain");
  });
  afterEach(() => vi.restoreAllMocks());

  it("a tap runs onClick with the tap sound; quiet leaves the sound out", () => {
    const go = vi.fn();
    render(
      <Stage>
        <BigButton onClick={go}>A</BigButton>
        <BigButton quiet onClick={go}>B</BigButton>
      </Stage>,
    );
    fireEvent.click(screen.getByText("A"));
    expect(go).toHaveBeenCalledTimes(1);
    expect(sfx.tap).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText("B"));
    expect(go).toHaveBeenCalledTimes(2);
    expect(sfx.tap).toHaveBeenCalledTimes(1);
  });

  it("disabled is the native disabled and never runs onClick", () => {
    const go = vi.fn();
    render(
      <Stage>
        <BigButton disabled guide onClick={go}>A</BigButton>
      </Stage>,
    );
    const b = screen.getByRole("button", { name: "A" });
    expect(b).toBeDisabled();
    expect(b).not.toHaveAttribute("data-guide");
    fireEvent.click(b);
    expect(go).not.toHaveBeenCalled();
  });

  it("notYet stays tappable, answers with lookAgain and never runs onClick", () => {
    const go = vi.fn();
    render(
      <Stage>
        <BigButton notYet guide onClick={go}>A</BigButton>
      </Stage>,
    );
    const b = screen.getByRole("button", { name: "A" });
    expect(b).not.toBeDisabled();
    expect(b).toHaveAttribute("aria-disabled", "true");
    expect(b).not.toHaveAttribute("data-guide");
    fireEvent.click(b);
    expect(go).not.toHaveBeenCalled();
    expect(sfx.lookAgain).toHaveBeenCalledTimes(1);
  });

  it("pop: locked while KI-tty shows something, open otherwise", () => {
    const go = vi.fn();
    const { rerender } = render(
      <Stage>
        <Watching>
          <BigButton pop onClick={go}>A</BigButton>
        </Watching>
      </Stage>,
    );
    const b = screen.getByRole("button", { name: "A" });
    expect(b).toHaveAttribute("data-pop");
    expect(b).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(b);
    expect(go).not.toHaveBeenCalled();
    rerender(
      <Stage>
        <BigButton pop onClick={go}>A</BigButton>
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "A" }));
    expect(go).toHaveBeenCalledTimes(1);
  });

  it("without pop it stays open while KI-tty shows something", () => {
    const go = vi.fn();
    render(
      <Stage>
        <Watching>
          <BigButton onClick={go}>A</BigButton>
        </Watching>
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "A" }));
    expect(go).toHaveBeenCalledTimes(1);
  });

  it("guide marks it for the show-me hand; label is its name in the shown language", () => {
    render(
      <Stage>
        <BigButton guide label={{ de: "Weiter", tr: "İleri" }} onClick={() => {}}>
          ▶
        </BigButton>
      </Stage>,
    );
    expect(screen.getByRole("button", { name: "Weiter" })).toHaveAttribute("data-guide", "tap");
  });
});

describe("kit JudgeButtons", () => {
  const choices = [
    { id: "a", line: { de: "Eins", tr: "Bir" } },
    { id: "b", line: { de: "Zwei", tr: "İki" } },
    { id: "c", line: { de: "Drei", tr: "Üç" } },
  ] as const;

  it("an order kept by the caller is the order shown; a wrong-length order falls back to the mount order", () => {
    const { unmount } = render(
      <Stage>
        <JudgeButtons choices={choices} order={[2, 0, 1]} onPick={() => {}} />
      </Stage>,
    );
    expect(screen.getAllByRole("button").map((b) => b.textContent?.trim())).toEqual(["Drei", "Eins", "Zwei"]);
    unmount();
    render(
      <Stage>
        <JudgeButtons choices={choices} order={[1]} onPick={() => {}} />
      </Stage>,
    );
    expect(screen.getAllByRole("button").map((b) => b.textContent?.trim()).sort()).toEqual(["Drei", "Eins", "Zwei"]);
  });

  it("is a decision; a pick reports its id; disabled answers with the help instead", () => {
    const pick = vi.fn();
    const { container, rerender } = render(
      <Stage>
        <JudgeButtons choices={choices} onPick={pick} />
      </Stage>,
    );
    expect(container.querySelector("[data-decision]")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Zwei" }));
    expect(pick).toHaveBeenCalledWith("b");
    rerender(
      <Stage>
        <JudgeButtons choices={choices} disabled onPick={pick} />
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Eins" }));
    expect(pick).toHaveBeenCalledTimes(1);
  });
});

describe("kit Hint", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    spoken.length = 0;
  });
  afterEach(() => vi.useRealTimers());

  const line = { de: "Leg es hin.", tr: "Koy onu." };

  it("shows its line, is read once after mount, again as an aside on a click, and is the help's fallback", () => {
    render(
      <Stage>
        <Hint line={line} />
      </Stage>,
    );
    expect(screen.getByRole("button", { name: /Leg es hin/ })).toBeInTheDocument();
    expect(helpNow().hint).toBe(line);
    act(() => vi.advanceTimersByTime(10));
    const mine = () => spoken.filter((s) => s.text === line.de);
    expect(mine()).toHaveLength(1);
    expect(at(mine(), 0).opts).toMatchObject({ queue: true });
    fireEvent.click(screen.getByRole("button", { name: /Leg es hin/ }));
    expect(mine()).toHaveLength(2);
    expect(at(mine(), 1).opts).toMatchObject({ aside: true });
  });

  it("silent shows the line and does not read it", () => {
    render(
      <Stage>
        <Hint line={line} silent />
      </Stage>,
    );
    act(() => vi.advanceTimersByTime(10));
    expect(spoken.filter((s) => s.text === line.de)).toHaveLength(0);
  });
});
