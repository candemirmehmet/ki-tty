// One written sum done by her in the houses, column by column: bring or pay, bundle and carry,
// borrow and open, then the digit. Used by the worked scenes and by practice. In practice (X01) the same
// round can be seen as blocks or money and, with `head`, worked "Nur im Kopf": these are views over one state.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  Hint,
  PickPlace,
  Piece,
  SHOW_BEAT,
  Scene,
  Spot,
  TapButton,
  Txt,
  celebrate,
  focusLost,
  nudgeWatch,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
  useWatching,
} from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { pick, soundsOf } from "../../kit/index.ts";
import { LOOK, MoneyAt, MoneyPieces, PlaceSvg, Pieces } from "./art.tsx";
import { linesFor } from "./lines.ts";
import type { Lines, StreetKind } from "./lines.ts";
import { advance, get, makeSum, restreet, startState } from "./logic.ts";
import type { Op, State, Sum } from "./logic.ts";
import { DigitPad, Street, Written } from "./Street.tsx";
import { T, join } from "./text.ts";

/** How long the exchange show runs in the money street (the new pieces pop in under the watch). */
const SWAP_MS = 1400;

/** What she hears on arriving at a step; skipped leading zeros are said first. */
function enterLine(L: Lines, s: State, head = false): Bi {
  const ph = s.phase;
  if (head) return ph.k === "done" ? T.money.head.done : T.money.head.ask;
  const lead = s.skipped.map((c) => L.leadZero(c));
  const cur = s.cur;
  let line: Bi;
  if (ph.k === "bring") line = L.bring(cur);
  else if (ph.k === "bundle") line = L.over(cur);
  else if (ph.k === "borrow")
    line = ph.from === cur + 1 ? join(L.need(cur), L.borrowGo(ph.from)) : join(L.need(cur), L.empty(cur * 10 + ph.from), L.borrowGo(ph.from));
  else if (ph.k === "pay") line = L.payGo(cur);
  else if (ph.k === "done") line = T.done;
  else line = L.digitAsk(cur);
  return join(...lead, line);
}

/** The step's "do now" line again, said when she sees the round in the other street: no leading-zero lines. */
function nowLine(L: Lines, s: State, head: boolean): Bi {
  const ph = s.phase;
  if (!head && ph.k === "carry") return L.carryTo(s.cur);
  if (!head && ph.k === "open") return L.openGo(ph.at);
  return enterLine(L, { ...s, skipped: [] }, head);
}

/** What comes after a bundle was opened: the next borrow, the payment, or the next step. */
function afterOpen(L: Lines, next: State): Bi {
  const np = next.phase;
  if (np.k === "borrow") return L.borrowGo(np.from);
  if (np.k === "pay") return L.payGo(next.cur);
  return enterLine(L, next);
}

/** "Nur im Kopf": the moves run silently in the model up to her next digit. */
function toDigit(sum: Sum, s: State): State {
  let n = s;
  for (let i = 0; i < 50 && n.phase.k !== "digit" && n.phase.k !== "done"; i++) n = advance(sum, n);
  return n;
}

/** The live part of a fresh round, for focus after "Nochmal" or a verdict: the piece, the button or the pad.
 *  A sleeping house ("Nur im Kopf") is inert and takes no focus, so it is passed over. */
