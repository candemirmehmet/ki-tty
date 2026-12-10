// A shorter round on the scale: an extra worked example or a practice round.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Hint, sfx, useKitty } from "../../kit/index.ts";
import type { Bi, Draw, PracticeSpec } from "../../kit/index.ts";
import { BalanceBoard, hasTake } from "./Board.tsx";
import type { Cfg } from "./parts.tsx";
import { sayThen } from "./sayThen.ts";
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
];

/**
 * h is the hidden number, a what lies beside the boxes, f the fruit. k is the shape:
 * 0 one box (normal), 1 two boxes plus something, 2 a box on both sides (both "Steiler").
 */
export type PKey = "h" | "a" | "k" | "f";
export const PRACTICE: PracticeSpec<PKey> = {
  normal: { h: [1, 12], a: [1, 9], k: [0, 0], f: [0, 1] },
  steep: { h: [2, 8], a: [1, 7], k: [1, 2], f: [0, 1] },
  where: (n) => (n.k === 0 ? n.h + n.a <= 20 : n.k === 1 ? 2 * n.h + n.a <= 20 : n.h + n.a <= 15),
};

export function cfgOf(n: Draw<PKey>): Cfg {
  const fruit = n.f === 1 ? "pear" : "apple";
  if (n.k === 1) return { lb: 2, li: n.a, rb: 0, ri: 2 * n.h + n.a, h: n.h, fruit };
  if (n.k === 2) return { lb: 2, li: n.a, rb: 1, ri: n.h + n.a, h: n.h, fruit };
  return { lb: 1, li: n.a, rb: 0, ri: n.h + n.a, h: n.h, fruit };
}

export function BalanceRun({ cfg, intro, done, after, teach = false, children }: { cfg: Cfg; intro: Bi; done: Bi; after: Bi; teach?: boolean; children: ReactNode }) {
  const k = useKitty();
  const [reveal, setReveal] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => {
    k.setHat(null);
    // The story first, then what to do with her hands.
    const how = teach ? T.watchFirst : hasTake(cfg) ? T.goTake : T.goShare;
    k.say(intro, { mood: "curious", then: () => k.say(how) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finished = (shared: boolean) => {
    sayThen(k, shared ? T.shared : T.alone, { mood: "happy" }, () => {
      setReveal(true);
      setOver(true);
      sfx.done();
      k.react("cheer");
      k.say(done, { mood: "happy", then: () => k.say(after, { mood: "curious" }) });
    });
  };

  return (
    <BalanceBoard cfg={cfg} reveal={reveal} teach={teach} onDone={finished}>
      {children}
      {over && <Hint line={T.hintNext} silent />}
    </BalanceBoard>
  );
}
