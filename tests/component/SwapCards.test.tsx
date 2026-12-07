// Task 0028, criterion 3: the swap-cards widget, played on the real M1-W through the task screen.
// One test per behaviour she can see.
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Lang, Task } from "../../src/schemas/story.ts";
import type { UiLine } from "../../src/ui/data/load.ts";
import { Shell } from "../../src/ui/Shell.tsx";
import { TaskScreen } from "../../src/ui/TaskScreen.tsx";
import { loadM1 } from "./m1-content.ts";
import type { M1Content } from "./m1-content.ts";
import { stubReducedMotion } from "./shell-fixture.ts";

let content: M1Content;
let task: Task;

beforeAll(async () => {
  content = await loadM1();
  const entry = content.m1.entries.find((e) => e.id === "m1.w");
  if (entry?.kind !== "scenario") throw new Error("m1.w was not loaded");
  task = entry;
});

beforeEach(() => {
  localStorage.clear();
  stubReducedMotion(false);
});
afterEach(() => vi.restoreAllMocks());

function play() {
  render(
    <Shell data={content.data}>
      <TaskScreen task={task} seed={1} ui={content.data.ui} />
    </Shell>,
  );
}

// The cards are named by their calculation as the content writes it.
const PLUS = "8 + 5";
const TIMES = "8 × 5";
const MINUS = "8 − 5";
const card = (name: string) => screen.getByRole("group", { name });
const swap = (name: string, lang: Lang = "de") => within(card(name)).getByRole("button", { name: content.ui("swap", lang) });
const tick = (name: string, lang: Lang = "de") => within(card(name)).getByRole("checkbox", { name: content.ui("staysSame", lang) });
const part = (name: string, which: "now" | "result" | "other") => card(name).querySelector(`[data-part="${which}"]`);
const button = (line: UiLine) => screen.getByRole("button", { name: content.ui(line) });

describe("swap-cards", () => {
  it("shows the other order with its result after a swap, and the first order again after a second one", () => {
    play();
    expect(part(TIMES, "now")).toHaveTextContent("8×5");
    expect(part(TIMES, "result")).toHaveTextContent("= 40");
    expect(part(TIMES, "other")).toBeEmptyDOMElement();

    fireEvent.click(swap(TIMES));
    expect(part(TIMES, "now")).toHaveTextContent("5×8");
    expect(part(TIMES, "result")).toHaveTextContent("= 40");
    expect(part(TIMES, "other")).toHaveTextContent("8 × 5 = 40");
    // The other cards did not move.
    expect(part(PLUS, "now")).toHaveTextContent("8+5");

    fireEvent.click(swap(TIMES));
    expect(part(TIMES, "now")).toHaveTextContent("8×5");
    expect(part(TIMES, "other")).toBeEmptyDOMElement();
  });

  it("takes her ticks as the answer: plus and times stay the same", () => {
    play();
    expect(button("check")).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(tick(PLUS));
    fireEvent.click(tick(TIMES));
    fireEvent.click(tick(MINUS));
    fireEvent.click(tick(MINUS));
    expect(tick(PLUS)).toBeChecked();
    expect(tick(MINUS)).not.toBeChecked();
    fireEvent.click(button("check"));
    expect(screen.getByRole("img", { name: "KI-tty" })).toHaveAttribute("data-mood", "happy");
    // While KI-tty reacts the cards can be read and not changed.
    fireEvent.click(tick(PLUS));
    fireEvent.click(swap(PLUS));
    expect(tick(PLUS)).toBeChecked();
    expect(part(PLUS, "now")).toHaveTextContent("8+5");
  });

  it("shows a swapped minus card below zero on a thermometer with a text alternative", () => {
    play();
    expect(screen.queryByRole("img", { name: /null/ })).toBeNull();
    fireEvent.click(swap(MINUS));
    expect(part(MINUS, "now")).toHaveTextContent("5−8");
    expect(part(MINUS, "result")).toHaveTextContent("= −3");
    expect(within(card(MINUS)).getByRole("img", { name: "3 unter null" })).toBeInTheDocument();
    // Only the card that is below zero has one.
    fireEvent.click(swap(PLUS));
    expect(screen.getAllByRole("img", { name: /unter null/ })).toHaveLength(1);
    fireEvent.click(swap(MINUS));
    expect(screen.queryByRole("img", { name: /unter null/ })).toBeNull();
  });

  it("slides the numbers, and only fades them in calm mode and with reduced motion", () => {
    const system = stubReducedMotion(false);
    play();
    expect(part(MINUS, "now")).toHaveAttribute("data-motion", "slide");
    act(() => system.set(true));
    expect(part(MINUS, "now")).toHaveAttribute("data-motion", "fade");
    fireEvent.click(swap(MINUS));
    expect(part(MINUS, "now")).toHaveTextContent("5−8");
    act(() => system.set(false));
    // The switch behind the gear does the same.
    fireEvent.click(screen.getByRole("button", { name: content.ui("settings") }));
    fireEvent.click(screen.getByRole("switch"));
    expect(part(MINUS, "now")).toHaveAttribute("data-motion", "fade");
  });

  it("keeps her swaps, her ticks and the numbers when she switches the language", () => {
    play();
    fireEvent.click(swap(MINUS));
    fireEvent.click(tick(PLUS));
    fireEvent.click(screen.getByRole("button", { name: "Türkçe" }));
    expect(part(MINUS, "now")).toHaveTextContent("5−8");
    expect(part(MINUS, "other")).toHaveTextContent("8 − 5 = 3");
    expect(within(card(MINUS)).getByRole("img", { name: "sıfırın altında 3" })).toBeInTheDocument();
    expect(tick(PLUS, "tr")).toBeChecked();
    expect(tick(TIMES, "tr")).not.toBeChecked();
    expect(swap(TIMES, "tr")).toBeInTheDocument();
    // Undo takes her last step away, as for every widget.
    fireEvent.click(screen.getByRole("button", { name: content.ui("undo", "tr") }));
    expect(tick(PLUS, "tr")).not.toBeChecked();
    expect(part(MINUS, "now")).toHaveTextContent("5−8");
  });
});
