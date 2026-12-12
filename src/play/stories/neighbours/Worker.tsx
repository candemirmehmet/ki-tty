// One written sum done by her in the houses, column by column: bring or pay, bundle and carry,
// borrow and open, then the digit. Used by the worked scenes and by practice.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, PickPlace, Piece, Scene, Spot, Txt, sfx, useCounting, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { LOOK, PlaceSvg, Pieces } from "./art.tsx";
import { advance, get, makeSum, startState } from "./logic.ts";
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

/** What comes after a bundle was opened: the next borrow, the payment, or the next step. */
function afterOpen(sum: Sum, next: State): Bi {
  const np = next.phase;
  if (np.k === "borrow") return T.borrowGo(np.from);
  if (np.k === "pay") return T.payGo(next.cur, get(sum.bd, next.cur), get(next.h, next.cur));
  return enterLine(sum, next);
}

export function Worker({
  a,
  b,
  op,
  intro,
  demo = false,
  doneHelp = null,
  onDone,
  children,
}: {
  a: number;
  b: number;
  op: Op;
  intro?: Bi;
  /** KI-tty does the first bundle-and-carry (or borrow-and-open) herself, then hands over. */
  demo?: boolean;
  /** The help line once the sum is done (what to click next). */
  doneHelp?: Bi | null;
  onDone?: () => void;
  children?: ReactNode;
}) {
  const k = useKitty();
  const count = useCounting();
  const sum = useMemo(() => makeSum(a, b, op), [a, b, op]);
  const [s, setS] = useState<State>(() => startState(sum));
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const first = startState(sum);
    k.say(join(...(intro ? [intro] : []), T.start(a, b, op), enterLine(sum, first)), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ph = s.phase;
  const cur = s.cur;
  const give = get(sum.bd, cur);

  useWatch(busy);
  useHelp(ph.k === "done" ? doneHelp : T.help[ph.k]);

  const handOver = (next: State, said: Bi) => {
    setS(next);
    setBusy(false);
    k.say(join(said, T.yourTurn, next.phase.k === "pay" || next.phase.k === "borrow" ? afterOpen(sum, next) : enterLine(sum, next)), { mood: "happy" });
  };

  // Each demo move runs after its line, or after a fallback wait: any other line (the help button,
  // counting) drops a pending `then`, and the demo must never hang half done.
  const stage = useRef(0);
  const once = (n: number, fn: () => void) => () => {
    if (stage.current !== n) return;
    stage.current = n + 1;
    fn();
  };
  const sayThen = (line: Bi, fn: () => void, mood: "proud" | "happy" = "happy") => {
    k.say(line, { mood, then: () => k.later(700, fn) });
    k.later(3000 + 80 * line[k.lang].length, fn);
  };

  // "Schau zu, ich zeige es dir": started from her click that led here, one move at a time.
  const showOnce = (st: State) => {
    setShown(true);
    setBusy(true);
    setS(st);
    const c = st.cur;
    const p0 = st.phase;
    const have = get(st.h, c);
    const opening =
      p0.k === "bundle"
        ? T.over(c, have)
        : join(T.need(c, have, get(sum.bd, c)), ...(p0.k === "borrow" && p0.from > c + 1 ? [T.empty(c, p0.from)] : []));
    const s1 = advance(sum, st);
    stage.current = 1;
    sayThen(
      join(opening, T.watch),
      once(1, () => {
        setS(s1);
        if (p0.k === "bundle") {
          sfx.group();
          k.react("hop");
          sayThen(
            T.demoCarry(c),
            once(2, () => {
              sfx.place();
              handOver(advance(sum, s1), T.carried);
            }),
          );
        } else if (p0.k === "borrow") {
          sfx.place();
          sayThen(
            T.demoBorrow(p0.from),
            once(2, () => {
              sfx.snip();
              handOver(advance(sum, s1), T.opened(p0.from - 1));
            }),
          );
        }
      }),
      "proud",
    );
  };

  const go = (next: State, line: Bi) => {
    if (demo && !shown && (next.phase.k === "bundle" || next.phase.k === "borrow")) {
      showOnce(next);
      return;
    }
    setS(next);
    if (next.phase.k === "done") {
      k.react("cheer");
      // onDone shows «Weiter»: it must come even when the help button cuts this line off.
      let fired = false;
      const fin = () => {
        if (fired) return;
        fired = true;
        onDone?.();
      };
      k.say(line, { mood: "proud", then: fin });
      k.later(3000 + 80 * line[k.lang].length, fin);
    } else k.say(line, { mood: "happy" });
  };

  /** The instruction again, after a move to the wrong place. */
  const doNow = (): Bi => {
    if (ph.k === "bring") return T.bring(cur, give);
    if (ph.k === "carry") return T.carryTo(cur);
    if (ph.k === "borrow") return T.borrowGo(ph.from);
    return T.payTo;
  };

  const place = (piece: string, spot: string): boolean => {
    if (busy) return false;
    const ok =
      (ph.k === "bring" && piece === "cart" && spot === `house${cur}`) ||
      (ph.k === "carry" && piece === "bundle" && spot === `house${cur + 1}`) ||
      (ph.k === "borrow" && piece === "loan" && spot === `house${ph.from - 1}`) ||
      (ph.k === "pay" && piece === "pay" && spot === `bag${cur}`);
    if (!ok) {
      k.say(join(T.notThere, doNow()), { mood: "thinking" });
      return false;
    }
    const next = advance(sum, s);
    if (ph.k === "borrow") go(next, T.openGo(ph.from - 1));
    else if (ph.k === "carry") go(next, join(T.carried, enterLine(sum, next)));
    else go(next, enterLine(sum, next));
    return true;
  };

  const bundle = () => {
    if (ph.k !== "bundle" || busy) return;
    sfx.group();
    k.react("hop");
    go(advance(sum, s), T.carryGo(cur));
  };

  const open = () => {
    if (ph.k !== "open" || busy) return;
    sfx.snip();
    const at = ph.at;
    const next = advance(sum, s);
    go(next, join(T.opened(at), afterOpen(sum, next)));
  };

  const body = s.h.map((n, p) => {
    if (ph.k === "borrow" && p === ph.from) return n - 1;
    if (ph.k === "pay" && p === cur) return n - give;
    return n;
  });

  const countHouse = (p: number) => {
    if (busy) return;
    count.clear();
    count.run(`h${p}`, get(body, p), { speak: true });
  };

  const digit = (d: number) => {
    if (ph.k !== "digit") return;
    // Stops the counting help of an earlier wrong digit, so it never runs into the next house.
    k.cut();
    const n = get(s.h, cur);
    if (d !== n) {
      sfx.lookAgain();
      k.setMood("thinking");
      k.say(T.digitGentle(cur), { then: () => count.run(`h${cur}`, n, { speak: true, then: () => k.say(T.counted(n), { mood: "curious" }) }) });
      return;
    }
    sfx.group();
    const next = advance(sum, s);
    go(next, join(T.digitRight(d), enterLine(sum, next)));
  };

  const accepts = (p: number): boolean =>
    !busy && ((ph.k === "bring" && p === cur) || (ph.k === "carry" && p === cur + 1) || (ph.k === "borrow" && p === ph.from - 1));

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
    const on = ph.k === "pay" && p === cur && !busy;
    return (
      <Spot id={`bag${p}`} label={T.bagLabel(p, g)} accepts={on} className={`nb-bag${on ? " nb-on" : ""}${s.paid[p] ? " nb-paid" : ""}`}>
        <span>− {g}</span>
        {s.paid[p] && (
          <span style={{ display: "flex" }}>
            <Pieces place={p} n={g} s={0.6} />
          </span>
        )}
      </Spot>
    );
  };

  const tap = busy ? undefined : "tap";
  const porch = (p: number): ReactNode => {
    if (ph.k === "bundle" && p === cur)
      return (
        <button type="button" className="nb-act" data-pop disabled={busy} data-guide={tap} onClick={bundle}>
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
        <button type="button" className="nb-act" data-pop disabled={busy} data-guide={tap} onClick={open}>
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

  const hint = ph.k === "done" || busy ? null : T.hint[ph.k];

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
              {ph.k === "digit" && <DigitPad onPick={digit} mark={get(s.h, cur)} />}
              {hint && (
                <div className="nb-hintbox">
                  <Hint key={`${cur}${ph.k}`} line={hint} />
                </div>
              )}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions>{children && <div className="nb-row">{children}</div>}</Actions>
      <style href="ki-tty-neighbours" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
