import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { afterMisses, at, celebrate, pick, useCounting, useKitty, useMisses } from "../../kit/index.ts";
import type { Band, Bi, Draw } from "../../kit/index.ts";
import { CatCoinSvg } from "./art.tsx";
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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line (a new round is a new mount)
  return (
    // Not keyed by language: HomePay keeps her pieces through a switch in that language's money (B2), and this
    // round's opening line is not said again.
    <HomePay
      amount={a}
      owner="kitty"
      source="bank"
      afterRecipe
      help={T.helpNotes}
      doneHelp={T.helpPDone}
      onDone={(d) => {
        celebrate(k, "step");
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
  const land = at(LANDS, set, "LANDS");
  const list = greedy(a, land.values);
  const lose = list.length > fewest(a, land.values);
  const [ans, setAns] = useState<"yes" | "no" | null>(null);
  // A double tap on the verdict answers once, so checkIt is said once.
  const answered = useRef(false);
  // Her purses that were not lighter in this round (B12; a new round is a new mount).
  const misses = useMisses(a);
  const [done, setDone] = useState(false);

  useEffect(() => {
    k.setHat(null);
    const run = prefix(list);
    k.say(pick(T.pSteepScene, set), {
      mood: "curious",
      then: () => c.run("kitty", list.length, { say: (i) => String(run[i - 1]), then: () => k.say(T.lightestQ) }),
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening show (a new round is a new mount)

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
      misses.miss();
      k.say(rel === "same" ? T.same : T.heavier);
      return false;
    }
    celebrate(k, "step");
    setDone(true);
    onDone();
    // Her lighter purse shows KI-tty's biggest first was not the lightest: KI-tty tumbles (B18).
    if (lose) k.react("tumble", { item: <CatCoinSvg value={at(land.values, 2, "biggest coin")} ears={land.kind === "mouse" ? "mouse" : "cat"} size={30} /> });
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
      help={done ? T.helpPDone : ans === null ? T.helpPSteep : lose ? afterMisses<Bi>(misses.count, T.helpBuild, pick(T.helpMid, land.mid)) : T.helpBuild}
      guideValue={lose ? afterMisses(misses.count, undefined, land.mid) : undefined}
      actions={ans === null ? <YesNo onPick={answer} /> : actions}
    />
  );
}
