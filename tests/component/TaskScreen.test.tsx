// Task 0028, criterion 2: the task screen plays a compiled task through the runner. One test per
// behaviour she can see. The scenario is content/fixtures/task-screen/fixture-screen.yaml; the
// interface lines are the real content/src/ui.yaml, read through the loader, never written here.
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Lang, Task } from "../../src/schemas/story.ts";
import { loadShellData } from "../../src/ui/data/load.ts";
import type { ShellData } from "../../src/ui/data/load.ts";
import { Shell } from "../../src/ui/Shell.tsx";
import { TaskScreen } from "../../src/ui/TaskScreen.tsx";
import { compile, root, tempDir } from "../compiler/helpers.ts";
import { fakeFetch, ORIGIN, stubReducedMotion } from "./shell-fixture.ts";

let data: ShellData;
let task: Task;
let requests: unknown[];

beforeAll(async () => {
  const src = join(tempDir(), "src");
  mkdirSync(src);
  copyFileSync(join(root, "content/src/ui.yaml"), join(src, "ui.yaml"));
  copyFileSync(join(root, "content/fixtures/task-screen/fixture-screen.yaml"), join(src, "fixture-screen.yaml"));
  const result = compile(src);
  if (!result.ok) throw new Error(`the fixture did not compile: ${JSON.stringify(result.diagnostics)}`);
  const fake = fakeFetch(result.out);
  requests = fake.requests;
  data = await loadShellData({ fetch: fake.fetch, origin: ORIGIN });
  const entry = data.stories.flatMap((story) => story.entries).find((e) => e.id === "fixture-screen.play");
  if (entry?.kind !== "scenario") throw new Error("the fixture scenario was not loaded");
  task = entry;
});

