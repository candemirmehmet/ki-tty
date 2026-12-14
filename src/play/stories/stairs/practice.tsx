import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Card, Hint, NumberChoices, Scene, sfx, shuffle, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Draw, PracticeSpec } from "../../kit/index.ts";
import { CellarStairSvg } from "./art.tsx";
import { CarryRound } from "./carry.tsx";
import { NumberRow, StairsLook } from "./parts.tsx";
import { FIB, OPA } from "./routes.ts";
import { T } from "./text.ts";

// Normal: 3 to 6 steps, predict, carry, build the jump routes. Steep: 7 to 12 steps along the number row
// only (opa = 0), or Opa's rule on 4 to 6 steps (opa = 1).
export type K = "n" | "opa";
export const SPEC: PracticeSpec<K> = {
  normal: { n: [3, 6], opa: [0, 0] },
  steep: { n: [4, 12], opa: [0, 1] },
  where: (d, band) => band === "normal" || (d.opa === 1 ? d.n <= 6 : d.n >= 7),
};

/**
 * Three options for "the next number is a + b" (a before b): the sum and two tempting ones (b + 1, b twice,
 * or a neighbour of the sum), drawn so the sum is sometimes the smallest, sometimes the middle, sometimes
 * the largest. A fixed shape would let her learn "tap the middle one".
 */
export function sumOptions(a: number, b: number): number[] {
  const right = a + b;
  const pool = [b + 1, 2 * b, right + 1, right - 1, right + 2, b].filter((x, i, all) => x > 0 && x !== right && all.indexOf(x) === i);
  const tempting = (x: number) => x === b + 1 || x === 2 * b;
  const pairs: [number, number][] = [];
  pool.forEach((x, i) => pool.slice(i + 1).forEach((y) => pairs.push([x, y])));
  const rank = ([x, y]: [number, number]) => (x < right ? 1 : 0) + (y < right ? 1 : 0);
  const ranks = shuffle([...new Set(pairs.map(rank))]);
  const at = pairs.filter((p) => rank(p) === ranks[0]);
  const best = at.filter(([x, y]) => tempting(x) || tempting(y));
  const [x, y] = shuffle(best.length > 0 ? best : at)[0];
  return [right, x, y].sort((p, q) => p - q);
}

/** KI-tty's line for a wrong pick in "the next number is a + b". */
export function sumMiss(x: number, b: number): Bi {
  return x === b + 1 ? T.plusOne : x === 2 * b ? T.double : T.addTwo;
}

export const normalOptions = (n: number): number[] => sumOptions(FIB[n - 2], FIB[n - 1]);

/** Opa's count, our count, and one more near them. */
export function opaOptions(n: number): number[] {
  const two: number[] = [OPA[n], FIB[n]];
  const third = shuffle([OPA[n - 1] + 1, OPA[n] + 1, FIB[n] + 1, OPA[n] - 1].filter((x) => x > 0 && !two.includes(x)))[0];
  return third === undefined ? two : [...two, third];
}

export function Round({ draw, band, onDone, actions }: { draw: Draw<K>; band: Band; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  const n = draw.n;
  // Drawn once per round (the parent keys Round by round), so a re-render never reshuffles them.
  const [options] = useState(() => (band === "steep" ? (draw.opa === 1 ? opaOptions(n) : []) : normalOptions(n)));
  if (band === "steep" && draw.opa === 0) return <RowRound n={n} onDone={onDone} actions={actions} />;
  if (band === "steep")
    return (
      <CarryRound
        n={n}
        mode="opa"
        options={options}
        intro={T.pOpaScene(n)}
        actions={actions}
        onEnd={() => {
          sfx.done();
          k.say(T.pOpaDone(OPA[n], FIB[n]), { mood: "proud" });
          k.say(T.pNextDo, { queue: true });
          onDone();
        }}
      />
    );
  const a = FIB[n - 1];
  const b = FIB[n - 2];
  return (
    <CarryRound
      n={n}
      mode="normal"
      options={options}
      intro={T.pScene(n)}
      actions={actions}
      onEnd={(pick) => {
        sfx.done();
        k.react("cheer");
        k.say(pick === FIB[n] ? T.doneRight(a, b) : T.doneOther(n, a, b), { mood: "proud" });
        k.say(T.saved(b, a), { queue: true });
        k.say(T.pNextDo, { queue: true });
        onDone();
      }}
    />
  );
}

/**
 * Steep, without building: each next count is the last two added, card by card up to n. At most the last
 * four cards are asked, so n = 11 and 12 reach 144 and 233, which the idea step never says.
 */
function RowRound({ n, onDone, actions }: { n: number; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  const start = Math.max(6, n - 4);
  const [filled, setFilled] = useState(start);
  const [glow, setGlow] = useState<readonly number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const [options, setOptions] = useState(() => sumOptions(FIB[start - 1], FIB[start]));
  const done = filled >= n;
  const next = filled + 1;
  useHelp(done ? T.helpPDone : T.helpPRow);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pRowScene(n), { mood: "curious" });
    k.say(T.pRowNext(start + 1), { queue: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (x: number) => {
    k.cut();
    if (x === FIB[next]) {
      sfx.group();
      setFilled(next);
      setGlow([]);
      setPick(null);
      if (next < n) setOptions(sumOptions(FIB[next - 1], FIB[next]));
      k.say(T.pRowRight(FIB[next - 1], FIB[next - 2]), { mood: "happy" });
      if (next < n) k.say(T.pRowNext(next + 1), { queue: true });
      else {
        k.react("cheer");
        k.say(T.pRowDone(n, FIB[n]), { mood: "proud", queue: true });
        k.say(T.pNextDo, { queue: true });
        onDone();
      }
      return;
    }
    sfx.lookAgain();
    setPick(x);
    setGlow([next - 2, next - 3]);
    k.say(sumMiss(x, FIB[next - 1]), { mood: "thinking" });
  };

  const values = Array.from({ length: n }, (_, i) => (i + 1 <= filled ? FIB[i + 1] : null));
  return (
    <>
      <Scene>
        <Card className="stairs-wide">
          <div className="stairs-idea">
            <CellarStairSvg n={n} />
            <NumberRow values={values} size={n > 10 ? 44 : 52} glow={glow} next={done ? undefined : next - 1} />
          </div>
        </Card>
      </Scene>
      <Actions>
        {!done && (
          <>
            <NumberChoices key={next} options={options} picked={pick} onPick={choose} guide />
            <Hint line={T.hintPredict} />
          </>
        )}
        {actions}
      </Actions>
      <StairsLook />
    </>
  );
}
