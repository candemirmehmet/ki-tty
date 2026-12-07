// Task 0017: the one input primitive for selectable cards, reused by MULTI, CHOICE and the why step.
// D1 pick B "Box tiles" at 72 px. The texts below are test data, not child-facing lines.
// `.focus()` and `.blur()` run outside a React event, so they are wrapped in act() to let the card's
// focus state settle before an assertion.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { CalmModeProvider } from "../../src/ui/calm.tsx";
import { BOX_TILES, markTransition, SelectableCards } from "../../src/ui/SelectableCards.tsx";

type Props = ComponentProps<typeof SelectableCards>;

const OPTIONS = [
  { id: "a", text: "12" },
  { id: "b", text: "15" },
  { id: "c", text: "18" },
] as const;

function renderCards(props: Partial<Props> = {}) {
  const onSelect = vi.fn<(id: string) => void>();
  const onDeselect = vi.fn<(id: string) => void>();
  const all: Props = {
    multiple: true,
    label: "group",
    options: OPTIONS,
    selected: [],
    lang: "de",
    onSelect,
    onDeselect,
    ...props,
  };
  const view = render(
    <CalmModeProvider>
      <SelectableCards {...all} />
    </CalmModeProvider>,
  );
  const rerender = (next: Partial<Props>) =>
    view.rerender(
      <CalmModeProvider>
        <SelectableCards {...all} {...next} />
      </CalmModeProvider>,
    );
  return { onSelect, onDeselect, rerender };
}

const cards = (role: "checkbox" | "radio") => screen.getAllByRole(role);
const tabStops = () => [...document.querySelectorAll<HTMLElement>("[tabindex]")].filter((el) => el.tabIndex === 0);
const mark = (card: HTMLElement) => card.querySelector<HTMLElement>("[data-mark]");
const fill = (card: HTMLElement) => card.querySelector<HTMLElement>("[data-mark-fill]");

// jsdom may keep a hex colour as written or give it as rgb(); both name the same colour.
function rgb(hex: string): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}
const hasColour = (value: string, hex: string) => value.toLowerCase().includes(hex.toLowerCase()) || value.includes(rgb(hex));