beforeEach(() => {
  localStorage.clear();
  stubReducedMotion(false);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const onDone = vi.fn();
function play() {
  onDone.mockClear();
  render(
    <Shell data={data}>
      <TaskScreen task={task} seed={1} ui={data.ui} onDone={onDone} />
    </Shell>,
  );
}

const ui = (name: Parameters<ShellData["ui"]["text"]>[0], lang: Lang = "de") => data.ui.text(name, lang);
const button = (name: Parameters<ShellData["ui"]["text"]>[0], lang: Lang = "de") => screen.getByRole("button", { name: ui(name, lang) });
const press = (name: Parameters<ShellData["ui"]["text"]>[0]) => fireEvent.click(button(name));
const bubble = (lang: Lang = "de") => screen.getByRole("status", { name: ui("bubble", lang) });
const tick = (name: string) => fireEvent.click(screen.getByRole("checkbox", { name }));
const main = () => screen.getByRole("main");

describe("TaskScreen", () => {
  it("plays the fixture scenario to the end, with no request after load", () => {
    const loaded = requests.length;
    play();
    expect(bubble()).toHaveTextContent("Probeblase Anfang");
    expect(screen.getByRole("region", { name: ui("taskCard") })).toHaveTextContent("Probekarte Auftrag");
    expect(screen.getByRole("img", { name: "KI-tty" })).toHaveAttribute("data-cat", "peach");
    expect(button("check")).toHaveAttribute("aria-disabled", "true");

    tick("Probeoption plus");
    tick("Probeoption mal");
    press("check");
    expect(bubble()).toHaveTextContent("Proberichtig Auswahl");
    expect(screen.getByRole("img", { name: "KI-tty" })).toHaveAttribute("data-mood", "happy");
    press("next");

    // The why step: its question in the bubble, one pick.
    expect(bubble()).toHaveTextContent("Probefrage Warum");
    fireEvent.click(screen.getByRole("radio", { name: "Probegrund Reihenfolge" }));
    press("check");
    expect(bubble()).toHaveTextContent("Proberichtig Warum");
    expect(onDone).not.toHaveBeenCalled();
    press("next");
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(requests).toHaveLength(loaded);
  });

  it("lets Tab reach every why option, so Tab, Enter and Space are enough", () => {
    play();
    tick("Probeoption plus");
    tick("Probeoption mal");
    press("check");
    press("next");
    const options = screen.getAllByRole("radio");
    expect(options.length).toBeGreaterThan(1);
    for (const option of options) expect(option.tabIndex).toBe(0);
    // Space on the last one chooses it, with no arrow key before.
    const last = options.at(-1)!;
    last.focus();
    fireEvent.keyDown(last, { key: " " });
    expect(last).toBeChecked();
  });

  it("shows a hint only after she asks, in the task's order, and never more than three", () => {
    play();
    const hints = ["Probehinweis Strategie", "Probehinweis Bild", "Probehinweis Schritt"];
    tick("Probeoption plus");
    for (const hint of hints) expect(main()).not.toHaveTextContent(hint);
    for (const hint of hints) {
      press("hint");
      expect(bubble()).toHaveTextContent(hint);
    }
    expect(button("hint")).toHaveAttribute("aria-disabled", "true");
    press("hint");
    expect(bubble()).toHaveTextContent(hints[2]!);
    // Asking changed nothing of her work.
    expect(screen.getByRole("checkbox", { name: "Probeoption plus" })).toBeChecked();
  });

  it("keeps a reaction until she presses the button, then lets her look again with her ticks kept", () => {
    vi.useFakeTimers();
    play();
    for (const name of ["Probeoption plus", "Probeoption mal", "Probeoption minus"]) tick(name);
    press("check");
    act(() => {
      vi.advanceTimersByTime(10 * 60 * 1000);
    });
    expect(bubble()).toHaveTextContent("Probeausrutscher alle");
    // Read-only while KI-tty reacts: a press on a tile changes nothing.
    tick("Probeoption minus");
    expect(screen.getByRole("checkbox", { name: "Probeoption minus" })).toBeChecked();
    expect(screen.queryByRole("button", { name: ui("check") })).toBeNull();

    press("lookAgain");
    expect(screen.getAllByRole("checkbox", { checked: true })).toHaveLength(3);
    tick("Probeoption minus");
    press("check");
    expect(bubble()).toHaveTextContent("Proberichtig Auswahl");
  });

  it("keeps her selection and KI-tty's line when she switches the language in the middle of a task", async () => {
    play();
    tick("Probeoption mal");
    press("hint");
    fireEvent.click(screen.getByRole("button", { name: "Türkçe" }));
    expect(screen.getByRole("checkbox", { name: "Deneme seçenek kere" })).toBeChecked();
    expect(screen.getAllByRole("checkbox", { checked: true })).toHaveLength(1);
    expect(bubble("tr")).toHaveTextContent("Deneme strateji ipucu");
    expect(screen.getByRole("region", { name: ui("taskCard", "tr") })).toHaveTextContent("Deneme görev kartı");
    expect(button("check", "tr")).toBeInTheDocument();
    // One language at a time, once the old bubble lines have faded out.
    await waitFor(() => expect(main()).not.toHaveTextContent("Probe"));
  });

  it("answers an early Prüfen with the pickFirst cue, commits nothing, and drops the cue on her next action", () => {
    play();
    const cue = main().querySelector(".kt-task-cue")!;
    expect(cue).toBeEmptyDOMElement();
    expect(button("check")).toHaveAttribute("aria-disabled", "true");
    expect(button("check")).not.toBeDisabled();
    press("check");
    expect(cue).toHaveTextContent(ui("pickFirst"));
    expect(bubble()).toHaveTextContent("Probeblase Anfang");
    expect(screen.queryByRole("button", { name: ui("next") })).toBeNull();
    tick("Probeoption plus");
    expect(cue).toBeEmptyDOMElement();
  });

  it("shows no task card on the why step", () => {
    play();
    tick("Probeoption plus");
    tick("Probeoption mal");
    press("check");
    press("next");
    expect(bubble()).toHaveTextContent("Probefrage Warum");
    expect(screen.queryByRole("region", { name: ui("taskCard") })).toBeNull();
  });

  it("renders no timer, score or count in any state", () => {
    play();
    const clean = () => {
      // The fixture's texts hold no digit, so any digit would be a count the screen made up.
      expect(main().textContent).not.toMatch(/\d/);
      for (const role of ["timer", "progressbar", "meter"]) expect(within(main()).queryByRole(role)).toBeNull();
      expect(main().querySelector("progress, meter, time")).toBeNull();
    };
    clean();
    tick("Probeoption minus");
    press("hint");
    press("hint");
    clean();
    press("check"); // gentle
    clean();
    press("lookAgain");
    tick("Probeoption plus");
    press("check"); // gentle again: a second attempt on the path
    clean();
    press("lookAgain");
    tick("Probeoption minus");
    tick("Probeoption mal");
    press("check");
    clean();
    press("next");
    clean();
  });
});
