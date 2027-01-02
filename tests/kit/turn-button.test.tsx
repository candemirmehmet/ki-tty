import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TurnButton as FromClock } from "../../src/play/kit/clock.tsx";
import { TurnButton as FromIndex } from "../../src/play/kit/index.ts";
import { TurnButton } from "../../src/play/kit/turn-button.tsx";
import { Stage } from "./stage.tsx";

describe("kit TurnButton in its own file", () => {
  it("the clock and the index hand out the same TurnButton", () => {
    expect(FromClock).toBe(TurnButton);
    expect(FromIndex).toBe(TurnButton);
  });

  it("a press runs onPress; disabled never does", () => {
    const go = vi.fn();
    render(
      <Stage>
        <TurnButton label={{ de: "Drehen", tr: "Döndür" }} onPress={go} />
        <TurnButton label={{ de: "Zu", tr: "Kapalı" }} disabled onPress={go} />
      </Stage>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Drehen" }));
    fireEvent.click(screen.getByRole("button", { name: "Zu" }));
    expect(go).toHaveBeenCalledTimes(1);
  });
});