describe("SelectableCards: roles", () => {
  it("renders MULTI as a group of checkboxes named by its label", () => {
    renderCards({ multiple: true, label: "Welche passen?", selected: ["b"] });
    const group = screen.getByRole("group", { name: "Welche passen?" });
    expect(group).toBeInTheDocument();
    expect(cards("checkbox")).toHaveLength(3);
    expect(screen.queryAllByRole("radio")).toHaveLength(0);
    expect(cards("checkbox").map((card) => card.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
  });

  it("renders CHOICE and why as a radio group", () => {
    renderCards({ multiple: false, label: "Warum?", selected: ["c"] });
    expect(screen.getByRole("radiogroup", { name: "Warum?" })).toBeInTheDocument();
    expect(cards("radio")).toHaveLength(3);
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(screen.getByRole("radio", { checked: true })).toHaveTextContent("18");
  });

  it("gives each card the text in its language, through Line", () => {
    renderCards({ lang: "tr" });
    for (const card of cards("checkbox")) expect(card.querySelector("[lang]")).toHaveAttribute("lang", "tr");
  });
});

describe("SelectableCards: keyboard", () => {
  it("is one Tab stop: the first card, or the chosen radio", () => {
    renderCards({ multiple: true });
    expect(tabStops()).toEqual([cards("checkbox")[0]]);
    cleanup();
    renderCards({ multiple: false, selected: ["b"] });
    expect(tabStops()).toEqual([cards("radio")[1]]);
  });

  it("moves focus with the arrow keys, wrapping round, and Home and End; arrows never select", () => {
    const { onSelect, onDeselect } = renderCards();
    const [a, b, c] = cards("checkbox") as [HTMLElement, HTMLElement, HTMLElement];
    act(() => a.focus());
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(b).toHaveFocus();
    fireEvent.keyDown(b, { key: "ArrowDown" });
    expect(c).toHaveFocus();
    fireEvent.keyDown(c, { key: "ArrowRight" });
    expect(a).toHaveFocus();
    fireEvent.keyDown(a, { key: "ArrowLeft" });
    expect(c).toHaveFocus();
    fireEvent.keyDown(c, { key: "ArrowUp" });
    expect(b).toHaveFocus();
    fireEvent.keyDown(b, { key: "Home" });
    expect(a).toHaveFocus();
    fireEvent.keyDown(a, { key: "End" });
    expect(c).toHaveFocus();
    // The Tab stop follows focus, so Tab out and back in returns to the same card.
    expect(tabStops()).toEqual([c]);
    expect(onSelect).not.toHaveBeenCalled();
    expect(onDeselect).not.toHaveBeenCalled();
  });

  it("moves focus in a radio group with the arrow keys and Home and End, and never selects on the way", () => {
    // A browser radio group selects as focus moves; here that would commit an answer she did not choose.
    const { onSelect, onDeselect } = renderCards({ multiple: false, selected: [] });
    const [a, b, c] = cards("radio") as [HTMLElement, HTMLElement, HTMLElement];
    act(() => a.focus());
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(b).toHaveFocus();
    fireEvent.keyDown(b, { key: "ArrowLeft" });
    expect(a).toHaveFocus();
    fireEvent.keyDown(a, { key: "End" });
    expect(c).toHaveFocus();
    fireEvent.keyDown(c, { key: "Home" });
    expect(a).toHaveFocus();
    expect(onSelect).not.toHaveBeenCalled();
    expect(onDeselect).not.toHaveBeenCalled();
  });

  it("keeps the arrow keys, Home, End and Enter from scrolling the page", () => {
    renderCards();
    const [a] = cards("checkbox") as [HTMLElement];
    act(() => a.focus());
    const focused = () => document.activeElement as HTMLElement;
    for (const key of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End", "Enter"]) {
      expect(fireEvent.keyDown(focused(), { key }), key).toBe(false);
    }
  });

  it("toggles once for a held Space or Enter: key repeats do not toggle again", () => {
    // A native checkbox toggles once per press. Each repeat would also be one more change for undo.
    const { onSelect, onDeselect } = renderCards({ selected: ["b"] });
    const [a, b] = cards("checkbox") as [HTMLElement, HTMLElement];
    act(() => a.focus());
    fireEvent.keyDown(a, { key: " " });
    expect(fireEvent.keyDown(a, { key: " ", repeat: true })).toBe(false);
    expect(fireEvent.keyDown(a, { key: " ", repeat: true })).toBe(false);
    expect(onSelect).toHaveBeenCalledTimes(1);
    act(() => b.focus());
    fireEvent.keyDown(b, { key: "Enter" });
    expect(fireEvent.keyDown(b, { key: "Enter", repeat: true })).toBe(false);
    expect(onDeselect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("toggles a checkbox with Space or Enter, and keeps Space from scrolling the page", () => {
    const { onSelect, onDeselect } = renderCards({ selected: ["b"] });
    const [a, b] = cards("checkbox") as [HTMLElement, HTMLElement];
    act(() => a.focus());
    expect(fireEvent.keyDown(a, { key: " " })).toBe(false);
    expect(onSelect).toHaveBeenLastCalledWith("a");
    act(() => b.focus());
    fireEvent.keyDown(b, { key: "Enter" });
    expect(onDeselect).toHaveBeenLastCalledWith("b");
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("chooses a radio with Space or Enter; choosing the chosen one again does nothing", () => {
    const { onSelect, onDeselect } = renderCards({ multiple: false, selected: ["a"] });
    const [a, b] = cards("radio") as [HTMLElement, HTMLElement];
    act(() => b.focus());
    fireEvent.keyDown(b, { key: "Enter" });
    expect(onSelect).toHaveBeenLastCalledWith("b");
    act(() => a.focus());
    fireEvent.keyDown(a, { key: " " });
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onDeselect).not.toHaveBeenCalled();
  });

  it("leaves other keys alone (Tab, letters)", () => {
    const { onSelect } = renderCards();
    const [a] = cards("checkbox") as [HTMLElement];
    act(() => a.focus());
    expect(fireEvent.keyDown(a, { key: "Tab" })).toBe(true);
    expect(fireEvent.keyDown(a, { key: "x" })).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("works by click too, and the clicked card becomes the Tab stop", () => {
    const { onSelect, onDeselect } = renderCards({ selected: ["c"] });
    const [, b, c] = cards("checkbox") as [HTMLElement, HTMLElement, HTMLElement];
    fireEvent.click(b);
    expect(onSelect).toHaveBeenLastCalledWith("b");
    fireEvent.click(c);
    expect(onDeselect).toHaveBeenLastCalledWith("c");
    expect(tabStops()).toEqual([c]);
  });
});

describe("SelectableCards: controlled from outside", () => {
  it("shows only what `selected` says: a press asks, the runner decides, undo takes it back", () => {
    const { onSelect, rerender } = renderCards({ selected: [] });
    const [a] = cards("checkbox") as [HTMLElement];
    fireEvent.click(a);
    expect(onSelect).toHaveBeenCalledWith("a");
    expect(a).toHaveAttribute("aria-checked", "false");
    rerender({ selected: ["a"] });
    expect(a).toHaveAttribute("aria-checked", "true");
    rerender({ selected: [] });
    expect(a).toHaveAttribute("aria-checked", "false");
  });

  it("moves the Tab stop back into the group when the options change under it", () => {
    const { rerender } = renderCards();
    const last = cards("checkbox")[2] as HTMLElement;
    act(() => last.focus());
    expect(tabStops()).toEqual([last]);
    rerender({ options: [{ id: "x", text: "1" }, { id: "y", text: "2" }] });
    expect(tabStops()).toEqual([cards("checkbox")[0]]);
  });
});

describe("SelectableCards: no correct mark", () => {
  it("has no `correct` in its props or its options", () => {
    expectTypeOf<Props>().not.toHaveProperty("correct");
    expectTypeOf<Props["options"][number]>().not.toHaveProperty("correct");
    expectTypeOf<Props["options"][number]>().toEqualTypeOf<{ readonly id: string; readonly text: string }>();
  });

  it("shows nothing of a `correct` key slipped in at run time", () => {
    const slipped = OPTIONS.map((option, i) => ({ ...option, correct: i === 1 }));
    renderCards({ multiple: false, options: slipped });
    const shapes = cards("radio").map((card) =>
      [...card.attributes].map((attr) => (attr.name === "tabindex" ? attr.name : `${attr.name}=${attr.value}`)).join(" "),
    );
    expect(new Set(shapes.slice(1)).size).toBe(1);
    expect(document.body.innerHTML).not.toMatch(/correct/i);
  });
});

describe("SelectableCards: D1 pick B, Box tiles at 72 px", () => {
  it("makes every card at least 48 by 48 px: 72 px tiles", () => {
    renderCards();
    for (const card of cards("checkbox")) {
      expect(card.style.minHeight).toBe("72px");
      expect(Number.parseFloat(card.style.minWidth)).toBeGreaterThanOrEqual(48);
    }
    expect(BOX_TILES.size).toBe(72);
  });

  it("draws cream tiles with a box at the left for MULTI", () => {
    renderCards({ multiple: true });
    for (const card of cards("checkbox")) {
      expect(hasColour(card.style.backgroundColor, BOX_TILES.cream)).toBe(true);
      const box = mark(card);
      expect(box).toHaveAttribute("data-mark", "box");
      expect(card.firstElementChild).toBe(box);
      expect(box?.style.borderRadius).toBe("8px");
    }
  });

  it("draws a dot at the left for CHOICE and why", () => {
    renderCards({ multiple: false });
    for (const card of cards("radio")) {
      const dot = mark(card);
      expect(dot).toHaveAttribute("data-mark", "dot");
      expect(card.firstElementChild).toBe(dot);
      expect(dot?.style.borderRadius).toBe("50%");
    }
  });

  it("turns a selected card mint and fills its box or dot", () => {
    renderCards({ multiple: true, selected: ["b"] });
    const [a, b] = cards("checkbox") as [HTMLElement, HTMLElement];
    expect(hasColour(b.style.backgroundColor, BOX_TILES.mintTint)).toBe(true);
    expect(hasColour(b.style.borderColor, BOX_TILES.mint)).toBe(true);
    expect(fill(b)).not.toBeNull();
    expect(hasColour(fill(b)?.style.backgroundColor ?? "", BOX_TILES.mint)).toBe(true);
    expect(hasColour(a.style.backgroundColor, BOX_TILES.cream)).toBe(true);
    expect(fill(a)).toBeNull();
    cleanup();
    renderCards({ multiple: false, selected: ["a"] });
    const radio = cards("radio")[0] as HTMLElement;
    expect(hasColour(radio.style.backgroundColor, BOX_TILES.mintTint)).toBe(true);
    expect(hasColour(fill(radio)?.style.backgroundColor ?? "", BOX_TILES.mint)).toBe(true);
  });

  it("shows keyboard focus as a yellow and dark double ring, on a plain and on a selected card", () => {
    renderCards({ selected: ["b"] });
    const [a, b] = cards("checkbox") as [HTMLElement, HTMLElement];
    expect(a.style.boxShadow).toBe("");
    act(() => a.focus());
    const ring = a.style.boxShadow;
    expect(hasColour(ring, BOX_TILES.sun)).toBe(true);
    expect(hasColour(ring, BOX_TILES.ink)).toBe(true);
    // The dark ring lies outside the yellow one, so one of the two shows on any background.
    expect(ring.indexOf("5px")).toBeLessThan(ring.indexOf("8px"));
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(a.style.boxShadow).toBe("");
    expect(b.style.boxShadow).toBe(ring);
    act(() => b.blur());
    expect(b.style.boxShadow).toBe("");
  });

  it("draws no ring on a card focused by a pointer, and draws it again at the next key", () => {
    renderCards();
    const [a, b] = cards("checkbox") as [HTMLElement, HTMLElement];
    fireEvent.pointerDown(a);
    act(() => a.focus());
    fireEvent.click(a);
    expect(a).toHaveFocus();
    expect(a.style.boxShadow).toBe("");
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(hasColour(b.style.boxShadow, BOX_TILES.sun)).toBe(true);
  });

  it("draws the ring when Tab brings focus back into the group after a click elsewhere", () => {
    renderCards();
    const [a] = cards("checkbox") as [HTMLElement];
    const outside = document.body.appendChild(document.createElement("button"));
    fireEvent.pointerDown(a);
    act(() => a.focus());
    fireEvent.click(a);
    expect(a.style.boxShadow).toBe("");
    // The Tab key is pressed on the button outside, so no card sees it; only the focus comes back.
    act(() => outside.focus());
    act(() => a.focus());
    expect(hasColour(a.style.boxShadow, BOX_TILES.sun)).toBe(true);
    outside.remove();
  });

  it("draws the ring at the next arrow after a press on the focused card that ends without a click", () => {
    // She presses the card that has focus and drags off, or right-clicks it: no focus event, no click.
    renderCards();
    const [a, b] = cards("checkbox") as [HTMLElement, HTMLElement];
    act(() => a.focus());
    expect(hasColour(a.style.boxShadow, BOX_TILES.sun)).toBe(true);
    fireEvent.pointerDown(a);
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(b).toHaveFocus();
    expect(hasColour(b.style.boxShadow, BOX_TILES.sun)).toBe(true);
  });

  it("draws the ring at the next arrow after a touch press on another card that gave it no focus", () => {
    // A finger slid off card b: b got a press but no focus and no click. The arrow then lands on b.
    renderCards();
    const [a, b] = cards("checkbox") as [HTMLElement, HTMLElement];
    act(() => a.focus());
    fireEvent.pointerDown(b);
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(b).toHaveFocus();
    expect(hasColour(b.style.boxShadow, BOX_TILES.sun)).toBe(true);
  });

  it("draws the ring when Tab comes back after a press on the focused card that ended without a click", () => {
    renderCards();
    const [a] = cards("checkbox") as [HTMLElement];
    const outside = document.body.appendChild(document.createElement("button"));
    act(() => a.focus());
    fireEvent.pointerDown(a);
    // Focus leaves with no key on the card (a click elsewhere); Tab on the button brings it back.
    act(() => outside.focus());
    act(() => a.focus());
    expect(hasColour(a.style.boxShadow, BOX_TILES.sun)).toBe(true);
    outside.remove();
  });

  it("draws the ring when Tab comes in after a press that was cancelled", () => {
    renderCards();
    const [a] = cards("checkbox") as [HTMLElement];
    const outside = document.body.appendChild(document.createElement("button"));
    fireEvent.pointerDown(a);
    fireEvent.pointerCancel(a);
    act(() => outside.focus());
    act(() => a.focus());
    expect(hasColour(a.style.boxShadow, BOX_TILES.sun)).toBe(true);
    outside.remove();
  });

  it("draws no ring on a card pressed while another card has focus", () => {
    // The press on b blurs a before b gets focus: that blur must not end b's press.
    renderCards();
    const [a, b] = cards("checkbox") as [HTMLElement, HTMLElement];
    act(() => a.focus());
    fireEvent.pointerDown(b);
    act(() => b.focus());
    fireEvent.click(b);
    expect(b).toHaveFocus();
    expect(b.style.boxShadow).toBe("");
  });

  it("pops the mark in with a spring, and only fades it in calm mode (ADR-0018)", () => {
    const calm = markTransition(true);
    expect(JSON.stringify(calm)).not.toMatch(/spring|scale|stiffness|damping|bounce/i);
    expect(calm.initial).toEqual({ opacity: 0 });
    const lively = markTransition(false);
    expect(lively.initial).toEqual({ scale: 0 });
  });

  it.each([
    ["on", true],
    ["off", false],
  ] as const)("gives the rendered mark the calm transition when calm mode is %s", (stored, calm) => {
    localStorage.setItem("ki-tty.calm", stored);
    try {
      const { rerender } = renderCards({ selected: [] });
      rerender({ selected: ["a"] });
      const entering = fill(cards("checkbox")[0] as HTMLElement);
      expect(entering).not.toBeNull();
      if (calm) {
        expect(entering?.style.transform).toBe("");
        expect(entering?.style.opacity).toBe("0");
      } else {
        expect(entering?.style.transform).toMatch(/scale\(0\)/);
      }
    } finally {
      localStorage.clear();
    }
  });
});

