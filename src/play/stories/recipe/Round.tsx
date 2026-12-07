import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Scene, Txt, shuffle, sfx, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { Board, LOOK, join, simulate, useRunner } from "./Board.tsx";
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
  const intro =
    variant === "extra"
      ? join(routine.intro, T.pExtraIntro)
      : variant === "repeat" && routine.repeat
        ? join(routine.intro, T.pRepeatIntro, routine.repeat.goal)
        : routine.intro;
  return { cards, slots: Array.from({ length: slotCount }, (): string | null => null), intro };
}

type Phase = "build" | "run" | "done";

interface Game {
  readonly cards: readonly Card[];
  readonly slots: readonly (string | null)[];
  readonly intro: Bi;
}

/** Cards, a row of places and «Los»: every line spoken, every move with its sound. */
function Bench({ routine, game, failLine, children }: { routine: Routine; game: Game; failLine: (sim: Sim) => Bi; children: ReactNode }) {
  const k = useKitty();
  const runner = useRunner();
  const [slots, setSlots] = useState(game.slots);
  const [phase, setPhase] = useState<Phase>("build");

  useEffect(() => {
    k.setHat(null);
    k.say(game.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (cardId: string, slot: number): boolean => {
    if (phase !== "build" || slot >= slots.length || slots.includes(cardId)) return false;
    if (slots[slot]) {
      k.say(T.slotTaken, { mood: "curious" });
      return false;
    }
    const next = slots.map((s, i) => (i === slot ? cardId : s));
    setSlots(next);
    if (next.every((s) => s !== null)) {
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
        sfx.done();
        k.react("cheer");
        k.say(routine.done, { mood: "happy" });
      } else {
        setPhase("build");
        sfx.lookAgain();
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
          locked={phase !== "build"}
          active={runner.active}
          layers={runner.layers}
          onPlace={place}
          onTakeBack={takeBack}
        />
      </Scene>
      <Actions>
        <div className="rc-row">
          {phase === "build" && (
            <BigButton tone="sun" onClick={go} disabled={slots.some((s) => s === null)}>
              <Txt line={T.go} /> ▶
            </BigButton>
          )}
          {children}
        </div>
      </Actions>
      <style href="ki-tty-recipe" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

/** A practice round: a new routine with shuffled cards; Steiler adds a card that does not belong or a "3 mal" card. */
export function RecipeRound({ routine, steep, children }: { routine: Routine; steep: boolean; children: ReactNode }) {
  const [game] = useState(() => setup(routine, steep));
  return (
    <Bench routine={routine} game={game} failLine={(sim) => sim.endLine ?? T.pOops}>
      {children}
    </Bench>
  );
}

/** A shorter extra example: KI-tty has laid the cards in `wrong` order; she runs it, sees what happens and repairs the row. */
export function RecipeExample({ routine, wrong, children }: { routine: Routine; wrong: readonly string[]; children: ReactNode }) {
  const [game] = useState<Game>(() => ({
    cards: shuffle(routine.steps.map((s) => ({ id: `${routine.id}-${s.id}`, step: s }))),
    slots: wrong.map((id) => `${routine.id}-${id}`),
    intro: join(routine.intro, T.exTry),
  }));
  return (
    <Bench routine={routine} game={game} failLine={(sim) => (sim.endLine ? join(sim.endLine, T.exFix) : T.exFix)}>
      {children}
    </Bench>
  );
}
