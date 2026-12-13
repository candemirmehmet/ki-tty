// NEW: steep practice with big numbers (owner's example 123 - 14 against 14 - 123). The fish come in
// boxes of 100, bundles of 10 and single fish; when a column runs short she opens the next bigger one.
// The first time an opening is needed, KI-tty opens one herself ("Schau zu"), then says "Jetzt du".
import { useEffect, useRef, useState } from "react";
import type { MutableRefObject, ReactNode } from "react";
import { Actions, BigButton, FishSvg, Hint, KIT, MathCard, PlateSvg, Scene, ToKitty, Txt, WhyChooser, sfx, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { BundleSvg, CrateSvg } from "./art.tsx";
import { BackButton, TapHere } from "./Examples.tsx";
import { T } from "./text.ts";

type Col = "h" | "t" | "o";
/** KI-tty's show: from "Schau zu" to the opening, and from the opening to "Jetzt du" (guessed line lengths). */
const SHOW_MS = 4000;
const OPENED_MS = 2500;
/** Piece ids on the plate per column, and how many of each column KI-tty still wants. */
interface Pv {
  readonly h: readonly string[];
  readonly t: readonly string[];
  readonly o: readonly string[];
  readonly nh: number;
  readonly nt: number;
  readonly no: number;
}
type Outcome = "left" | "exact" | "short";

const ids = (p: string, n: number) => Array.from({ length: n }, (_, i) => `${p}${i}`);
function split(have: number, want: number, tag: string): Pv {
  return {
    h: ids(`${tag}h`, Math.floor(have / 100)),
    t: ids(`${tag}t`, Math.floor(have / 10) % 10),
    o: ids(`${tag}o`, have % 10),
    nh: Math.floor(want / 100),
    nt: Math.floor(want / 10) % 10,
    no: want % 10,
  };
}
// An opener shows only when it is the next thing to do: the column she needs is empty.
const needTen = (p: Pv) => p.no > 0 && p.o.length === 0 && p.t.length > 0;
const needHundred = (p: Pv) => p.h.length > 0 && p.t.length === 0 && (p.nt > 0 || (p.no > 0 && p.o.length === 0));
const finished = (p: Pv) => p.nh + p.nt + p.no === 0;
const canEat = (p: Pv, c: Col) => (c === "h" ? p.nh > 0 : c === "t" ? p.nt > 0 : p.no > 0) && p[c].length > 0;
const stuck = (p: Pv) => !finished(p) && !canEat(p, "h") && !canEat(p, "t") && !canEat(p, "o") && !needTen(p) && !needHundred(p);

/** `have` > `want`. Part a: eat `want` of `have`. Part b: the other order, guessed first, and she runs out. */
export function BigRound({
  have,
  want,
  onBack,
  bar,
  taught,
}: {
  have: number;
  want: number;
  onBack: () => void;
  bar: ReactNode;
  /** Set once KI-tty has shown an opening herself in this visit of the story. */
  taught: MutableRefObject<boolean>;
}) {
  const k = useKitty();
  const [part, setPart] = useState<"a" | "b">("a");
  const [phase, setPhase] = useState<"guess" | "feed" | "result">("feed");
  const [pv, setPvState] = useState<Pv>(() => split(have, want, "a"));
  const pvRef = useRef(pv);
  const [aDone, setADone] = useState(false);
  const [demo, setDemo] = useState(false);
  const [shown, setShown] = useState(taught.current);
  const guessRef = useRef<Outcome | null>(null);
  // Bumped on every part change, so a pending resolve from the part she left does nothing.
  const gen = useRef(0);
  const seq = useRef(0);

  /** Part a's first lines; when an opening is needed at once and is still new, she is asked to watch first. */
  const sayStart = (p: Pv) => {
    const ask = !taught.current && (needTen(p) || needHundred(p));
    k.say(T.bigA(have, want), { mood: "thinking", then: () => k.say(ask ? T.showAsk : T.bigDo) });
  };
  useEffect(() => {
    k.setHat(null);
    sayStart(pvRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setPv = (p: Pv) => {
    pvRef.current = p;
    setPvState(p);
  };

  const resolve = (g: number, which: "a" | "b") => {
    if (g !== gen.current) return;
    setPhase("result");
    if (which === "a") {
      sfx.done();
      k.react("cheer");
      setADone(true);
      k.say(T.bigLeft(have, want), { mood: "happy", then: () => k.say(T.toNext) });
      return;
    }
    const p = pvRef.current;
    const left = p.h.length * 100 + p.t.length * 10 + p.o.length;
    // The plate goes on her head only when it is really empty; often a bundle or a few fish are still on it.
    if (left === 0) {
      k.setHat(<PlateSvg />);
      k.react("squash");
    }
    const end = () =>
      k.say(T.bigShort(want, have, p.nh * 100 + p.nt * 10 + p.no, left), {
        mood: "confused",
        then: () => k.say(T.bigEnd(have, want), { mood: "proud", then: () => k.say(T.pNextBig, { mood: "curious" }) }),
      });
    if (guessRef.current === "short") {
      k.later(900, () => k.react("cheer"));
      k.say(T.pYes, { mood: "happy", then: end });
    } else {
      sfx.lookAgain();
      k.say(T.bigLook(want, have), { mood: "thinking", then: end });
    }
  };

  /** After every move: finish, run out, or tell her which bundle or box to open (the first time, show it). */
  const after = (p: Pv, queue: boolean) => {
    const g = gen.current;
    if (finished(p) || stuck(p)) {
      k.later(700, () => resolve(g, part));
      return;
    }
    const c = needHundred(p) ? "h" : needTen(p) ? "t" : null;
    if (!c) return;
    k.say(!taught.current ? T.showAsk : c === "h" ? T.openHundred : T.openTen, { mood: "thinking", queue });
  };

  /** "Zeig es mir": KI-tty opens the next box or bundle herself, once. */
  const showMe = () => {
    const p = pvRef.current;
    const c = needHundred(p) ? "h" : needTen(p) ? "t" : null;
    if (!c) return;
    const g = gen.current;
    taught.current = true;
    setShown(true);
    setDemo(true);
    k.say(c === "t" ? T.showOpenTen : T.showOpenHundred, { mood: "proud" });
    // `later`, not `then`: the help button speaks and drops a pending `then`, which left the fish locked.
    k.later(SHOW_MS, () => g === gen.current && open(c, true));
  };

  const eat = (c: Col, id: string) => {
    sfx.chomp();
    k.setMood("happy");
    k.later(500, () => k.setMood("curious"));
    const p = pvRef.current;
    const next: Pv = {
      ...p,
      [c]: p[c].filter((x) => x !== id),
      nh: c === "h" ? p.nh - 1 : p.nh,
      nt: c === "t" ? p.nt - 1 : p.nt,
      no: c === "o" ? p.no - 1 : p.no,
    };
    setPv(next);
    const col = c === "h" ? next.nh : c === "t" ? next.nt : next.no;
    if (col === 0 && !finished(next)) sfx.group();
    after(next, false);
  };

  /** Open a box or a bundle; `byKitty` when she shows it: then "Jetzt du" and the next instruction. */
  const open = (c: "h" | "t", byKitty = false) => {
    const p = pvRef.current;
    const n = seq.current++;
    sfx.snip();
    const next: Pv =
      c === "t"
        ? { ...p, t: p.t.slice(0, -1), o: [...p.o, ...ids(`x${n}o`, 10)] }
        : { ...p, h: p.h.slice(0, -1), t: [...p.t, ...ids(`x${n}t`, 10)] };
    setPv(next);
    k.react("hop");
    if (!byKitty) {
      k.say(c === "t" ? T.opened10 : T.opened100, { mood: "happy" });
      after(next, true);
      return;
    }
    const g = gen.current;
    k.say(c === "t" ? T.opened10 : T.opened100, { mood: "happy", queue: true });
    k.later(OPENED_MS, () => {
      if (g !== gen.current) return;
      setDemo(false);
      k.say(T.nowYou, { mood: "curious", queue: true });
      after(pvRef.current, true);
    });
  };

  const toPart = (which: "a" | "b") => {
    k.cut();
    sfx.page();
    gen.current++;
    guessRef.current = null;
    k.setHat(null);
    setPart(which);
    setADone(false);
    setDemo(false);
    if (which === "a") {
      const p = split(have, want, `a${gen.current}`);
      setPv(p);
      setPhase("feed");
      sayStart(p);
    } else {
      setADone(true);
      setPv(split(want, have, `b${gen.current}`));
      setPhase("guess");
      k.say(T.bigB(want, have), { mood: "curious" });
    }
  };

  const feed = phase === "feed" && !demo;
  const opening = feed ? (needHundred(pv) ? "h" : needTen(pv) ? "t" : null) : null;
  const ask = opening !== null && !shown;
  const [help, hint]: [Bi, Bi] =
    phase === "guess"
      ? [T.helpGuess, T.guessHint]
      : ask
        ? [T.helpAsk, T.askHint]
        : phase === "result"
          ? part === "a"
            ? [T.helpNext, T.toNext]
            : [T.helpAfterBig, T.afterHint]
          : opening === "h"
            ? [T.helpOpenHundred, T.hintOpenHundred]
            : opening === "t"
              ? [T.helpOpenTen, T.hintOpenTen]
              : [T.helpBigEat, T.bigDo];
  useHelp(help);
  useWatch(demo);

  const piece = (c: Col, id: string, label: Bi, pic: ReactNode) => (
    <ToKitty key={id} label={label} bob={false} disabled={!feed || ask || !canEat(pv, c)} onArrive={() => eat(c, id)}>
      {pic}
    </ToKitty>
  );
  // Before and while KI-tty shows it, the opener stays on screen but quiet, so she sees what KI-tty presses.
  const quiet = demo || ask;
  const opener = (c: "h" | "t", label: Bi, pic: ReactNode) => (
    <button
      type="button"
      className="fi-open"
      onClick={() => open(c)}
      disabled={quiet}
      aria-label={label[k.lang]}
      data-guide={quiet ? undefined : "tap"}
      data-wiggle={!k.calm && !quiet}
    >
      ✂ {pic}
      <Txt line={label} />
    </button>
  );
  const showOpener = (c: "h" | "t") => (demo || feed) && (c === "h" ? needHundred(pv) : needTen(pv) && !needHundred(pv));

  return (
    <>
      <Scene>
        <div className="fi-eq fi-ex-eq">
          <MathCard>
            {have} − {want} = {aDone ? have - want : <span className="fi-q">?</span>}
          </MathCard>
          {part === "b" && (
            <MathCard>
              {want} − {have} = <span className="fi-q">?</span>
            </MathCard>
          )}
        </div>
        <div className="fi-big">
          <div className="fi-big-plate">
            {pv.h.length > 0 && (
              <div className="fi-big-row">
                {pv.h.map((id) => piece("h", id, T.crate, <CrateSvg size={58} />))}
                {showOpener("h") && opener("h", T.openCrate, <CrateSvg size={30} />)}
              </div>
            )}
            {pv.t.length > 0 && (
              <div className="fi-big-row">
                {pv.t.map((id) => piece("t", id, T.bundle, <BundleSvg size={44} />))}
                {showOpener("t") && opener("t", T.openBundle, <BundleSvg size={30} />)}
              </div>
            )}
            {pv.o.length > 0 && <div className="fi-big-row">{pv.o.map((id) => piece("o", id, T.fish, <FishSvg size={40} />))}</div>}
          </div>
          <div className="fi-need">
            <Txt line={T.bigNeed} />
            <span className="fi-need-row" data-zero={pv.nh === 0}>
              <CrateSvg size={30} /> {pv.nh}
            </span>
            <span className="fi-need-row" data-zero={pv.nt === 0}>
              <BundleSvg size={30} /> {pv.nt}
            </span>
            <span className="fi-need-row" data-zero={pv.no === 0}>
              <FishSvg size={30} ghost /> {pv.no}
            </span>
          </div>
        </div>
        {phase === "guess" && (
          <WhyChooser
            key={`g${gen.current}`}
            prompt={null}
            reasons={[
              { id: "left", text: T.guessLeft },
              { id: "exact", text: T.guessExact },
              { id: "short", text: T.guessShort },
            ]}
            onPick={(id) => {
              k.cut();
              sfx.page();
              guessRef.current = id as Outcome;
              setPhase("feed");
              k.say(T.pFeed, { mood: "curious" });
              if (stuck(pvRef.current)) {
                const g = gen.current;
                k.later(1500, () => resolve(g, "b"));
              }
            }}
          />
        )}
        {!demo && <Hint key={`${part}-${hint.de}`} line={hint} silent />}
      </Scene>
      <Actions>
        <BackButton onClick={part === "b" ? () => toPart("a") : onBack} />
        {ask && (
          <TapHere>
            <BigButton tone="sun" onClick={showMe}>
              <Txt line={T.showMe} /> 👀
            </BigButton>
          </TapHere>
        )}
        {part === "a" && aDone && (
          <TapHere>
            <BigButton quiet onClick={() => toPart("b")}>
              {k.t(KIT.next)} ▶
            </BigButton>
          </TapHere>
        )}
        {bar}
      </Actions>
      <style href="ki-tty-fish-big" precedence="default">
        {BIG_LOOK}
      </style>
    </>
  );
}

const BIG_LOOK = `
.fi-big { align-self: center; display: flex; gap: 16px; align-items: stretch; width: min(100%, 860px); }
.fi-big-plate { flex: 1; display: grid; gap: 6px; align-content: center; min-height: 150px; padding: 12px 18px; background: radial-gradient(ellipse at center, #fff 55%, #eef3f7 100%); border: 4px solid #d6e2ea; border-radius: 60px; }
.fi-big-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 2px 4px; }
.fi-open { display: inline-flex; align-items: center; gap: 6px; min-width: 48px; min-height: 48px; padding: 4px 12px; font: inherit; font-size: 18px; color: #7a4a1e; background: #fff7d1; border: 3px solid #e0a800; border-radius: 16px; box-shadow: 0 4px 0 #e0a800; cursor: pointer; }
.fi-open:disabled { cursor: default; opacity: 0.7; box-shadow: none; }
.fi-open[data-wiggle="true"] { animation: fi-open-wiggle 1.4s ease-in-out infinite; }
@keyframes fi-open-wiggle { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(-3deg) scale(1.04); } }
.fi-need { display: grid; gap: 4px; align-content: center; min-width: 130px; padding: 10px 14px; font-size: 22px; background: #fff; border-radius: 24px; box-shadow: 0 6px 0 #0001; }
.fi-need-row { display: flex; align-items: center; gap: 8px; }
.fi-need-row[data-zero="true"] { opacity: 0.4; }
`;
