import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Card, Hint, NumberChoices, Scene, celebrate, pick as pickLine, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Draw } from "../../kit/index.ts";
import { CellarStairSvg } from "./art.tsx";
import { CarryRound } from "./carry.tsx";
import { missKind, normalOptions, opaOptions, sumOptions } from "./draws.ts";
import type { K } from "./draws.ts";
import { NumberRow, StairsLook } from "./parts.tsx";
import { FIB } from "./routes.ts";
import { T } from "./text.ts";

/** KI-tty's line for a wrong pick in "the next number is a + b". */
export function sumMiss(x: number, b: number): Bi {
  const kind = missKind(x, b);
  return kind === "plusOne" ? T.plusOne : kind === "double" ? T.double : T.addTwo;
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
        intro={T.pOpaScene}
        actions={actions}
        onEnd={() => {
          celebrate(k, "task");
          k.say(T.pOpaDone, { mood: "proud" });
          k.say(T.pNextDo, { queue: true });
          onDone();
        }}
      />
    );
  return (
    <CarryRound
      n={n}
      mode="normal"
      options={options}
      intro={T.pScene}
      actions={actions}
      onEnd={(pick) => {
        celebrate(k, "task");
        k.say(pickLine(pick === FIB[n] ? T.doneRight : T.doneOther, n), { mood: "proud" });
        k.say(T.saved, { queue: true });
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
  const [options, setOptions] = useState(() => sumOptions(FIB[start - 1], FIB[start], "stairs:row"));
  const done = filled >= n;
  const next = filled + 1;
  useHelp(done ? T.helpPDone : T.helpPRow);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pRowScene, { mood: "curious" });
    k.say(T.pRowNext, { queue: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening lines, once per round

  const choose = (x: number) => {
    k.cut();
    if (x === FIB[next]) {
      sfx.group();
      setFilled(next);
      setGlow([]);
      setPick(null);
      if (next < n) setOptions(sumOptions(FIB[next - 1], FIB[next], "stairs:row"));
      k.say(pickLine(T.pRowRight, next), { mood: "happy" });
      if (next < n) k.say(T.pRowNext, { queue: true });
      else {
        celebrate(k, "task");
        k.say(T.pRowDone, { mood: "proud", queue: true });
        k.say(T.pNextDo, { queue: true });
        onDone();
      }
      return;
    }
    k.react("wrongPick");
    setPick(x);
    setGlow([next - 2, next - 3]);
    k.say(sumMiss(x, FIB[next - 1]));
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
            <NumberChoices key={next} options={options} picked={pick} onPick={choose} />
            <Hint line={T.hintPredict} />
          </>
        )}
        {actions}
      </Actions>
      <StairsLook />
    </>
  );
}
