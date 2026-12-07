// Task 0028, criterion 4: the M1 flow. The opener, M1-W, then the calm offer of another round after
// each round, with new numbers every time, and a way to stop with no comment.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryRecentDraws } from "../../src/practice/index.ts";
import type { UiLine } from "../../src/ui/data/load.ts";
import { Flow } from "../../src/ui/Flow.tsx";
import { Shell } from "../../src/ui/Shell.tsx";
import { loadM1, seedsFrom } from "./m1-content.ts";
import type { M1Content } from "./m1-content.ts";
import { stubReducedMotion } from "./shell-fixture.ts";

let content: M1Content;

beforeAll(async () => {
  content = await loadM1();
});

beforeEach(() => {
  localStorage.clear();
  stubReducedMotion(false);
});
afterEach(() => vi.restoreAllMocks());

// Seeds in the order the flow asks for them: the opener, M1-W, then the rounds. The second round is
// offered the seed of the first one again and must not take it.
function play(seeds: readonly number[] = [1, 1, 1, 1, 2]) {
  render(
    <Shell data={content.data}>
      <Flow story={content.m1} ui={content.data.ui} seeds={seedsFrom(seeds)} draws={memoryRecentDraws()} />
    </Shell>,
  );
}

const main = () => screen.getByRole("main");
const press = (line: UiLine) => fireEvent.click(screen.getByRole("button", { name: content.ui(line) }));
const bubble = () => screen.getByRole("status", { name: content.ui("bubble") });
/** The calculations on the cards, as written on them. */
const cards = () => screen.getAllByRole("group").flatMap((group) => (within(group).queryAllByRole("checkbox").length === 1 ? [group.getAttribute("aria-label") ?? ""] : []));

// Ticks every card that is not a minus card and checks: the right answer of M1-W and of every round.
function solveCards() {
  for (const name of cards()) {
    if (!name.includes("−")) fireEvent.click(within(screen.getByRole("group", { name })).getByRole("checkbox"));
  }
  press("check");
  expect(screen.getByRole("img", { name: "KI-tty" })).toHaveAttribute("data-mood", "happy");
  press("next");
}

function playToTheOffer() {
  press("next"); // the opener
  solveCards(); // M1-W
  fireEvent.click(screen.getByRole("radio", { name: /dieselben Dinge/ }));
  press("check");
  press("next");
}

describe("the M1 flow", () => {
  it("goes from the opener through M1-W to a second practice round, with new numbers each round", () => {
    const loaded = content.requests.length;
    play();
    expect(bubble()).toHaveTextContent("Dede");
    press("next");
    expect(cards()).toEqual(["8 + 5", "8 × 5", "8 − 5"]);
    solveCards();
    fireEvent.click(screen.getByRole("radio", { name: /dieselben Dinge/ }));
    press("check");
    press("next");

    expect(bubble()).toHaveTextContent(content.ui("anotherRound"));
    press("anotherRoundYes");
    const first = cards();
    expect(first).toHaveLength(3);
    expect(first).not.toContain("8 + 5");
    solveCards();

    // The offer comes again after the round.
    expect(bubble()).toHaveTextContent(content.ui("anotherRound"));
    press("anotherRoundYes");
    const second = cards();
    expect(second).toHaveLength(3);
    for (const name of second) expect(first).not.toContain(name);
    solveCards();
    expect(bubble()).toHaveTextContent(content.ui("anotherRound"));
    expect(content.requests).toHaveLength(loaded);
  });

  it("does not show the numbers of M1-W again in the first round", () => {
    // Seed 47 draws 8 and 5, the numbers of M1-W.
    play([1, 1, 47]);
    playToTheOffer();
    press("anotherRoundYes");
    const first = cards();
    expect(first).toHaveLength(3);
    for (const name of ["8 + 5", "8 × 5", "8 − 5"]) expect(first).not.toContain(name);
  });

  it("lets her stop at the offer, and says nothing about it", () => {
    play();
    playToTheOffer();
    press("stop");
    expect(screen.getByRole("img", { name: "KI-tty" })).toBeInTheDocument();
    expect(main()).toHaveTextContent("");
    expect(within(main()).queryByRole("button")).toBeNull();
    expect(within(main()).queryByRole("status")).toBeNull();
  });

  it("shows no count of rounds, no timer and no score at the offer", () => {
    play();
    playToTheOffer();
    const clean = () => {
      // The offer's lines hold no digit, so any digit would be a count the screen made up.
      expect(main().textContent).not.toMatch(/\d/);
      for (const role of ["timer", "progressbar", "meter"]) expect(within(main()).queryByRole(role)).toBeNull();
      expect(main().querySelector("progress, meter, time")).toBeNull();
    };
    clean();
    press("anotherRoundYes");
    solveCards();
    clean();
    press("anotherRoundYes");
    solveCards();
    clean();
  });
});
