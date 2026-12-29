// A practice round where she sets KI-tty a riddle: she hides apples in a box, puts some beside it, makes the scale
// level; KI-tty solves it (sometimes wrongly) and she judges, then opens her box and counts.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BalanceScale,
  BigButton,
  Hint,
  JudgeButtons,
  PickPlace,
  Piece,
  Pile,
  SHOW_BEAT,
  Scene,
  Spot,
  Txt,
  celebrate,
  joined,
  kittyRight,
  sfx,
  tiltOf,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, Mood } from "../../kit/index.ts";
import { riddleSay, riddleSlip } from "./draws.ts";
import { BasketIcon, BoxSvg, EqTrail, Fruit, LOOK, eqOf, sideEq } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "hide" | "beside" | "level" | "solve" | "judge" | "open" | "over";
type Verdict = "yes" | "no";

const BOX_MAX = 9;
const BESIDE_MAX = 6;
/** How many apples past level the right pan takes before it refuses. */
const OVER_MAX = 3;
const R = T.riddle;

const apple = (shown = 0, n = 0) => <Pile n={n} item={<span className="bl-cell"><Fruit kind="apple" /></span>} shown={shown} className="bl-pile" />;

/** `onOver`: her box is open and counted, the round is over. */
export function Riddle({ first, after, bar, whenOver, onOver }: { first: boolean; after: Bi; bar: ReactNode; whenOver: ReactNode; onOver?: () => void }) {
  const k = useKitty();
  const count = useCounting();
  // Drawn once per round: whether KI-tty gets it right, and her slip if not.
  const [plan] = useState(() => ({ right: kittyRight(), slip: riddleSlip() }));
  const [phase, setPhase] = useState<Phase>("hide");
  const [h, setH] = useState(0);
  const [a, setA] = useState(0);
  const [r, setR] = useState(0);
  // Apples KI-tty took back into the basket while solving.
  const [goneL, setGoneL] = useState(0);
  const [goneR, setGoneR] = useState(0);
  const [said, setSaid] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [opened, setOpened] = useState(false);
  const leftOnly = !plan.right && plan.slip === "left";
  useWatch(phase === "solve");
  const rootRef = useRef<HTMLDivElement>(null);

  /** The line of the phase she is in, said on entering it and again after a language switch. */
  const phaseLine = (): { line: Bi; mood: Mood } | null => {
    if (phase === "hide") return { line: h >= BOX_MAX ? R.full : R.hide, mood: "sleepy" };
    if (phase === "beside") return { line: a >= BESIDE_MAX ? R.besideFull : R.beside, mood: "sleepy" };
    if (phase === "level") return { line: R.level, mood: "sleepy" };
    if (phase === "judge") return { line: R.judge, mood: "curious" };
    if (phase === "open" && !opened) return { line: R.open, mood: "curious" };
    return null;
  };

  useEffect(() => {
    k.setHat(null);
    k.say(first ? R.first : R.again, { mood: "sleepy", then: () => k.say(R.hide, { mood: "sleepy" }) });
    // Mount only: the round's opening lines, once per round (a new round is a new mount).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening lines

  // A language switch keeps her apples and the phase; the phase line comes again in the new language.
  const lastLang = useRef(k.lang);
  useEffect(() => {
    if (lastLang.current === k.lang) return;
    lastLang.current = k.lang;
    const p = phaseLine();
    if (p) k.say(p.line, { mood: p.mood });
    // Only a language switch decides; phaseLine is this render's, so the phase it reads is current (no stale closure).
  }, [k.lang]); // eslint-disable-line react-hooks/exhaustive-deps -- only a language switch decides: phaseLine is this render's, so it reads the current phase

  // A pressed button that leaves with its phase (or the bar of the last round) drops focus on the page: it goes to her next part.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const at = document.activeElement;
      if (at && at !== document.body && at.isConnected) return;
      const story = rootRef.current?.closest(".pl-story");
      const sel =
        phase === "hide" || phase === "beside" || phase === "level"
          ? ".bl-src"
          : phase === "judge"
            ? ".pl-decision button"
            : phase === "open"
              ? ".pl-actions .pl-big"
              : ".pl-practice .pl-big";
      story?.querySelector<HTMLElement>(sel)?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [phase, opened]);

  const help = phase === "hide" ? R.hideHelp : phase === "beside" ? R.besideHelp : phase === "level" ? R.levelHelp : phase === "judge" ? R.judgeHelp : null;
  useHelp(help);

  const show = (hh: number, aa: number) => {
    const n = riddleSay(hh, aa, plan.right, plan.slip);
    const finish = () => {
      setSaid(n);
      // KI-tty's show (locked under the badge): the kit always ends a `then` (B5).
      k.say(joined(R.iSay, n), {
        mood: "proud",
        then: () => {
          setPhase("judge");
          k.say(R.judge, { mood: "curious" });
        },
      });
    };
    // One apple beside the box at a time, and (when she solves it right) the same from the right pan.
    const take = (i: number) => {
      if (i >= aa) {
        k.later(SHOW_BEAT.beat, finish);
        return;
      }
      k.later(SHOW_BEAT.beat, () => {
        setGoneL(i + 1);
        sfx.place();
        if (leftOnly) {
          if (i + 1 === aa) sfx.boing();
          take(i + 1);
          return;
        }
        k.later(SHOW_BEAT.short, () => {
          setGoneR(i + 1);
          sfx.place();
          take(i + 1);
        });
      });
    };
    k.say(leftOnly ? R.solveLeft : R.solve, { mood: "thinking", then: () => take(0) });
  };

  const built = () => {
    k.cut();
    celebrate(k, "step");
    k.react("hop");
    setPhase("solve");
    k.say(R.built, { mood: "happy", then: () => show(h, a) });
  };

  const putRight = (n: number) => {
    setR(n);
    if (n === h + a) {
      built();
      return;
    }
    if (n > h + a && r <= h + a) {
      k.cut();
      sfx.boing();
      k.say(R.tooMany, { mood: "sleepy" });
    }
  };

  const place = (piece: string, spot: string): boolean => {
    k.cut();
    if (piece !== "src") return false;
    if (phase === "hide" && spot === "box") {
      if (h >= BOX_MAX) return false;
      setH(h + 1);
      if (h + 1 === BOX_MAX) {
        k.say(R.full, { mood: "sleepy" });
      }
      return true;
    }
    if (phase === "beside" && spot === "right") {
      k.say(R.leftFirst, { mood: "sleepy" });
      return false;
    }
    if (phase === "beside" && spot === "left") {
      if (a >= BESIDE_MAX) return false;
      setA(a + 1);
      if (a + 1 === BESIDE_MAX) {
        k.say(R.besideFull, { mood: "sleepy" });
      }
      return true;
    }
    if (phase === "level" && spot === "right") {
      if (r >= h + a + OVER_MAX) return false;
      putRight(r + 1);
      return true;
    }
    return false;
  };

  // A tap on what lies in the box, beside it or on the right pan gives one apple back.
  const giveBack = (where: "box" | "left" | "right") => {
    k.cut();
    if (where === "box" && phase === "hide" && h > 0) setH(h - 1);
    else if (where === "left" && phase === "beside" && a > 0) setA(a - 1);
    else if (where === "right" && phase === "level" && r > 0) {
      setR(r - 1);
      if (r - 1 === h + a) {
        sfx.tap();
        built();
        return;
      }
    } else return;
    sfx.tap();
  };

  const close = () => {
    k.cut();
    sfx.place();
    setPhase("beside");
    k.say(R.beside, { mood: "sleepy" });
  };
  const ready = () => {
    k.cut();
    setPhase("level");
    k.say(R.level, { mood: "sleepy" });
  };
  const judge = (id: Verdict) => {
    k.cut();
    setVerdict(id);
    setPhase("open");
    k.say(R.open, { mood: "curious" });
  };
  const openBox = () => {
    k.cut();
    sfx.place();
    setOpened(true);
    const matched = (verdict === "yes") === plan.right;
    count.run("box", h, {
      speak: true,
      then: () => {
        setPhase("over");
        onOver?.();
        // KI-tty was right: her cheer (and, with her right verdict, the one chord). She caught KI-tty's own
        // mistake: KI-tty tumbles (B18) and her right verdict gets its chord.
        if (plan.right) k.react("cheer");
        else if (matched) {
          k.react("tumble");
          celebrate(k, "step");
        }
        const line = plan.right ? R.right : plan.slip === "left" ? R.oopsLeft : R.oopsCount;
        const end = () => k.say(after, { mood: "curious" });
        k.say(line, {
          mood: plan.right ? "happy" : "confused",
          then: matched ? () => k.say(R.praise, { mood: "happy", then: end }) : end,
        });
      },
    });
  };

  const building = phase === "hide" || phase === "beside" || phase === "level";
  const left = h + a - goneL;
  const right = r - goneR;
  const tilt = tiltOf(left, right);
  const full = (phase === "hide" && h >= BOX_MAX) || (phase === "beside" && a >= BESIDE_MAX) || (phase === "level" && r >= h + a + OVER_MAX);
  const handFrom = (phase === "hide" && h === 0) || (phase === "beside" && a === 0) || phase === "level";

  const eqs: string[] = [];
  if (!building) {
    eqs.push(eqOf(1, a, 0, h + a));
    if (said !== null) {
      if (leftOnly) eqs.push(eqOf(1, 0, 0, h + a, -1));
      else eqs.push(`${sideEq(1, a)} − ${a} = ${h + a} − ${a}`, eqOf(1, 0, 0, h));
    }
  }

  const chip = <span className="bl-chip" aria-hidden="true">{h}</span>;
  const leftPan =
    phase === "hide" ? (
      <Spot id="box" label={R.L.openBox(h)} guide={h === 0} onClick={() => giveBack("box")} className="bl-openbox">
        {apple(0, h)}
        {chip}
      </Spot>
    ) : opened ? (
      <div className="bl-openbox" role="img" aria-label={k.t(R.L.openBox(h))}>
        {apple(count.shown("box"), h)}
      </div>
    ) : phase === "beside" ? (
      <Spot id="left" label={R.L.leftPan(a)} guide={a === 0} onClick={() => giveBack("left")} className="bl-panspot">
        <span className="bl-cell" role="img" aria-label={k.t(R.L.closedBox)}>
          <BoxSvg value={null} />
        </span>
        {apple(0, a)}
      </Spot>
    ) : (
      <>
        <span className="bl-cell" role="img" aria-label={k.t(R.L.closedBox)}>
          <BoxSvg value={null} />
        </span>
        {apple(0, a - goneL)}
      </>
    );
  const rightPan =
    phase === "beside" || phase === "level" ? (
      <Spot id="right" label={R.L.rightPan(r)} unmarked={phase === "beside"} guide={phase === "level"} onClick={() => giveBack("right")} className="bl-panspot">
        {apple(0, r)}
      </Spot>
    ) : (
      apple(0, right)
    );

  const trailEq = eqs[0];
  const kitty = phase === "hide" ? null : phase === "beside" ? null : said;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div ref={rootRef} className="bl-riddle balance-round-riddle" data-phase={phase} data-box={h} data-beside={a} data-right={r} data-fruit={r} data-kitty={plan.right ? "right" : plan.slip} data-said={said ?? undefined}>
            <BalanceScale className="bl-scale" left={leftPan} right={rightPan} tilt={tilt} label={T.scaleLabel(eqOf(1, a - goneL, 0, right, tilt))} />
            <div className="bl-rrow">
              <Piece id="src" label={R.L.basket} disabled={!building || full} guide={building && handFrom} wiggle={building && handFrom} className="bl-src">
                <span className="bl-src-apple">
                  <Fruit kind="apple" />
                </span>
                <BasketIcon size={64} />
              </Piece>
              <div className="bl-rtrail" role="group" aria-label={trailEq ? k.t(R.L.myRiddle(trailEq)) : undefined}>
                {eqs.length > 0 && <EqTrail eqs={eqs} />}
              </div>
              <div className="bl-kcard" role="img" aria-label={kitty !== null ? k.t(R.L.kittyNumber(kitty)) : undefined} data-said={kitty !== null || undefined}>
                {kitty !== null && <span className="bl-knum">{kitty}</span>}
              </div>
            </div>
            {phase === "hide" && <Hint line={R.hideHint} silent />}
            {phase === "beside" && <Hint line={R.besideHint} silent />}
            {phase === "level" && <Hint line={R.levelHint} silent />}
            {phase === "judge" && <Hint line={R.judgeHint} silent />}
            {phase === "over" && <Hint line={T.hintNext} silent />}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {phase === "hide" && (
          <span className="bl-act">
            <BigButton tone="plain" onClick={close} notYet={h === 0} guide={h > 0}>
              <Txt line={R.close} />
            </BigButton>
          </span>
        )}
        {phase === "beside" && (
          <span className="bl-act">
            <BigButton tone="plain" onClick={ready} notYet={a === 0} guide={a > 0}>
              <Txt line={R.ready} />
            </BigButton>
          </span>
        )}
        {phase === "judge" && (
          <JudgeButtons
            size="compact"
            choices={[
              { id: "yes", line: R.yes },
              { id: "no", line: R.no },
            ]}
            onPick={judge}
          />
        )}
        {phase === "open" && !opened && (
          <span className="bl-act">
            <BigButton tone="plain" onClick={openBox} guide>
              <BoxSvg open size={36} /> <Txt line={R.openBtn} />
            </BigButton>
          </span>
        )}
        {(building || phase === "solve" || phase === "over") && bar}
        {phase === "over" && <span className="bl-over-more">{whenOver}</span>}
      </Actions>
      <style href="ki-tty-balance" precedence="default">
        {LOOK}
      </style>
      <style href="ki-tty-balance-riddle" precedence="default">
        {RIDDLE_LOOK}
      </style>
    </>
  );
}

