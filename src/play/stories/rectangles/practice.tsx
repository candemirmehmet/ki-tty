import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { at, celebrate, useKitty } from "../../kit/index.ts";
import type { Draw } from "../../kit/index.ts";
import { HUNT, LISTS, MOST } from "./draws.ts";
import type { K } from "./draws.ts";
import { TerraceBoard } from "./board.tsx";
import { stopOf } from "./logic.ts";
import { HuntRound } from "./hunt.tsx";
import { MostRound } from "./most.tsx";
import { SieveRound } from "./sieve.tsx";
import { T } from "./text.ts";

/** practiceSeen: after one late flag or one early-flag show, the hand points the flag at S. */
export const seen = { practice: false };

export function Round({ draw, onDone, actions }: { draw: Draw<K>; onDone: () => void; actions: ReactNode }) {
  if (draw.t === 4) return <SieveRound part={draw.i} onDone={onDone} actions={actions} />;
  if (draw.t === 5) return <HuntRound cards={at(HUNT, draw.i, "HUNT")} onDone={onDone} actions={actions} />;
  if (draw.t === 6) {
    const most = at(MOST, draw.i, "MOST");
    return <MostRound sacks={most.sacks} ready={most.ready} onDone={onDone} actions={actions} />;
  }
  return <NormalRound n={at(at(LISTS, draw.t, "LISTS"), draw.i, "LISTS row")} onDone={onDone} actions={actions} />;
}

/** Normal: test the ticks, file every terrace, plant the flag at S or later. */
function NormalRound({ n, onDone, actions }: { n: number; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  const S = stopOf(n);
  const E = Math.min(12, n);
  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; each practice round is keyed

  return (
    <TerraceBoard
      n={n}
      flagRule="one"
      stop={() => (seen.practice ? S : E)}
      onEarly={() => {
        seen.practice = true;
      }}
      onLate={() => {
        seen.practice = true;
      }}
      onFlagDone={(cards) => {
        setDone(true);
        celebrate(k, "step");
        k.react("hop");
        k.say(cards.length === 1 ? T.pDoneSingle : T.pDone, { mood: "proud", queue: true });
        k.say(T.pNextDo, { queue: true });
        onDone();
      }}
      hint={done ? T.pNextDo : T.hintFlag}
      hintSilent={done}
      help={done ? T.helpPDone : T.helpFlag}
      actions={actions}
    />
  );
}
