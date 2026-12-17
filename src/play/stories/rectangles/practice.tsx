import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { sfx, useKitty } from "../../kit/index.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/index.ts";
import { TerraceBoard } from "./board.tsx";
import { stopOf } from "./logic.ts";
import { HuntRound } from "./hunt.tsx";
import { MostRound } from "./most.tsx";
import { SieveRound } from "./sieve.tsx";
import { T } from "./text.ts";

// Normal: n from four type lists, every n in 10..40; the type never repeats from one round to the next.
//   t 0 single-row {11, 13, 17, 19, 23, 29, 31, 37}
//   t 1 odd with rectangles {15, 21, 25, 27, 33, 35, 39}
//   t 2 squares {16, 25, 36}
//   t 3 many rectangles {12, 18, 20, 24, 28, 30, 32, 40}
//   stop tick S = floor(sqrt(n)): 10..15 -> 3, 16..24 -> 4, 25..35 -> 5, 36..40 -> 6, so S ranges 3..6.
// Steep: kinds A (t 4 sieve, i = part 0 or 1), B (t 5 hunt, i = HUNT set), C (t 6 most, i = MOST triple) in
// turn; each kind keeps its own index that advances by one per visit.
export type K = "t" | "i";
export const LISTS: readonly (readonly number[])[] = [
  [11, 13, 17, 19, 23, 29, 31, 37],
  [15, 21, 25, 27, 33, 35, 39],
  [16, 25, 36],
  [12, 18, 20, 24, 28, 30, 32, 40],
];

/** Each set has an Einreiher (23 or 29) and an odd Rechteck; every card 20..30 is in one of them. */
export const HUNT: readonly (readonly number[])[] = [
  [20, 21, 22, 23, 24],
  [25, 26, 27, 28, 29],
  [20, 23, 25, 27, 30],
  [21, 22, 24, 26, 29],
  [22, 23, 26, 27, 28],
  [24, 25, 28, 29, 30],
];

/** The winner sits smallest, middle, largest in turn; the ready sack wins in 2 of 6. */
export const MOST: readonly { readonly sacks: readonly [number, number, number]; readonly ready: number }[] = [
  { sacks: [48, 49, 50], ready: 50 },
  { sacks: [16, 18, 21], ready: 18 },
  { sacks: [36, 42, 48], ready: 42 },
  { sacks: [36, 40, 45], ready: 36 },
  { sacks: [35, 36, 37], ready: 37 },
  { sacks: [32, 33, 40], ready: 33 },
];

// Set ONLY in click handlers (prepare), never in an effect: StrictMode would run it twice.
const want = { avoid: -1, steep: 4, idx: 0 };
const turn = { kind: 0, sieve: 0, hunt: 0, most: 0 };
/** practiceSeen: after one late flag or one early-flag show, the hand points the flag at S. */
export const seen = { practice: false };

export const SPEC: PracticeSpec<K> = {
  normal: { t: [0, 3], i: [0, 7] },
  steep: { t: [4, 6], i: [0, 5] },
  where: (d, band) => (band === "normal" ? d.i < LISTS[d.t].length && d.t !== want.avoid : d.t === want.steep && d.i === want.idx),
};

/** Call right before practice.next: picks what the next draw must be. */
export function prepare(band: Band, current: Draw<K> | null): void {
  want.avoid = current ? current.t : -1;
  if (band !== "steep") return;
  const kind = turn.kind++ % 3;
  want.steep = 4 + kind;
  want.idx = kind === 0 ? turn.sieve++ % 2 : kind === 1 ? turn.hunt++ % HUNT.length : turn.most++ % MOST.length;
}

export function Round({ draw, onDone, actions }: { draw: Draw<K>; onDone: () => void; actions: ReactNode }) {
  if (draw.t === 4) return <SieveRound part={draw.i} onDone={onDone} actions={actions} />;
  if (draw.t === 5) return <HuntRound cards={HUNT[draw.i]} onDone={onDone} actions={actions} />;
  if (draw.t === 6) return <MostRound sacks={MOST[draw.i].sacks} ready={MOST[draw.i].ready} onDone={onDone} actions={actions} />;
  return <NormalRound n={LISTS[draw.t][draw.i]} onDone={onDone} actions={actions} />;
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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
        sfx.done();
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
