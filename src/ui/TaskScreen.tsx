// The task screen (task 0028, D2): plays one task through the runner. Left KI-tty with her bubble,
// right the task card, the step's widget and the action row. Everything KI-tty says comes from the
// task's own lines and every button label from the ui module; the screen shows no count of anything.
import { useEffect, useReducer, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { fillPlaceholders } from "../engine/line/index.ts";
import type { PlaceholderValues } from "../engine/line/index.ts";
import { react, reduce, start, view } from "../engine/runner/index.ts";
import type { Action, RunnerState } from "../engine/runner/index.ts";
import type { Lang, Line as StoryLine, Task } from "../schemas/story.ts";
import { KittySpeaks } from "./Bubble.tsx";
import type { UiLine, UiTexts } from "./data/load.ts";
import type { CatId } from "./KiTty.tsx";
import { useLanguage } from "./language.tsx";
import { Line } from "./Line.tsx";
import { TARGET } from "./target.ts";
import { TaskCard } from "./TaskCard.tsx";
import { widgetFor } from "./widgets/index.ts";

export interface TaskScreenProps {
  /** A scenario as loaded, or a practice item's task. A new task needs a new `key`: the screen keeps its state. */
  readonly task: Task;
  /** Orders the why options. */
  readonly seed: number;
  /** A practice item's drawn values. */
  readonly values?: PlaceholderValues;
  readonly ui: UiTexts;
  readonly cat?: CatId;
  /** Called once, when she has left the last reaction. */
  readonly onDone?: () => void;
}

interface Played {
  readonly run: RunnerState;
  /** What KI-tty said last. It stays in the bubble while she works, so the bubble is never empty. */
  readonly said: readonly StoryLine[];
}

type ScreenAction = Exclude<Action, { type: "react" } | { type: "skip" }>;

function play(state: Played, action: ScreenAction): Played {
  let run = reduce(state.run, action);
  // The reaction shows at once and then waits for her.
  if (action.type === "check") run = react(run);
  if (run === state.run) return state;
  if (action.type === "hint") return { run, said: run.hints.slice(-1) };
  const bubble = view(run).bubble;
  return { run, said: bubble.length > 0 ? bubble : state.said };
}

function begin({ task, seed, values }: Pick<TaskScreenProps, "task" | "seed" | "values">): Played {
  const run = start(task, { seed, values });
  return { run, said: view(run).bubble };
}

const LOOK = `
.kt-task { display: grid; grid-template-columns: minmax(260px, 36%) 1fr; gap: 24px; align-items: start; height: 100%; }
.kt-task-work { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.kt-task-work > .kt-card { max-width: none; padding: 16px 22px; font-size: 19px; }
.kt-task-row { display: flex; align-items: center; gap: 12px; min-height: 56px; }
.kt-task-button { box-sizing: border-box; padding: 0 22px; font-size: 19px; font-weight: bold; color: #2B1D12; background: #FFFFFF; border: 3px solid #2B1D12; border-radius: 999px; }
.kt-task-button[aria-disabled="true"] { cursor: default; background: transparent; border-style: dashed; }
.kt-task-slot { margin-left: auto; min-width: 160px; min-height: 56px; }
.kt-task-slot[data-does="check"]:not([aria-disabled="true"]) { background: #2EC4B6; }
.kt-task-slot[data-does="continue"] { background: #FFD23F; }
.kt-task-cue { margin: 0; min-height: 1.45em; font-size: 19px; line-height: 1.45; color: #2B1D12; }
`;

export function TaskScreen({ task, seed, values, ui, cat = "peach", onDone }: TaskScreenProps) {
  const { lang } = useLanguage();
  const [{ run, said }, commit] = useReducer(play, { task, seed, values }, begin);
  // The check button pressed too early: the cue line under the row, until her next action.
  const [cue, setCue] = useState(false);
  const dispatch = (action: ScreenAction) => {
    setCue(false);
    commit(action);
  };
  const shown = view(run);
  const done = shown.phase === "done";
  // Only the end of the task calls onDone, not a new callback from the parent; the ref holds the latest one.
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });
  useEffect(() => {
    if (done) onDoneRef.current?.();
  }, [done]);

  const text = (line: StoryLine) => fillPlaceholders(line[lang], lang, shown.values ?? {});
  const step = done ? undefined : run.task.steps[run.step];
  const answering = step !== undefined && step.kind !== "scene";
  const reacting = shown.phase === "reaction";
  const Widget = widgetFor(shown.widget);

  const slot: { line: UiLine; does: "check" | "continue"; off: boolean } =
    reacting || !answering
      ? { line: reacting && shown.path.at(-1)?.result !== "right" ? "lookAgain" : "next", does: "continue", off: false }
      : { line: "check", does: "check", off: !shown.canCheck };

  return (
    <div className="kt-task">
      <style href="ki-tty-task" precedence="default">
        {LOOK}
      </style>
      <KittySpeaks cat={cat} line={{ text: said.map((line) => text(line)).join(" "), ...moodOf(said) }} lang={lang} ui={ui} />
      <div className="kt-task-work">
        {shown.card !== undefined && <TaskCard text={text(shown.card)} lang={lang} ui={ui} />}
        {answering && (
          <Widget
            options={shown.options.map((option) => ({ id: option.id, text: text(option.text) }))}
            selected={shown.selected}
            multiple={step.kind !== "why" && step.check.type === "MULTI"}
            why={step.kind === "why"}
            props={shown.props}
            widgetActions={shown.widgetActions}
            live={!reacting}
            label={text(step.kind === "why" ? step.prompt : (run.task.channels[0]?.prompt ?? run.task.bubble))}
            lang={lang}
            ui={ui}
            values={shown.values}
            dispatch={dispatch}
          />
        )}
        {!done && (
          <div className="kt-task-row">
            {answering && (
              <>
                <RowButton line="undo" off={!shown.canUndo} onPress={() => dispatch({ type: "undo" })} onOff={() => setCue(false)} ui={ui} lang={lang} />
                <RowButton line="hint" off={reacting || !shown.canAskHint} onPress={() => dispatch({ type: "hint" })} onOff={() => setCue(false)} ui={ui} lang={lang} />
              </>
            )}
            <RowButton
              line={slot.line}
              off={slot.off}
              onPress={() => dispatch({ type: slot.does })}
              onOff={() => setCue(slot.does === "check")}
              ui={ui}
              lang={lang}
              slot={slot.does}
            />
          </div>
        )}
        {!done && (
          // Always there, so the cue takes reserved room and nothing below it moves.
          <p className="kt-task-cue" aria-live="polite">
            {cue && <Line text={ui.text("pickFirst", lang)} lang={lang} />}
          </p>
        )}
      </div>
    </div>
  );
}

function moodOf(said: readonly StoryLine[]) {
  const mood = said.at(-1)?.mood;
  return mood === undefined ? {} : { mood };
}

interface RowButtonProps {
  readonly line: UiLine;
  /** Shown and still a Tab stop, but a press does nothing. */
  readonly off: boolean;
  readonly onPress: () => void;
  /** A press while `off`. */
  readonly onOff?: () => void;
  readonly ui: UiTexts;
  readonly lang: Lang;
  /** The one forward button: it changes its word in place, so a double press must not reach the next one. */
  readonly slot?: "check" | "continue";
}

function RowButton({ line, off, onPress, onOff, ui, lang, slot }: RowButtonProps) {
  const onClick = (event: MouseEvent) => {
    if (slot !== undefined && event.detail > 1) return;
    if (off) {
      onOff?.();
      return;
    }
    onPress();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (slot !== undefined && event.repeat) event.preventDefault();
  };
  return (
    <button
      type="button"
      className={slot === undefined ? "kt-task-button" : "kt-task-button kt-task-slot"}
      data-does={slot}
      style={TARGET}
      aria-disabled={off ? true : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <Line text={ui.text(line, lang)} lang={lang} />
    </button>
  );
}
