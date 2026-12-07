import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Scene, Txt, shuffle, sfx, useKitty } from "../../kit/index.ts";
import { Board, LOOK, join, simulate, useRunner } from "./Board.tsx";
import type { Card } from "./Board.tsx";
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
  return { cards, slotCount, intro };
}

type Phase = "build" | "run" | "done";

/** A practice round: a new routine with shuffled cards; Steiler adds a card that does not belong or a "3 mal" card. */
export function RecipeRound({ routine, steep, children }: { routine: Routine; steep: boolean; children: ReactNode }) {
  const k = useKitty();
  const runner = useRunner();
  const [game] = useState(() => setup(routine, steep));
  const [slots, setSlots] = useState<readonly (string | null)[]>(() => Array.from({ length: game.slotCount }, () => null));
  const [phase, setPhase] = useState<Phase>("build");

  useEffect(() => {
    k.setHat(null);
    k.say(game.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (cardId: string, slot: number) => {
    if (phase !== "build" || slot >= slots.length || slots[slot] || slots.includes(cardId)) return;
    sfx.pop();
    setSlots(slots.map((s, i) => (i === slot ? cardId : s)));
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
        k.react("cheer");
        k.say(routine.done, { mood: "happy" });
      } else {
        setPhase("build");
        k.say(sim.endLine ?? T.pOops, { mood: "curious" });
      }
    });
  };

  const full = slots.every((s) => s !== null);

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
        {phase === "build" && (
          <BigButton tone="sun" onClick={go} disabled={!full}>
            <Txt line={T.go} /> ▶
          </BigButton>
        )}
        {children}
      </Actions>
      <style href="ki-tty-recipe" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
