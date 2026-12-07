// Task 0016: KI-tty's spoken bubble sits by her and shows the bubble line with its mood from data; the
// quiet task card is a separate element with a slot for "Nochmal hören" (SPEC section 5 rule 2 and
// section 16). Showing a task never plays the card. D1 pick A, "Comic and paper".
import { act, render, screen, within } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KittySpeaks } from "../../src/ui/Bubble.tsx";
import { CalmModeProvider } from "../../src/ui/calm.tsx";
import { loadShellData } from "../../src/ui/data/load.ts";
import type { ShellData } from "../../src/ui/data/load.ts";
import { TaskCard } from "../../src/ui/TaskCard.tsx";
import { compiledUi, fakeFetch, ORIGIN, stubReducedMotion } from "./shell-fixture.ts";

// Test text only, standing in for a compiled bubble and card line.
const BUBBLE = { de: "Wo bleibt es gleich?", tr: "Nerede aynı kalıyor?" };
const CARD = { de: "Drei Karten. Bei welchen bleibt das Ergebnis gleich?", tr: "Üç kart. Hangilerinde sonuç aynı kalıyor?" };

let data: ShellData;
beforeEach(async () => {
  localStorage.clear();
  data = await loadShellData({ fetch: fakeFetch(compiledUi()).fetch, origin: ORIGIN });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function inCalm(calm: boolean, children: ReactNode) {
  stubReducedMotion(calm);
  return <CalmModeProvider>{children}</CalmModeProvider>;
}

function screenOf(lang: "de" | "tr", replay?: ReactElement, mood?: "confused" | "proud") {
  return (
    <>
      <KittySpeaks cat="calico" line={{ text: BUBBLE[lang], ...(mood ? { mood } : {}) }} lang={lang} ui={data.ui} />
      <TaskCard text={CARD[lang]} lang={lang} ui={data.ui} replay={replay} />
    </>
  );
}

const bubble = (name = "Sprechblase") => screen.getByRole("status", { name });
const card = (name = "Aufgabe") => screen.getByRole("region", { name });
const kitty = () => screen.getByRole("img", { name: "KI-tty" });

describe("the spoken bubble", () => {
  it("sits by KI-tty, above her, and shows the bubble line", () => {
    render(inCalm(false, screenOf("de")));
    expect(bubble()).toHaveTextContent(BUBBLE.de);
    // By KI-tty: the two share one place, and the bubble comes first, its tail pointing down to her.
    const place = bubble().parentElement!;
    expect(place).toContainElement(kitty());
    expect(bubble().compareDocumentPosition(kitty()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it.each(["confused", "proud"] as const)("KI-tty takes the line's mood from data (%s)", (mood) => {
    render(inCalm(false, screenOf("de", undefined, mood)));
    expect(kitty()).toHaveAttribute("data-mood", mood);
  });

  it("KI-tty is curious when the line has no mood", () => {
    render(inCalm(false, screenOf("de")));
    expect(kitty()).toHaveAttribute("data-mood", "curious");
  });

  it("carries the line's language, and each part of the other language its own", () => {
    render(inCalm(false, <KittySpeaks cat="peach" line={{ text: "Auf Türkisch: {tr:aynı}" }} lang="de" ui={data.ui} />));
    expect(bubble()).toHaveAttribute("lang", "de-CH");
    expect(within(bubble()).getByText("aynı")).toHaveAttribute("lang", "tr");
  });

  it("in calm mode a new line fades in: its first style is opacity only", () => {
    const { rerender } = render(inCalm(true, screenOf("de")));
    rerender(inCalm(true, <KittySpeaks cat="calico" line={{ text: "Neu" }} lang="de" ui={data.ui} />));
    const fresh = screen.getByText("Neu").closest("[data-bubble-line]");
    expect(fresh).toHaveAttribute("style", "opacity: 0;");
  });

  it("outside calm mode a new line pops in: it starts small and lower", () => {
    const { rerender } = render(inCalm(false, screenOf("de")));
    rerender(inCalm(false, <KittySpeaks cat="calico" line={{ text: "Neu" }} lang="de" ui={data.ui} />));
    const fresh = screen.getByText("Neu").closest("[data-bubble-line]");
    expect(fresh?.getAttribute("style")).toMatch(/opacity: 0;.*transform:/);
  });
});

describe("the task card", () => {
  it("is a separate element from the bubble, with its own role and label", () => {
    render(inCalm(false, screenOf("de")));
    expect(card()).toHaveTextContent(CARD.de);
    expect(card()).not.toContainElement(bubble());
    expect(bubble()).not.toContainElement(card());
    expect(card()).not.toContainElement(kitty());
    expect(bubble()).not.toHaveTextContent(CARD.de);
    expect(card()).not.toHaveTextContent(BUBBLE.de);
    expect(bubble().getAttribute("role")).not.toBe(card().getAttribute("role") ?? card().tagName);
    expect(bubble()).not.toHaveAccessibleName(card().getAttribute("aria-label") ?? "");
  });

  it("takes both labels from the ui module, in the chosen language", () => {
    render(inCalm(false, screenOf("tr")));
    expect(bubble("Konuşma balonu")).toHaveAttribute("lang", "tr");
    expect(card("Görev")).toHaveAttribute("lang", "tr");
    expect(data.ui.text("bubble", "tr")).toBe("Konuşma balonu");
    expect(data.ui.text("taskCard", "de")).toBe("Aufgabe");
  });

  it("has a slot for Nochmal hören, after the text and inside the card", () => {
    render(inCalm(false, screenOf("de", <button type="button">replay stand-in</button>)));
    const replay = screen.getByRole("button", { name: "replay stand-in" });
    expect(card()).toContainElement(replay);
    const text = within(card()).getByText(CARD.de);
    expect(text.compareDocumentPosition(replay) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows no button when the slot is empty", () => {
    render(inCalm(false, screenOf("de")));
    expect(within(card()).queryByRole("button")).toBeNull();
  });

  // Fix round 1: "cond && <Button/>" gives false, "" or 0 when there is no button. None of them may leave
  // an empty slot with its margin, or a stray "0" on the card.
  it.each([
    ["undefined", undefined],
    ["null", null],
    ["false", false],
    ["an empty string", ""],
    ["0", 0],
  ])("has no slot at all when replay is %s", (_, replay) => {
    render(inCalm(false, <TaskCard text={CARD.de} lang="de" ui={data.ui} replay={replay as never} />));
    expect(card().querySelector(".kt-card-slot")).toBeNull();
    expect(card()).toHaveTextContent(new RegExp(`^${CARD.de.replace(/[.?]/g, "\\$&")}$`));
  });

  it("wraps a long unbroken word inside the paper", () => {
    render(inCalm(false, screenOf("de")));
    const css = [...document.querySelectorAll("style")].map((s) => s.textContent ?? "").join("\n");
    // jsdom has no layout, so the rule itself is checked: "anywhere" also lowers the text's min-content
    // width, so a narrow grid or flex column cannot be pushed wider by one long word.
    expect(css).toMatch(/\.kt-card-text\s*\{[^}]*overflow-wrap:\s*anywhere/);
  });

  it("carries the card's language", () => {
    render(inCalm(false, screenOf("tr")));
    expect(within(card("Görev")).getByText(CARD.tr)).toHaveAttribute("lang", "tr");
  });
});

describe("showing a task", () => {
  it("never plays the card: no play call on mount, on a language change or a new line", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const load = vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);
    const audio = vi.fn();
    vi.stubGlobal("Audio", audio);
    const speak = vi.fn();
    vi.stubGlobal("speechSynthesis", { speak, cancel: vi.fn(), getVoices: () => [] });
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    const { rerender } = render(inCalm(false, screenOf("de", <span>slot</span>)));
    await act(() => new Promise((done) => setTimeout(done, 50)));
    rerender(inCalm(false, screenOf("tr", <span>slot</span>)));
    rerender(inCalm(false, screenOf("tr", <span>slot</span>, "proud")));
    await act(() => new Promise((done) => setTimeout(done, 50)));

    expect(play).not.toHaveBeenCalled();
    expect(load).not.toHaveBeenCalled();
    expect(audio).not.toHaveBeenCalled();
    expect(speak).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(document.querySelector("audio, video")).toBeNull();
  });
});

describe("D1 pick A, Comic and paper", () => {
  it("the bubble is white with a dark outline and a tail pointing down to KI-tty", () => {
    render(inCalm(false, screenOf("de")));
    const face = bubble().querySelector("[data-bubble-line]")!;
    const look = getComputedStyle(face);
    expect(look.backgroundColor).toBe("rgb(255, 255, 255)");
    expect(look.borderTopWidth).toBe("3px");
    expect(look.borderTopStyle).toBe("solid");
    expect(look.borderTopColor).toBe("rgb(43, 29, 18)");
    expect(look.borderBottomColor).toBe("rgb(43, 29, 18)");
    const tail = face.querySelector("[data-part='tail']")!;
    expect(tail).not.toBeNull();
    expect(tail).toHaveAttribute("aria-hidden", "true");
    expect(tail.getAttribute("data-points")).toBe("down");
    expect(getComputedStyle(tail).top).toBe("100%");
  });

  it("the card is cream paper with a teal band and a soft shadow, so the two never read as one", () => {
    render(inCalm(false, screenOf("de")));
    const paper = getComputedStyle(card());
    expect(paper.backgroundColor).toBe("rgb(255, 251, 242)");
    expect(paper.borderTopWidth).toBe("12px");
    expect(paper.borderTopStyle).toBe("solid");
    expect(paper.borderTopColor).toBe("rgb(46, 196, 182)");
    expect(paper.boxShadow).not.toBe("");
    expect(paper.boxShadow).not.toBe("none");
    const face = getComputedStyle(bubble().querySelector("[data-bubble-line]")!);
    expect(face.backgroundColor).not.toBe(paper.backgroundColor);
    expect(face.borderTopColor).not.toBe(paper.borderTopColor);
    expect(face.boxShadow === "" || face.boxShadow === "none").toBe(true);
  });
});
