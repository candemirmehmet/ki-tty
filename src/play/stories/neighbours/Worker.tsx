// One written sum done by her in the houses, column by column: bring or pay, bundle and carry,
// borrow and open, then the digit. Used by the worked scenes and by practice.
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, PickPlace, Piece, Scene, Spot, Txt, sfx, useCounting, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { LOOK, PlaceSvg, Pieces } from "./art.tsx";
import { get, makeSum, setAt, settle, startState } from "./logic.ts";
import type { Op, State, Sum } from "./logic.ts";
import { DigitPad, Street, Written } from "./Street.tsx";
import { T, join } from "./text.ts";

/** What she hears on arriving at a step; skipped leading zeros are said first. */
function enterLine(sum: Sum, s: State): Bi {
  const lead = s.skipped.map((c) => T.leadZero(c));
  const cur = s.cur;
  const give = get(sum.bd, cur);
  const have = get(s.h, cur);
  const ph = s.phase;
  let line: Bi;
  if (ph.k === "bring") line = T.bring(cur, give);
  else if (ph.k === "bundle") line = T.over(cur, have);
  else if (ph.k === "borrow")
    line = ph.from === cur + 1 ? join(T.need(cur, have, give), T.borrowGo(ph.from)) : join(T.need(cur, have, give), T.empty(cur, ph.from), T.borrowGo(ph.from));
  else if (ph.k === "pay") line = T.payGo(cur, give, have);
  else if (ph.k === "done") line = T.done(sum.a, sum.b, sum.op, sum.result);
  else line = T.digitAsk(cur, have);
  return join(...lead, line);
}

