import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { sfx, useCounting, useKitty } from "../../kit/index.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/index.ts";
import { HomePay, LandPay, YesNo } from "./parts.tsx";
import type { Rel } from "./parts.tsx";
import { LANDS, SETS, fewest, greedy, prefix } from "./money.ts";
import { T, money } from "./text.ts";

// Normal: an amount from 3 to 99 at home, with at least two pieces in both languages' sets.
// Steep: Katzenland (set 0) or Mäuseland (set 1). About half the rounds are ones where biggest first
// wins (win 1), so she learns to check rather than to distrust every rule. Wins have two or three coins,
// so "two coins means yes" fails: two coins Katzenland 7, 8, Mäuseland 6, 9, 10; three coins Katzenland
// 9, 11, 12, Mäuseland 11, 14. A win needs (coins - 1) x biggest < amount, the reason winWhy and winWhy3
// give; that drops Mäuseland 7 (5, 1, 1 wins, but two coins reach 10). Losing amounts: Katzenland 6 (three
// coins), 10, 14; Mäuseland 8, 12, 13.
export type K = "a" | "set" | "win";
export const SPEC: PracticeSpec<K> = {
  normal: { a: [3, 99], set: [0, 0], win: [0, 0] },
  steep: { a: [6, 14], set: [0, 1], win: [0, 1] },
  where: (n, band) => {
    if (band === "normal") return greedy(n.a, SETS.de).length >= 2 && greedy(n.a, SETS.tr).length >= 2;
    const values = LANDS[n.set].values;
    const g = greedy(n.a, values).length;
    const lose = g > fewest(n.a, values);
    return n.win === 1 ? !lose && g <= 3 && (g - 1) * Math.max(...values) < n.a : lose;
  },
};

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
  const amt = money(a);
  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene(amt), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <HomePay
      amount={a}
      owner="kitty"
      source="bank"
      help={T.helpNotes(amt)}
      doneHelp={T.helpPDone}
      onDone={(d) => {
        sfx.done();
        onDone();
        k.say(T.pDone(amt, d.list), { mood: "happy", queue: d.swapped });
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
  const amt = money(a, land.unit);
  const [ans, setAns] = useState<"yes" | "no" | null>(null);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    k.setHat(null);
    const run = prefix(list);
    k.say(T.pSteepScene(set, amt, list), {
      mood: "curious",
      then: () => c.run("kitty", list.length, { say: (i) => String(run[i - 1]), then: () => k.say(T.lightestQ(amt)) }),
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (x: "yes" | "no") => {
    k.cut();
    setAns(x);
    k.say(T.checkIt(amt));
  };
  // Her yes or no against what the purse showed: biggest first is the lightest exactly when it wins.
  const echo = () => ((ans === "yes") === !lose ? T.youWereRight : T.goodCheck);

  const onExact = (_mine: number[], rel: Rel): boolean => {
    if (lose && rel !== "lighter") {
      setTries((t) => t + 1);
      k.say(rel === "same" ? T.same(amt) : T.heavier(amt));
      return false;
    }
    sfx.done();
    setDone(true);
    onDone();
    if (lose) k.say(T.pSteepFound(amt), { mood: "happy", then: () => k.say(echo()) });
    else
      k.say(rel === "heavier" ? T.kittyLighter : T.sameLight, {
        then: () =>
          k.say(list.length === 2 ? T.winWhy(a, land.unit, land.values) : T.winWhy3(a, land.unit, Math.max(...land.values)), {
            then: () => k.say(echo()),
          }),
      });
    return true;
  };

  return (
    <LandPay
      land={land}
      amount={a}
      kitty={list}
      kittyShown={c.shown("kitty")}
      her={ans === null ? null : "mine"}
      open={ans !== null}
      onExact={onExact}
      hint={done ? null : ans === null ? T.hintLightest : T.hintFill(amt)}
      help={done ? T.helpPDone : ans === null ? T.helpPSteep : lose && tries >= 2 ? T.helpMid(land.mid) : T.helpBuild(amt)}
      guideValue={lose && tries >= 2 ? land.mid : undefined}
      actions={ans === null ? <YesNo onPick={answer} /> : actions}
    />
  );
}