// Scene at full load (9 and 6 against 15): scale about 250, row 88, hint up to 84, gaps 20: inside the 552 px above
// the normal 110 px Actions, which leave room for a button's hover and the your-turn pop (a 72 px row has none).
const RIDDLE_LOOK = `
.bl-riddle { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.bl-rrow { display: flex; align-items: center; justify-content: center; gap: 24px; min-height: 88px; }
.pl-piece.bl-src { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; box-sizing: border-box; width: 110px; height: 88px; padding: 4px; background: #f3ede3; border: 0; border-radius: 20px; }
.bl-src-apple { position: absolute; top: 2px; left: 50%; margin-left: -17px; }
.bl-rtrail { display: flex; justify-content: center; width: 300px; }
.bl-rtrail .bl-eq { padding: 2px 10px; font-size: 20px; }
.bl-rtrail .bl-down { font-size: 14px; line-height: 14px; }
.bl-kcard { display: grid; place-items: center; box-sizing: border-box; width: 120px; height: 88px; background: #fffaf0; border: 3px dashed #e8d9bf; border-radius: 16px; }
.bl-kcard[data-said] { border-style: solid; border-color: var(--violet); }
.bl-knum { font-size: 44px; font-weight: 800; color: #2f2a24; }
.bl-openbox, .pl-spot.bl-openbox { position: relative; box-sizing: border-box; display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-end; width: 256px; min-height: 108px; padding: 0 0 2px; background: #E7C99A; border: 3px solid #8A5A2B; border-radius: 6px 6px 16px 16px; }
.bl-openbox .bl-pile, .bl-panspot .bl-pile { justify-content: center; }
.bl-chip { position: absolute; top: -14px; right: -10px; display: grid; place-items: center; min-width: 32px; height: 28px; padding: 0 6px; font-size: 18px; font-weight: 800; color: #fff; background: #8A5A2B; border-radius: 14px; }
.pl-spot.bl-panspot { box-sizing: border-box; display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; align-content: flex-end; gap: 2px; width: 256px; min-height: 52px; border-radius: 14px; }
/* Her phase button beside the bar (back, Nochmal, Steiler: 421 px) in one row: the compact verdict size, one line. */
.pl-actions .bl-act { display: inline-flex; white-space: nowrap; }
/* Over: "Noch ein Beispiel" is a second row at the story's bottom edge, where its hover spring (scale and tilt) overhung
   the story by 2 px and made it scroll. The margin gives the spring room; the scene has slack above. */
.pl-actions .bl-over-more { display: inline-flex; margin-bottom: 12px; }
.pl-actions .bl-act .pl-big { min-height: 64px; padding: 8px 20px; font-size: 22px; gap: 8px; }
`;
