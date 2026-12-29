import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, Scene, Txt, celebrate, joined, shuffle, sfx, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { Board, LOOK, simulate, useRunner } from "./Board.tsx";
import { boardLines, handTarget } from "./coach.ts";
import type { Card, Sim } from "./Board.tsx";
import { findStep } from "./routines.tsx";
import type { Routine } from "./routines.tsx";
import { T } from "./text.ts";

type Variant = "plain" | "extra" | "repeat";

function setup(routine: Routine, steep: boolean) {
  const variant: Variant = !steep ? "plain" : routine.repeat && Math.random() < 0.5 ? "repeat" : "extra";
  const own: Card[] = routine.steps.map((s) => ({ id: `${routine.id}-${s.id}`, step: s }));
  const extra: Card[] = [];
  if (variant === "extra") {
    const pick = shuffle(routine.odd)[0];
    const step = pick ? findStep(pick[0], pick[1]) : undefined;
    if (step) extra.push({ id: `odd-${pick?.[0]}-${step.id}`, step, foreign: true });
  }
  if (variant === "repeat") extra.push({ id: "repeat", step: null });
  const cards = shuffle([...own, ...extra]);
  const slotCount = variant === "extra" ? own.length : cards.length;
  const repeat = variant === "repeat" && routine.repeat;
  // Recorded lines said back to back: one string glued together would match no recording.
  const intro =
    variant === "extra"
      ? joined(routine.intro, T.pExtraIntro, T.pDo)
      : repeat
        ? joined(routine.intro, T.pRepeatIntro, repeat.goal, T.pRepeatPlace)
        : joined(routine.intro, T.pDo);
  const help = variant === "extra" ? T.helpBuildExtra : repeat ? T.helpBuildRepeat : T.helpBuild;
  return {
    cards,
    slots: Array.from({ length: slotCount }, (): string | null => null),
    intro,
    build: { hint: T.doBuild, help },
    done: { hint: T.hPDone, help: T.helpPDone },
  };
}

type Phase = "build" | "run" | "done";

interface Lines {
  readonly hint: Bi;
  readonly help: Bi;
}

interface Game {
  readonly cards: readonly Card[];
  readonly slots: readonly (string | null)[];
  readonly intro: Bi;
  readonly build: Lines;
  readonly done: Lines;
}

/** Cards, a row of places and «Los»: every line spoken, every move with its sound. */
function Bench({
  routine,
  game,
  failLine,
  children,
}: {
  routine: Routine;
  game: Game;
  failLine: (sim: Sim) => Bi;
  /** The buttons after «Los»; `done` once the robot made it, so «Nochmal» can take the hand. */
  children: (done: boolean) => ReactNode;
}) {
  const k = useKitty();
  const runner = useRunner();
  const [slots, setSlots] = useState(game.slots);
  const [phase, setPhase] = useState<Phase>("build");
  // A run failed and the row has not been full since: the hand helps her take cards back until it is.
  const [failed, setFailed] = useState(false);
  const lines = phase === "done" ? { ...game.done, spoken: false } : boardLines(slots, phase === "run", failed, game.build);
  useHelp(lines?.help ?? null);
  // The robot runs the cards: her show.
  useWatch(runner.running);
  const move = phase === "build" ? handTarget(routine, game.cards, slots, failed) : null;

  useEffect(() => {
    k.setHat(null);
    k.say(game.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; each round and example is keyed

  const place = (cardId: string, slot: number): boolean => {
    if (phase !== "build" || slot >= slots.length || slots.includes(cardId)) return false;
    if (slots[slot]) {
      k.say(T.slotTaken, { mood: "curious" });
      return false;
    }
    const next = slots.map((s, i) => (i === slot ? cardId : s));
    setSlots(next);
    if (next.every((s) => s !== null)) {
      setFailed(false);
      sfx.group();
      k.say(T.full, { mood: "happy" });
    }
    return true;
  };

  const takeBack = (slot: number) => {
    if (phase !== "build") return;
    sfx.whoosh();
    setSlots(slots.map((s, i) => (i === slot ? null : s)));
  };

  const go = () => {
    const sim = simulate(
      routine,
      slots.map((id) => game.cards.find((c) => c.id === id)),
    );
    setPhase("run");
    runner.run(sim, () => {
      if (sim.success) {
        setPhase("done");
        celebrate(k, "task");
        k.say(routine.done, { mood: "happy" });
      } else {
        setPhase("build");
        setFailed(true);
        k.react("wrongPick");
        k.say(failLine(sim), { mood: "curious" });
      }
    });
  };

  return (
    <>
      <Scene>
        <Board
          routine={routine}
          cards={game.cards}
          slots={slots}
          locked={phase === "done"}
          showing={phase === "run"}
          active={runner.active}
          layers={runner.layers}
          onPlace={place}
          onTakeBack={takeBack}
          move={move}
        />
      </Scene>
      <Actions>
        <div className="rc-row">
          {lines && <Hint line={lines.hint} silent={!lines.spoken} />}
          {phase === "build" && (
            // guide: a full row's one way on. The example row also holds «Noch ein Beispiel» and «Jetzt üben»,
            // so without it the hand would find no one button and ring the hint. After a failed run the take-back card has it.
            <BigButton tone="sun" onClick={go} disabled={slots.some((s) => s === null)} guide={!failed}>
              <Txt line={T.go} /> ▶
            </BigButton>
          )}
          {children(phase === "done")}
        </div>
      </Actions>
      <style href="ki-tty-recipe" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

/** A practice round: a new routine with shuffled cards; Steiler adds a card that does not belong or a "3 mal" card. */
export function RecipeRound({ routine, steep, children }: { routine: Routine; steep: boolean; children: (done: boolean) => ReactNode }) {
  const [game] = useState(() => setup(routine, steep));
  return (
    <Bench routine={routine} game={game} failLine={(sim) => sim.endLine ?? T.pOops}>
      {children}
    </Bench>
  );
}

/** A shorter extra example: KI-tty has laid the cards in `wrong` order; she runs it, sees what happens and repairs the row. */
export function RecipeExample({
  routine,
  wrong,
  children,
}: {
  routine: Routine;
  wrong: readonly string[];
  children: (done: boolean) => ReactNode;
}) {
  const [game] = useState<Game>(() => ({
    cards: shuffle(routine.steps.map((s) => ({ id: `${routine.id}-${s.id}`, step: s }))),
    slots: wrong.map((id) => `${routine.id}-${id}`),
    intro: joined(routine.intro, T.exTry),
    build: { hint: T.doBuild, help: T.helpBuild },
    done: { hint: T.hExDone, help: T.helpExDone },
  }));
  return (
    <Bench routine={routine} game={game} failLine={(sim) => (sim.endLine ? joined(sim.endLine, T.exFix) : T.exFix)}>
      {children}
    </Bench>
  );
}