function liveTarget(root: HTMLElement | null): HTMLElement | null {
  const all = root?.querySelectorAll<HTMLElement>(".nb-top .pl-piece, .nb-porch .pl-piece, .nb-act, .nb-pad button, .nb-house[data-cur='true'] .nb-body");
  return Array.from(all ?? []).find((el) => !el.closest("[inert]")) ?? null;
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
  street = "blocks",
  head = false,
  modes,
  side,
  chain = false,
  grab = false,
  lit = null,
  marker,
  firstOpen,
  modesHelp = null,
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
  street?: StreetKind;
  /** "Nur im Kopf": the houses sleep, she writes the digits only. */
  head?: boolean;
  /** Above the written sum: the street and head buttons. */
  modes?: ReactNode;
  /** Under the written sum: KI-tty's card. */
  side?: ReactNode;
  /** The steep claim round: after the second exchange in a row KI-tty asks her to count the Zehnerhaus. */
  chain?: boolean;
  /** Focus the round's live part once it is on screen (a new round, a closed claim). */
  grab?: boolean;
  /** A column of the written sum lit for a moment. */
  lit?: number | null;
  /** The round kind's class, for the walk (`neighbours-round-<kind>`). */
  marker?: string;
  /** Asked at each money exchange: true the first time in a practice visit, when KI-tty says why the money is the same. */
  firstOpen?: () => boolean;
  /** Said with the help until her first move, and once the sum is done: what the buttons of `modes` and the bar do. */
  modesHelp?: Bi | null;
}) {
  const k = useKitty();
  const count = useCounting();
  const watching = useWatching();
  const money = street === "money";
  const L = linesFor(street);
  const sum = useMemo(() => makeSum(a, b, op, money ? 2 : 1), [a, b, op, money]);
  const [s, setS] = useState<State>(() => (head ? toDigit(sum, startState(sum)) : startState(sum)));
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(false);
  const [swap, setSwap] = useState<{ readonly at: number; readonly focus: string } | null>(null);
  const [awake, setAwake] = useState<number | null>(null);
  // "Nur im Kopf": the written marks as of her last digit, so an exchange shows only once she wrote its column.
  const [snap, setSnap] = useState<{ readonly marks: State["marks"]; readonly carry: State["carry"] } | null>(() => {
    const st = startState(sum);
    return head ? { marks: st.marks, carry: st.carry } : null;
  });
  const [chainAsk, setChainAsk] = useState(false);
  // Until her first move the help also explains the street buttons.
  const [fresh, setFresh] = useState(true);
  // Where focus goes after an exchange when no show runs (calm mode, the block street).
  const [refocus, setRefocus] = useState<{ readonly sel: string } | null>(null);
  // Her last wrong digit keeps the neutral outline until her next pick (B11).
  const [wrongDigit, setWrongDigit] = useState<number | null>(null);
  const opens = useRef(0);
  const root = useRef<HTMLDivElement>(null);

  const first = useMemo(() => startState(sum), [sum]);
  const opening = join(
    ...(intro ? [intro] : []),
    ...(head ? [T.money.head.start, T.money.head.ask] : [op === "+" ? L.startPlus : L.startMinus, enterLine(L, first)]),
  );

  useEffect(() => {
    k.say(opening, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the sum's opening, said once

  useEffect(() => {
    if (grab && focusLost()) liveTarget(root.current)?.focus();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: focus the new round's live part once

  // The other street keeps the state; only the Franken digit's rule differs (restreet). The old street's line stops
  // and the step's line comes again in the new street's words; a done sum keeps its done line and its fallback.
  const seenStreet = useRef(street);
  useEffect(() => {
    if (seenStreet.current === street) return;
    seenStreet.current = street;
    const next = restreet(sum, s);
    setChainAsk(false);
    if (busy) {
      setS(next);
      return;
    }
    if (next.phase.k === "done") {
      // Seen as blocks, a waiting Franken digit 0 is not written: the sum is done now, with its done line and Weiter.
      if (s.phase.k === "done") setS(next);
      else {
        k.cut();
        go(next, head ? T.money.head.done : T.done);
      }
      return;
    }
    setS(next);
    k.cut();
    k.say(nowLine(L, next, head), { mood: "curious" });
  }, [street]); // eslint-disable-line react-hooks/exhaustive-deps -- only a street change runs it; it reads that render's state

  const ph = s.phase;
  const cur = s.cur;
  const give = get(sum.bd, cur);
  const swapping = swap !== null;

  useWatch(busy || swapping);
  const baseHelp = ph.k === "done" ? doneHelp : head ? T.money.head.help : L.help[ph.k];
  const withModes = modesHelp !== null && (fresh || ph.k === "done");
  const help = useMemo(() => (withModes && baseHelp ? join(baseHelp, modesHelp as Bi) : baseHelp), [withModes, baseHelp, modesHelp]);
  useHelp(help);

  // The exchange show ends in the round's own timer; focus goes to the house (or piece) that received the new pieces.
  useEffect(() => {
    if (!swap) return;
    // A board change, so not a k.later: a cut line must never leave the board locked (README rule 2).
    const t = window.setTimeout(() => {
      setSwap(null);
      if (!focusLost()) return;
      const el = root.current?.querySelector<HTMLElement>(swap.focus) ?? liveTarget(root.current);
      el?.focus();
    }, SWAP_MS);
    return () => window.clearTimeout(t);
  }, [swap]);

  // Without the show, focus moves at once: the pressed button is gone, and focus never falls to the page.
  useEffect(() => {
    if (!refocus || !focusLost()) return;
    (root.current?.querySelector<HTMLElement>(refocus.sel) ?? liveTarget(root.current))?.focus();
  }, [refocus]);

  const handOver = (next: State, said: Bi) => {
    setS(next);
    setBusy(false);
    k.say(join(said, T.yourTurn, next.phase.k === "pay" || next.phase.k === "borrow" ? afterOpen(L, next) : enterLine(L, next)), { mood: "happy" });
  };

  // Each demo move runs a beat after its line (the kit's `then` always runs once; the demo is a show, so she cannot
  // cut it). B5: no fallback timer beside the `then`.
  const sayThenMove = (line: Bi, fn: () => void, mood: "proud" | "happy" = "happy") => {
    k.say(line, { mood, then: () => k.later(SHOW_BEAT.beat, fn) });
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
    sayThenMove(
      join(opening, T.watch),
      () => {
        setS(s1);
        if (p0.k === "bundle") {
          sfx.group();
          k.react("hop");
          sayThenMove(T.demoCarry, () => {
            sfx.place();
            handOver(advance(sum, s1), T.carried);
          });
        } else if (p0.k === "borrow") {
          sfx.place();
          sayThenMove(T.demoBorrow, () => {
            sfx.snip();
            handOver(advance(sum, s1), pick(T.opened, p0.from - 1));
          });
        }
      },
      "proud",
    );
  };

  const go = (next: State, line: Bi) => {
    if (demo && !shown && (next.phase.k === "bundle" || next.phase.k === "borrow")) {
      showOnce(next);
      return;
    }
    setS(next);
    setFresh(false);
    if (next.phase.k === "done") {
      celebrate(k, "task");
      // onDone shows «Weiter» after this line; the help button and counting do not drop the `then` (kit README).
      k.say(line, { mood: "proud", then: () => onDone?.() });
    } else k.say(line, { mood: "happy" });
  };

  // "Nur im Kopf" on: the houses fall asleep at the state they are in; off: they wake at the model's state.
  const headSeen = useRef(head);
  useEffect(() => {
    if (headSeen.current === head) return;
    headSeen.current = head;
    setAwake(null);
    if (ph.k === "done") return;
    if (head) {
      setSnap({ marks: s.marks, carry: s.carry });
      k.say(join(T.money.head.start, T.money.head.ask), { mood: "curious" });
    } else k.say(enterLine(L, s), { mood: "curious" });
  }, [head]); // eslint-disable-line react-hooks/exhaustive-deps -- only the toggle runs it; it reads that render's state

  // In "Nur im Kopf" the moves between two digits run in the model without a word.
  useEffect(() => {
    if (!head || ph.k === "digit" || ph.k === "done" || swapping || busy) return;
    const next = toDigit(sum, s);
    if (next.phase.k === "done") go(next, T.money.head.done);
    else setS(next);
  }, [head, s]); // eslint-disable-line react-hooks/exhaustive-deps -- sum, busy and swapping change only with s or head here (no exchange button in Nur im Kopf)

  const locked = busy || swapping;

  /** The instruction again, after a move to the wrong place. */
  const doNow = (): Bi => {
    if (ph.k === "bring") return L.bring(cur);
    if (ph.k === "carry") return L.carryTo(cur);
    if (ph.k === "borrow") return L.borrowGo(ph.from);
    return T.payTo;
  };

  const place = (piece: string, spot: string): boolean => {
    if (locked) return false;
    const ok =
      (ph.k === "bring" && piece === "cart" && spot === `house${cur}`) ||
      (ph.k === "carry" && piece === "bundle" && spot === `house${cur + 1}`) ||
      (ph.k === "borrow" && piece === "loan" && spot === `house${ph.from - 1}`) ||
      (ph.k === "pay" && piece === "pay" && spot === `bag${cur}`);
    if (!ok) {
      k.say(join(T.notThere, doNow()), { mood: "thinking" });
      return false;
    }
    setChainAsk(false);
    const next = advance(sum, s);
    if (ph.k === "borrow") go(next, L.openGo(ph.from - 1));
    else if (ph.k === "carry") go(next, join(L.carried, enterLine(L, next)));
    else go(next, enterLine(L, next));
    return true;
  };

  const bundle = () => {
    if (ph.k !== "bundle" || busy) return;
    if (watching) {
      nudgeWatch();
      return;
    }
    sfx.group();
    k.react("hop");
    setChainAsk(false);
    const focus = `.nb-house[data-place="${cur}"] .nb-porch .pl-piece`;
    if (money && !k.calm) setSwap({ at: cur, focus });
    else setRefocus({ sel: focus });
    go(advance(sum, s), L.carryGo(cur));
  };

  const open = () => {
    if (ph.k !== "open" || busy) return;
    if (watching) {
      nudgeWatch();
      return;
    }
    sfx.snip();
    const at = ph.at;
    const next = advance(sum, s);
    opens.current += 1;
    const focus = `.nb-house[data-place="${at}"] .nb-body`;
    if (money && !k.calm) setSwap({ at, focus });
    else setRefocus({ sel: focus });
    const firstSwap = money && firstOpen?.() === true;
    const extra = firstSwap ? [T.money.work.firstSwap] : [];
    if (chain && opens.current === 2) {
      setChainAsk(true);
      go(next, join(L.opened(at), ...extra, T.money.steep.chain));
      return;
    }
    setChainAsk(false);
    go(next, join(L.opened(at), ...extra, afterOpen(L, next)));
  };

  const body = s.h.map((n, p) => {
    if (ph.k === "borrow" && p === ph.from) return n - 1;
    if (ph.k === "pay" && p === cur) return n - give;
    return n;
  });

  const countHouse = (p: number) => {
    if (locked) return;
    count.clear();
    if (chainAsk && p === 2) {
      setChainAsk(false);
      const n = get(body, p);
      k.cut();
      count.run(`h${p}`, n, {
        speak: true,
        then: () => k.say(join(pick(T.counted, n), T.money.steep.chainSaid, afterOpen(L, s)), { mood: "happy" }),
      });
      return;
    }
    count.run(`h${p}`, get(body, p), { speak: true });
  };

  const digit = (d: number) => {
    if (ph.k !== "digit") return;
    if (watching) {
      nudgeWatch();
      return;
    }
    // Stops the counting help of an earlier wrong digit, so it never runs into the next house.
    k.cut();
    setChainAsk(false);
    const n = get(s.h, cur);
    setWrongDigit(d !== n ? d : null);
    if (d !== n) {
      if (head) {
        // The pad is a Decision here: a wrong digit is her wrong pick.
        k.react("wrongPick");
        // That one house wakes at its state after the exchanges and the payment; the column's marks show.
        setAwake(cur);
        setSnap({ marks: s.marks, carry: s.carry });
        k.say(T.money.head.wake, {
          then: () =>
            count.run(`h${cur}`, n, { speak: true, then: () => k.say(join(pick(T.counted, n), T.money.head.again), { mood: "curious" }) }),
        });
        return;
      }
      k.react("wrongPick");
      k.say(L.digitGentle(cur), { then: () => count.run(`h${cur}`, n, { speak: true, then: () => k.say(pick(T.counted, n), { mood: "curious" }) }) });
      return;
    }
    sfx.group();
    const next = advance(sum, s);
    if (head) {
      setAwake(null);
      setSnap({ marks: next.marks, carry: next.carry });
    }
    go(next, join(T.digitRight, enterLine(L, next, head)));
  };

  const accepts = (p: number): boolean =>
    !locked && ((ph.k === "bring" && p === cur) || (ph.k === "carry" && p === cur + 1) || (ph.k === "borrow" && p === ph.from - 1));

  const many = (p: number, n: number, sc: number) => (money ? <MoneyPieces lang={k.lang} place={p} n={n} s={sc} /> : <Pieces place={p} n={n} s={sc} />);
  const one = (p: number, sc = 1) => (money ? <MoneyAt lang={k.lang} place={p} s={sc} /> : <PlaceSvg place={p} s={sc} />);

  const top = (p: number): ReactNode => {
    const g = get(sum.bd, p);
    if (g === 0) return null;
    if (op === "+") {
      if (s.brought[p]) return <span className="nb-cart" data-empty="true" />;
      if (ph.k === "bring" && p === cur)
        return (
          <Piece id="cart" label={L.cartLabel(p, g)} wiggle className="nb-cart">
            {many(p, g, 0.7)}
          </Piece>
        );
      return (
        <span className="nb-cart" data-off="true">
          {many(p, g, 0.7)}
        </span>
      );
    }
    const on = ph.k === "pay" && p === cur && !locked;
    return (
      <Spot id={`bag${p}`} label={L.bagLabel(p, g)} accepts={on} className={`nb-bag${on ? " nb-on" : ""}${s.paid[p] ? " nb-paid" : ""}`}>
        <span>− {g}</span>
        {s.paid[p] && <span style={{ display: "flex" }}>{many(p, g, 0.6)}</span>}
      </Spot>
    );
  };

  const tap = locked ? undefined : "tap";
  const porch = (p: number): ReactNode => {
    if (ph.k === "bundle" && p === cur)
      return (
        <TapButton quiet className="nb-act" data-pop aria-disabled={busy || swapping || undefined} data-guide={tap} onClick={busy ? nudgeWatch : bundle}>
          {one(cur + 1, 0.7)} <Txt line={L.bundleBtn} />
        </TapButton>
      );
    if (ph.k === "carry" && p === cur)
      return (
        <Piece id="bundle" label={L.passLabel(cur + 1)} wiggle className="nb-grab">
          {one(cur + 1)}
        </Piece>
      );
    if (ph.k === "borrow" && p === ph.from)
      return (
        <Piece id="loan" label={L.passLabel(p)} wiggle className="nb-grab">
          {one(p)}
        </Piece>
      );
    if (ph.k === "open" && p === ph.at)
      return (
        <TapButton quiet className="nb-act" data-pop aria-disabled={busy || swapping || undefined} data-guide={tap} onClick={busy ? nudgeWatch : open}>
          {one(p + 1, 0.7)} <Txt line={L.openBtn} />
        </TapButton>
      );
    if (ph.k === "pay" && p === cur)
      return (
        <Piece id="pay" label={L.payLabel(p, give)} wiggle className="nb-grab">
          {many(p, give, 0.6)}
        </Piece>
      );
    return null;
  };

  const hint = ph.k === "done" || locked ? null : head ? T.money.head.hint : L.hint[ph.k];
  const asleep = (p: number) => head && ph.k !== "done" && awake !== p;
  const written = head && snap && ph.k !== "done" ? snap : { marks: s.marks, carry: s.carry };
  // How many sounds the opening and the hint make: the walk's leave-mid-show count.
  const says = soundsOf(opening, k.lang) + (hint ? soundsOf(hint, k.lang) : 0);

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="nb-fit">
            {/* data-says is read only by the walk driver (tests/play-e2e/mid/neighbours.ts); nothing in the app uses it. */}
            <div ref={root} className={`nb-wrap${marker ? ` ${marker}` : ""}`} data-calm={k.calm} data-says={says}>
              <Street
                h={s.h}
                body={body}
                cur={ph.k === "done" ? null : cur}
                ten={(p) => ph.k === "bundle" && p === cur}
                accepts={accepts}
                onHouse={countHouse}
                shown={(p) => count.shown(`h${p}`)}
                top={head ? undefined : top}
                porch={head ? undefined : porch}
                street={street}
                asleep={asleep}
                swap={swap?.at ?? null}
                tap={chainAsk ? 2 : ph.k === "digit" && !head ? cur : null}
              />
              <div className="nb-right">
                {modes}
                <Written sum={sum} res={s.res} carry={written.carry} marks={written.marks} cur={ph.k === "done" ? null : cur} money={money} lit={lit} />
                {side}
                <div className="nb-side">
                  {ph.k === "digit" && <DigitPad onPick={digit} picked={wrongDigit} />}
                  {hint && (
                    <div className="nb-hintbox">
                      <Hint key={`${cur}${ph.k}${head}`} line={hint} />
                    </div>
                  )}
                </div>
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
