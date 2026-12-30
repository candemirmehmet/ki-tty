// A shorter round on the scale: an extra worked example or a practice round.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Hint, NumberChoices, celebrate, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { BalanceBoard, hasTake } from "./Board.tsx";
import { askLine, boxOptions } from "./draws.ts";
import type { Cfg } from "./draws.ts";
import { T } from "./text.ts";

export interface Example {
  readonly id: string;
  readonly cfg: Cfg;
  readonly intro: Bi;
  readonly done: Bi;
  /** KI-tty shows the first move herself (the first time she shares onto plates). */
  readonly teach?: boolean;
}

export const EXAMPLES: readonly Example[] = [
  { id: "twins", cfg: { lb: 2, li: 0, rb: 0, ri: 10, h: 5, fruit: "apple" }, intro: T.ex.twins.intro, done: T.ex.twins.done, teach: true },
  { id: "pears", cfg: { lb: 1, li: 5, rb: 0, ri: 12, h: 7, fruit: "pear" }, intro: T.ex.pears.intro, done: T.ex.pears.done },
  { id: "both", cfg: { lb: 2, li: 1, rb: 1, ri: 6, h: 5, fruit: "apple" }, intro: T.ex.both.intro, done: T.ex.both.done },
  { id: "three", cfg: { lb: 3, li: 2, rb: 0, ri: 14, h: 4, fruit: "apple" }, intro: T.ex.three.intro, done: T.ex.three.done },
];

/**
 * `whenOver` shows only once the round is over: during the hands-on part the hint, «Zeig es mir» and the bar
 * need the row, or a round of 20 fruit pushes the page into a scroll. `onOver`: her right answer ended the round.
 */
export function BalanceRun({
  cfg,
  intro,
  done,
  after,
  teach = false,
  whenOver,
  refocus = false,
  onOver,
  children,
}: {
  cfg: Cfg;
  intro: Bi;
  done: Bi;
  after: Bi;
  teach?: boolean;
  whenOver?: ReactNode;
  refocus?: boolean;
  onOver?: () => void;
  children: ReactNode;
}) {
  const k = useKitty();
  const count = useCounting();
  const [options] = useState(() => boxOptions(cfg));
  // Set when the box stands alone: she names its number before it opens.
  const [ask, setAsk] = useState<"shared" | "alone" | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  // A new key after each count says the hint again, behind the count.
  const [tries, setTries] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [over, setOver] = useState(false);
  const asking = ask !== null && !over;
  // The step's help names «Nochmal», which the ask row hides; the hint line is the help meanwhile.
  useHelp(asking ? T.hintPick : null);

  // `refocus`: a round that replaced another ("Nochmal" remounts the bar too) gives focus to her first piece, or the bar.
  useEffect(() => {
    if (!refocus) return;
    const t = window.setTimeout(() => {
      const at = document.activeElement;
      if (at && at !== document.body && at.isConnected) return;
      document.querySelector<HTMLElement>(".pl-story .pl-piece:not([aria-disabled='true']), .pl-story .pl-practice .pl-big")?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
    // Mount only: a new round is a new mount, and only then may focus have fallen to the page (refocus is fixed for it).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: focus after a new round (refocus is fixed for the mount)

  useEffect(() => {
    k.setHat(null);
    // The story first, then what to do with her hands.
    const how = teach ? T.watchFirst : hasTake(cfg) ? T.goTake : T.goShare;
    k.say(intro, { mood: "curious", then: () => k.say(how) });
    // Mount only: the round's opening lines, once per round (a new round is a new mount).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening lines

  const finished = (shared: boolean) => {
    const line = askLine(shared);
    setAsk(line);
    k.say(T[line], { mood: "happy" });
  };

  const pickBox = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === cfg.h) {
      setReveal(true);
      setOver(true);
      onOver?.();
      celebrate(k, "task");
      k.say(done, { mood: "happy", then: () => k.say(after, { mood: "curious" }) });
      return;
    }
    k.react("wrongPick");
    k.say(T[ask ?? "alone"], {
      then: () => count.run("box", cfg.h, { speak: true, then: () => setTries((t) => t + 1) }),
    });
  };

  return (
    <BalanceBoard cfg={cfg} reveal={reveal} teach={teach} onDone={finished} shown={count.shown("box")} compact={asking}>
      {asking ? (
        <>
          <NumberChoices options={options} onPick={pickBox} picked={picked} />
          <Hint key={tries} line={T.hintPick} />
        </>
      ) : (
        <>
          {children}
          {over && whenOver}
          {over && <Hint line={T.hintNext} silent />}
        </>
      )}
    </BalanceBoard>
  );
}
