import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { pick, sfx, useCounting, useKitty } from "../../kit/index.ts";
import type { Band, Draw } from "../../kit/index.ts";
import { HomePay, LandPay, YesNo } from "./parts.tsx";
import type { Rel } from "./parts.tsx";
import { LANDS, fewest, greedy, prefix } from "./money.ts";
import type { K } from "./draws.ts";
import { T } from "./text.ts";

// The draws (SPEC) live in draws.ts, so the test loads them in Node.
export function Round({ draw, band, onDone, actions }: { draw: Draw<K>; band: Band; onDone: () => void; actions: ReactNode }) {
  return band === "steep" ? (
    <SteepRound set={draw.set} a={draw.a} onDone={onDone} actions={actions} />
  ) : (
    <NormalRound a={draw.a} onDone={onDone} actions={actions} />
  );
}

/** Pay the amount into KI-tty's purse with the fewest pieces; extra pieces bring the exchange tray. */
function NormalRound({ a, onDone, actions }: { a: number; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    // Keyed by language: the bank and the purse hold that language's money (K8). The amount is a prop, so
    // a switch keeps it, and this round's opening line is not said again.
    <HomePay
      key={k.lang}
      amount={a}
      owner="kitty"
      source="bank"
      afterRecipe
      help={T.helpNotes}
      doneHelp={T.helpPDone}
      onDone={(d) => {
        sfx.done();
        onDone();
        k.say(T.pDone, { mood: "happy", queue: d.swapped });
      }}
      actions={actions}
    />
  );
}

/** A pretend land: KI-tty pays biggest first, she says whether that is the lightest, then checks with her purse. */
function SteepRound({ set, a, onDone, actions }: { set: number; a: number; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  const c = useCounting();
  const land = LANDS[set];
  const list = greedy(a, land.values);
  const lose = list.length > fewest(a, land.values);
  const [ans, setAns] = useState<"yes" | "no" | null>(null);
  // A double tap on the verdict answers once, so checkIt is said once.
  const answered = useRef(false);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    k.setHat(null);
    const run = prefix(list);
    k.say(pick(T.pSteepScene, set), {
      mood: "curious",
      then: () => c.run("kitty", list.length, { say: (i) => String(run[i - 1]), then: () => k.say(T.lightestQ) }),
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (x: "yes" | "no") => {
    if (answered.current) return;
    answered.current = true;
    k.cut();
    setAns(x);
    k.say(T.checkIt);
  };
  // Her yes or no against what the purse showed: biggest first is the lightest exactly when it wins.
  const echo = () => ((ans === "yes") === !lose ? T.youWereRight : T.goodCheck);

  const onExact = (_mine: number[], rel: Rel): boolean => {
    if (lose && rel !== "lighter") {
      setTries((t) => t + 1);
      k.say(rel === "same" ? T.same : T.heavier);
      return false;
    }
    sfx.done();
    setDone(true);
    onDone();
    if (lose) k.say(T.pSteepFound, { mood: "happy", then: () => k.say(echo()) });
    else
      k.say(rel === "heavier" ? T.kittyLighter : T.sameLight, {
        then: () =>
          k.say(list.length === 2 ? T.winWhy : T.winWhy3, {
            then: () => k.say(echo()),
          }),
      });
    return true;
  };

  // LandPay is not keyed by language: its Miau and Piep are the same in both, and a remount would reshuffle the verdict.
  return (
    <LandPay
      land={land}
      amount={a}
      kitty={list}
      kittyShown={c.shown("kitty")}
      her={ans === null ? null : "mine"}
      open={ans !== null}
      onExact={onExact}
      hint={done ? null : ans === null ? T.hintLightest : T.hintFill}
      help={done ? T.helpPDone : ans === null ? T.helpPSteep : lose && tries >= 2 ? pick(T.helpMid, land.mid) : T.helpBuild}
      guideValue={lose && tries >= 2 ? land.mid : undefined}
      actions={ans === null ? <YesNo onPick={answer} /> : actions}
    />
  );
}
