// One written sum done by her in the houses, column by column: bring or pay, bundle and carry,
// borrow and open, then the digit. Used by the worked scenes and by practice.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, PickPlace, Piece, Scene, Spot, Txt, pick, sfx, nudgeWatch, useCounting, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { LOOK, PlaceSvg, Pieces } from "./art.tsx";
import { advance, get, makeSum, startState } from "./logic.ts";
import type { Op, State } from "./logic.ts";
import { DigitPad, Street, Written } from "./Street.tsx";
import { T, join } from "./text.ts";

/** What she hears on arriving at a step; skipped leading zeros are said first. */
function enterLine(s: State): Bi {
  const lead = s.skipped.map((c) => pick(T.leadZero, c));
  const cur = s.cur;
  const ph = s.phase;
  let line: Bi;
  if (ph.k === "bring") line = pick(T.bring, cur);
  else if (ph.k === "bundle") line = pick(T.over, cur);
  else if (ph.k === "borrow")
    line =
      ph.from === cur + 1
        ? join(pick(T.need, cur), pick(T.borrowGo, ph.from))
        : join(pick(T.need, cur), pick(T.empty, cur * 10 + ph.from), pick(T.borrowGo, ph.from));
  else if (ph.k === "pay") line = pick(T.payGo, cur);
  else if (ph.k === "done") line = T.done;
  else line = pick(T.digitAsk, cur);
  return join(...lead, line);
}

/** What comes after a bundle was opened: the next borrow, the payment, or the next step. */
function afterOpen(next: State): Bi {
  const np = next.phase;
  if (np.k === "borrow") return pick(T.borrowGo, np.from);
  if (np.k === "pay") return pick(T.payGo, next.cur);
  return enterLine(next);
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
    k.say(join(...(intro ? [intro] : []), op === "+" ? T.startPlus : T.startMinus, enterLine(first)), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ph = s.phase;
  const cur = s.cur;
  const give = get(sum.bd, cur);

  useWatch(busy);
  useHelp(ph.k === "done" ? doneHelp : T.help[ph.k]);

  const handOver = (next: State, said: Bi) => {
    setS(next);
    setBusy(false);
    k.say(join(said, T.yourTurn, next.phase.k === "pay" || next.phase.k === "borrow" ? afterOpen(next) : enterLine(next)), { mood: "happy" });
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
    const opening =
      p0.k === "bundle"
        ? pick(T.over, c)
        : join(pick(T.need, c), ...(p0.k === "borrow" && p0.from > c + 1 ? [pick(T.empty, c * 10 + p0.from)] : []));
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
            T.demoCarry,
            once(2, () => {
              sfx.place();
              handOver(advance(sum, s1), T.carried);
            }),
          );
        } else if (p0.k === "borrow") {
          sfx.place();
          sayThen(
            T.demoBorrow,
            once(2, () => {
              sfx.snip();
              handOver(advance(sum, s1), pick(T.opened, p0.from - 1));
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
    if (ph.k === "bring") return pick(T.bring, cur);
    if (ph.k === "carry") return pick(T.carryTo, cur);
    if (ph.k === "borrow") return pick(T.borrowGo, ph.from);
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
    if (ph.k === "borrow") go(next, pick(T.openGo, ph.from - 1));
    else if (ph.k === "carry") go(next, join(T.carried, enterLine(next)));
    else go(next, enterLine(next));
    return true;
  };

  const bundle = () => {
    if (ph.k !== "bundle" || busy) return;
    sfx.group();
    k.react("hop");
    go(advance(sum, s), pick(T.carryGo, cur));
  };

  const open = () => {
    if (ph.k !== "open" || busy) return;
    sfx.snip();
    const at = ph.at;
    const next = advance(sum, s);
    go(next, join(pick(T.opened, at), afterOpen(next)));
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
      k.react("wrongPick");
      k.say(pick(T.digitGentle, cur), { then: () => count.run(`h${cur}`, n, { speak: true, then: () => k.say(pick(T.counted, n), { mood: "curious" }) }) });
      return;
    }
    sfx.group();
    const next = advance(sum, s);
    go(next, join(T.digitRight, enterLine(next)));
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
        <button type="button" className="nb-act" data-pop aria-disabled={busy} data-guide={tap} onClick={busy ? nudgeWatch : bundle}>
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
        <button type="button" className="nb-act" data-pop aria-disabled={busy} data-guide={tap} onClick={busy ? nudgeWatch : open}>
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
              tap={ph.k === "digit" ? cur : null}
            />
            <div className="nb-right">
              <Written sum={sum} res={s.res} carry={s.carry} marks={s.marks} cur={ph.k === "done" ? null : cur} />
              <div className="nb-side">
                {ph.k === "digit" && <DigitPad onPick={digit} />}
                {hint && (
                  <div className="nb-hintbox">
                    <Hint key={`${cur}${ph.k}`} line={hint} />
                  </div>
                )}
              </div>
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
