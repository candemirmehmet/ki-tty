// The flow of one story module (task 0028): its scenarios in the order written, then, if it has a
// practice generator, a calm offer of a round with new numbers. The offer comes again after every
// round, and she can stop there with no comment. The flow counts nothing she could see.
import { useRef, useState } from "react";
import { localStorageRecentDraws, nextItem } from "../practice/index.ts";
import type { DrawnParams, PracticeItem, RecentDraws, SeedSource } from "../practice/index.ts";
import type { Module, PracticeEntry, Task } from "../schemas/story.ts";
import { KittySpeaks } from "./Bubble.tsx";
import type { UiTexts } from "./data/load.ts";
import { KiTty } from "./KiTty.tsx";
import type { CatId } from "./KiTty.tsx";
import { useLanguage } from "./language.tsx";
import { Line } from "./Line.tsx";
import { TARGET } from "./target.ts";
import { TaskScreen } from "./TaskScreen.tsx";

export interface FlowProps {
  readonly story: Module;
  readonly ui: UiTexts;
  readonly cat?: CatId;
  /** A new seed per task; random if left out. */
  readonly seeds?: SeedSource;
  /** The numbers of the last rounds, which the next round avoids; kept on the device if left out. */
  readonly draws?: RecentDraws;
}

type Stage =
  | { readonly at: "scenario"; readonly index: number; readonly seed: number }
  | { readonly at: "offer" }
  // `turn` only gives each round its own screen state; it is never shown.
  | { readonly at: "round"; readonly item: PracticeItem; readonly turn: number }
  | { readonly at: "stopped" };

const randomSeed: SeedSource = () => Math.floor(Math.random() * 2 ** 32);

function deviceDraws(): RecentDraws {
  let storage: Storage | undefined;
  try {
    storage = window.localStorage;
  } catch {
    // Storage is blocked: the rounds of this visit still differ.
  }
  return localStorageRecentDraws(storage);
}

/**
 * The practice parameters that would draw the cards of `task` again, read back through the
 * generator's face props: `left: a` makes a card's `left` the value of `a`. Nothing if the task's
 * cards do not give every parameter one number.
 */
function paramsOfCards(task: Task, practice: PracticeEntry): DrawnParams | undefined {
  const names = Object.keys(practice.params ?? {});
  const paramOfProp = new Map<string, string>();
  for (const face of Object.values(practice.cards?.faces ?? {})) {
    for (const [prop, source] of Object.entries(face.props ?? {})) {
      if (names.includes(source) && !paramOfProp.has(prop)) paramOfProp.set(prop, source);
    }
  }
  const params = new Map<string, number>();
  for (const step of task.steps) {
    const cards = step.props?.cards;
    if (typeof cards !== "object" || cards === null) continue;
    for (const card of Object.values(cards)) {
      if (typeof card !== "object" || card === null) continue;
      for (const [prop, value] of Object.entries(card)) {
        const name = paramOfProp.get(prop);
        if (name === undefined) continue;
        if (typeof value !== "number" || (params.get(name) ?? value) !== value) return undefined;
        params.set(name, value);
      }
    }
  }
  return names.length > 0 && names.every((name) => params.has(name)) ? Object.fromEntries(params) : undefined;
}

const LOOK = `
.kt-offer { display: grid; grid-template-columns: minmax(260px, 36%) 1fr; gap: 24px; align-items: center; height: 100%; }
.kt-offer-choices { display: flex; flex-wrap: wrap; gap: 16px; }
.kt-offer-button { box-sizing: border-box; min-height: 64px; padding: 0 26px; font-size: 21px; font-weight: bold; color: #2B1D12; background: #FFFFFF; border: 3px solid #2B1D12; border-radius: 999px; }
.kt-offer-button[data-choice="yes"] { background: #FFD23F; }
.kt-rest { display: grid; place-items: center; height: 100%; }
.kt-rest > .kt-kitty { width: 240px; }
`;

export function Flow({ story, ui, cat = "peach", seeds = randomSeed, draws }: FlowProps) {
  const { lang } = useLanguage();
  const scenarios = story.entries.filter((entry) => entry.kind === "scenario");
  const practice = story.entries.find((entry) => entry.kind === "practice");
  const [store] = useState(() => draws ?? deviceDraws());
  const turns = useRef(0);
  const afterScenarios: Stage = practice === undefined ? { at: "stopped" } : { at: "offer" };
  const [stage, setStage] = useState<Stage>(() => (scenarios.length > 0 ? { at: "scenario", index: 0, seed: seeds() } : afterScenarios));

  const look = (
    <style href="ki-tty-flow" precedence="default">
      {LOOK}
    </style>
  );

  if (stage.at === "scenario") {
    const task = scenarios[stage.index];
    const next = stage.index + 1;
    return (
      task !== undefined && (
        <TaskScreen
          key={task.id}
          task={task}
          seed={stage.seed}
          ui={ui}
          cat={cat}
          onDone={() => {
            if (next < scenarios.length) return setStage({ at: "scenario", index: next, seed: seeds() });
            // The first round says "new numbers", so it avoids the numbers she has just seen on these cards.
            const seen = practice === undefined ? undefined : paramsOfCards(task, practice);
            if (practice !== undefined && seen !== undefined) store.remember(practice.id, seen);
            setStage(afterScenarios);
          }}
        />
      )
    );
  }

  if (stage.at === "round") {
    const { item, turn } = stage;
    return <TaskScreen key={turn} task={item.task} seed={item.seed} values={item.values} ui={ui} cat={cat} onDone={() => setStage({ at: "offer" })} />;
  }

  if (stage.at === "offer" && practice !== undefined) {
    // Drawn in the press, not while rendering: the draw is remembered, so it must happen once.
    const another = () => {
      turns.current += 1;
      setStage({ at: "round", item: nextItem(practice, "warmup", seeds, store, { module: story.id }), turn: turns.current });
    };
    return (
      <div className="kt-offer">
        {look}
        <KittySpeaks cat={cat} line={{ text: ui.text("anotherRound", lang), mood: "curious" }} lang={lang} ui={ui} />
        <div className="kt-offer-choices">
          <button type="button" className="kt-offer-button" data-choice="yes" style={TARGET} onClick={another}>
            <Line text={ui.text("anotherRoundYes", lang)} lang={lang} />
          </button>
          <button type="button" className="kt-offer-button" style={TARGET} onClick={() => setStage({ at: "stopped" })}>
            <Line text={ui.text("stop", lang)} lang={lang} />
          </button>
        </div>
      </div>
    );
  }

  // She stopped: KI-tty stays, and nothing is said about it.
  return (
    <div className="kt-rest">
      {look}
      <KiTty cat={cat} mood="curious" />
    </div>
  );
}
