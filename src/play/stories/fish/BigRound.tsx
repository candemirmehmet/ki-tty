// NEW: steep practice with big numbers (owner's example 123 - 14 against 14 - 123). The fish come in
// boxes of 100, bundles of 10 and single fish; when a column runs short she opens the next bigger one.
// The first time an opening is needed, KI-tty opens one herself ("Schau zu"), then says "Jetzt du".
import { useEffect, useRef, useState } from "react";
import type { MutableRefObject, ReactNode } from "react";
import { Actions, BigButton, FishSvg, Hint, KIT, MathCard, PlateSvg, Scene, ToKitty, Txt, WhyChooser, sfx, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { BundleSvg, CrateSvg } from "./art.tsx";
import { canEat, eat as eatPiece, open as openPiece, opening, over, split } from "./draws.ts";
import type { Col, Part, Pv } from "./draws.ts";
import { BackButton, TapHere } from "./Examples.tsx";
import { T } from "./text.ts";

/** KI-tty's show: from "Schau zu" to the opening, and from the opening to "Jetzt du" (guessed line lengths). */
const SHOW_MS = 4000;
const OPENED_MS = 2500;
type Outcome = "left" | "exact" | "short";
/** `have` > `want`. Part a: eat `want` of `have`. Part b: the other order, guessed first; she feeds every piece and the plate runs empty. */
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
  const [part, setPart] = useState<Part>("a");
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
    const ask = !taught.current && opening(p, "a") !== null;
    k.say(T.bigA, { mood: "thinking", then: () => k.say(ask ? T.showAsk : T.bigDo) });
  };
  useEffect(() => {
    k.setHat(null);
    sayStart(pvRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setPv = (p: Pv) => {
    pvRef.current = p;
    setPvState(p);
  };

  const resolve = (g: number, which: Part) => {
    if (g !== gen.current) return;
    setPhase("result");
    if (which === "a") {
      sfx.done();
      k.react("cheer");
      setADone(true);
      k.say(T.bigLeft, { mood: "happy", then: () => k.say(T.toNext) });
      return;
    }
    // Part b always ends on the empty plate. Her guess reaction comes first, KI-tty's plate show on its own beat
    // after it, so she can tell the two apart (script fish.md, decision 2).
    const end = () => {
      k.setHat(<PlateSvg />);
      k.react("squash");
      k.say(T.bigShortEmpty, {
        mood: "confused",
        then: () => k.say(T.bigEnd, { mood: "proud", then: () => k.say(T.pNextBig, { mood: "curious" }) }),
      });
    };
    if (guessRef.current === "short") {
      k.react("cheer");
      k.say(T.pYes, { mood: "happy", then: end });
    } else {
      sfx.lookAgain();
      k.react("wrongPick");
      k.say(T.bigLook, { then: end });
    }
  };

  /** After every move: finish, or tell her which bundle or box to open (the first time, show it). */
  const after = (p: Pv, queue: boolean) => {
    const g = gen.current;
    if (over(p, part)) {
      k.later(700, () => resolve(g, part));
      return;
    }
    const c = opening(p, part);
    if (!c) return;
    k.say(!taught.current ? T.showAsk : c === "h" ? T.openHundred : T.openTen, { mood: "thinking", queue });
  };

  /** "Zeig es mir": KI-tty opens the next box or bundle herself, once. */
  const showMe = () => {
    const c = opening(pvRef.current, part);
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
    const next = eatPiece(pvRef.current, c, id, part);
    setPv(next);
    // Only part a counts by column, so only there does a column reaching 0 mean a group is done.
    const col = c === "h" ? next.nh : c === "t" ? next.nt : next.no;
    if (part === "a" && col === 0 && !over(next, "a")) sfx.group();
    after(next, false);
  };

  /** Open a box or a bundle; `byKitty` when she shows it: then "Jetzt du" and the next instruction. */
  const open = (c: "h" | "t", byKitty = false) => {
    sfx.snip();
    const next = openPiece(pvRef.current, c, seq.current++);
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

  const toPart = (which: Part) => {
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
      k.say(T.bigB, { mood: "curious" });
    }
  };

  const feed = phase === "feed" && !demo;
  const toOpen = feed ? opening(pv, part) : null;
  const ask = toOpen !== null && !shown;
  const [help, hint]: [Bi, Bi] =
    phase === "guess"
      ? [T.helpGuess, T.guessHint]
      : ask
        ? [T.helpAsk, T.askHint]
        : phase === "result"
          ? part === "a"
            ? [T.helpNext, T.toNext]
            : [T.helpAfterBig, T.afterHint]
          : toOpen === "h"
            ? [T.helpOpenHundred, T.hintOpenHundred]
            : toOpen === "t"
              ? [T.helpOpenTen, T.hintOpenTen]
              : [T.helpBigEat, T.bigDo];
  useHelp(help);
  useWatch(demo);

  const piece = (c: Col, id: string, label: Bi, pic: ReactNode) => (
    <ToKitty key={id} label={label} bob={false} disabled={!feed || ask || !canEat(pv, c, part)} onArrive={() => eat(c, id)}>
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
  const showOpener = (c: "h" | "t") => (demo || feed) && opening(pv, part) === c;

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
            right="short"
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
            }}
          />
        )}
        {!demo && <Hint key={`${part}-${hint.de}`} line={hint} silent />}
      </Scene>
      <Actions compact>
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
        {/* One row: while «Zeig es mir» or «Weiter» waits, Nochmal and Steiler step aside. */}
        {!(ask || (part === "a" && aDone)) && bar}
      </Actions>
      <style href="ki-tty-fish-big" precedence="default">
        {BIG_LOOK}
      </style>
    </>
  );
}

const BIG_LOOK = `
.fi-big { align-self: center; display: flex; flex-wrap: nowrap; gap: 16px; align-items: stretch; width: min(100%, 660px); }
.fi-big-plate { flex: 1; min-width: 0; display: grid; gap: 6px; align-content: center; min-height: 150px; padding: 12px 18px; background: radial-gradient(ellipse at center, #fff 55%, #eef3f7 100%); border: 4px solid #d6e2ea; border-radius: 60px; }
.fi-big-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 2px 4px; }
.fi-open { display: inline-flex; align-items: center; gap: 6px; min-width: 48px; min-height: 48px; padding: 4px 12px; font: inherit; font-size: 18px; color: #7a4a1e; background: #fff7d1; border: 3px solid #e0a800; border-radius: 16px; box-shadow: 0 4px 0 #e0a800; cursor: pointer; }
.fi-open:disabled { cursor: default; opacity: 0.7; box-shadow: none; }
.fi-open[data-wiggle="true"] { animation: fi-open-wiggle 1.4s ease-in-out infinite; }
@keyframes fi-open-wiggle { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(-3deg) scale(1.04); } }
.fi-need { display: grid; gap: 4px; align-content: center; min-width: 130px; padding: 10px 14px; font-size: 22px; background: #fff; border-radius: 24px; box-shadow: 0 6px 0 #0001; }
.fi-need-row { display: flex; align-items: center; gap: 8px; }
.fi-need-row[data-zero="true"] { opacity: 0.4; }
`;