export function Worker({
  a,
  b,
  op,
  intro,
  onDone,
  children,
}: {
  a: number;
  b: number;
  op: Op;
  intro?: Bi;
  onDone?: () => void;
  children?: ReactNode;
}) {
  const k = useKitty();
  const count = useCounting();
  const sum = useMemo(() => makeSum(a, b, op), [a, b, op]);
  const [s, setS] = useState<State>(() => startState(sum));

  useEffect(() => {
    const first = startState(sum);
    k.say(join(...(intro ? [intro] : []), T.start(a, b, op), enterLine(sum, first)), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (next: State, line: Bi) => {
    setS(next);
    if (next.phase.k === "done") {
      k.react("cheer");
      k.say(line, { mood: "proud", then: onDone });
    } else k.say(line, { mood: "happy" });
  };

  const ph = s.phase;
  const cur = s.cur;
  const give = get(sum.bd, cur);

  const place = (piece: string, spot: string) => {
    if (ph.k === "bring" && piece === "cart" && spot === `house${cur}`) {
      sfx.pop();
      const next = settle(sum, { ...s, h: setAt(s.h, cur, get(s.h, cur) + give), brought: setAt(s.brought, cur, true) });
      go(next, enterLine(sum, next));
    } else if (ph.k === "carry" && piece === "bundle" && spot === `house${cur + 1}`) {
      sfx.whoosh();
      const next = settle(sum, { ...s, h: setAt(s.h, cur + 1, get(s.h, cur + 1) + 1), carry: setAt(s.carry, cur + 1, 1) });
      go(next, join(T.carried, enterLine(sum, next)));
    } else if (ph.k === "borrow" && piece === "loan" && spot === `house${ph.from - 1}`) {
      sfx.whoosh();
      const left = get(s.h, ph.from) - 1;
      const marks = setAt(s.marks, ph.from, [...(s.marks[ph.from] ?? []), left]);
      go({ ...s, h: setAt(s.h, ph.from, left), marks, phase: { k: "open", at: ph.from - 1 } }, T.openGo(ph.from - 1));
    } else if (ph.k === "pay" && piece === "pay" && spot === `bag${cur}`) {
      sfx.pop();
      const next = settle(sum, { ...s, h: setAt(s.h, cur, get(s.h, cur) - give), paid: setAt(s.paid, cur, true) });
      go(next, enterLine(sum, next));
    }
  };

  const bundle = () => {
    if (ph.k !== "bundle") return;
    sfx.clack();
    k.react("hop");
    go({ ...s, h: setAt(s.h, cur, get(s.h, cur) - 10), phase: { k: "carry" } }, T.carryGo(cur));
  };

  const open = () => {
    if (ph.k !== "open") return;
    sfx.snip();
    const at = ph.at;
    const now = get(s.h, at) + 10;
    const marks = setAt(s.marks, at, [...(s.marks[at] ?? []), now]);
    const next = settle(sum, { ...s, h: setAt(s.h, at, now), marks });
    const np = next.phase;
    const line = np.k === "borrow" ? T.borrowGo(np.from) : np.k === "pay" ? T.payGo(cur, give, get(next.h, cur)) : enterLine(sum, next);
    go(next, join(T.opened(at), line));
  };

  const body = s.h.map((n, p) => {
    if (ph.k === "borrow" && p === ph.from) return n - 1;
    if (ph.k === "pay" && p === cur) return n - give;
    return n;
  });

  const countHouse = (p: number) => {
    count.clear();
    count.run(`h${p}`, get(body, p), { speak: true });
  };

  const digit = (d: number) => {
    if (ph.k !== "digit") return;
    const n = get(s.h, cur);
    if (d !== n) {
      sfx.boing();
      k.setMood("thinking");
      k.say(T.digitGentle(cur));
      k.later(1400, () => count.run(`h${cur}`, n, { speak: true, then: () => k.say(T.counted(n), { mood: "curious" }) }));
      return;
    }
    count.clear();
    sfx.pop();
    const next = settle(sum, { ...s, res: setAt(s.res, cur, d), cur: cur + 1 });
    go(next, join(T.digitRight(d), enterLine(sum, next)));
  };

  const accepts = (p: number): boolean =>
    (ph.k === "bring" && p === cur) || (ph.k === "carry" && p === cur + 1) || (ph.k === "borrow" && p === ph.from - 1);

  const top = (p: number): ReactNode => {
    const g = get(sum.bd, p);
    if (g === 0) return null;
    if (op === "+") {
      if (s.brought[p]) return <span className="nb-cart" data-empty="true" />;
      if (ph.k === "bring" && p === cur)
        return (
          <Piece id="cart" label={T.cartLabel(p, g)} wiggle className="nb-cart">
            <Pieces place={p} n={g} s={0.7} />
          </Piece>
        );
      return (
        <span className="nb-cart" data-off="true">
          <Pieces place={p} n={g} s={0.7} />
        </span>
      );
    }
    return (
      <Spot id={`bag${p}`} label={T.bagLabel(p, g)} accepts={ph.k === "pay" && p === cur} className="nb-bag">
        <span>− {g}</span>
        {s.paid[p] && (
          <span style={{ display: "flex" }}>
            <Pieces place={p} n={g} s={0.6} />
          </span>
        )}
      </Spot>
    );
  };

  const porch = (p: number): ReactNode => {
    if (ph.k === "bundle" && p === cur)
      return (
        <button type="button" className="nb-act" onClick={bundle}>
          <PlaceSvg place={cur + 1} s={0.7} /> <Txt line={T.bundleBtn} />
        </button>
      );
    if (ph.k === "carry" && p === cur)
      return (
        <Piece id="bundle" label={T.bundleLabel(cur + 1)} wiggle className="nb-grab">
          <PlaceSvg place={cur + 1} />
        </Piece>
      );
    if (ph.k === "borrow" && p === ph.from)
      return (
        <Piece id="loan" label={T.bundleLabel(p)} wiggle className="nb-grab">
          <PlaceSvg place={p} />
        </Piece>
      );
    if (ph.k === "open" && p === ph.at)
      return (
        <button type="button" className="nb-act" onClick={open}>
          <PlaceSvg place={p + 1} s={0.7} /> <Txt line={T.openBtn} />
        </button>
      );
    if (ph.k === "pay" && p === cur)
      return (
        <Piece id="pay" label={T.payLabel(p, give)} wiggle className="nb-grab">
          <Pieces place={p} n={give} s={0.6} />
        </Piece>
      );
    return null;
  };

  const hint = ph.k === "done" ? null : ph.k === "digit" ? T.hint.digit : T.hint[ph.k];

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="nb-wrap">
            <Street
              h={s.h}
              body={body}
              cur={ph.k === "done" ? null : cur}
              ten={(p) => ph.k === "bundle" && p === cur}
              accepts={accepts}
              onHouse={countHouse}
              shown={(p) => count.shown(`h${p}`)}
              top={top}
              porch={porch}
            />
            <div className="nb-right">
              <Written sum={sum} res={s.res} carry={s.carry} marks={s.marks} cur={ph.k === "done" ? null : cur} />
              {ph.k === "digit" && <DigitPad onPick={digit} />}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {!children && hint && <Hint line={hint} />}
        {children}
      </Actions>
      <style href="ki-tty-neighbours" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
