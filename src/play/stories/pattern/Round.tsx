import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BLOCK_COLORS,
  BlockSvg,
  Hint,
  MathCard,
  NumberChoices,
  POP,
  Person,
  PickPlace,
  Piece,
  SHOW_BEAT,
  Scene,
  Spot,
  Txt,
  calmMotion,
  celebrate,
  pick as pickLine,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, Counting, Who } from "../../kit/index.ts";
import { CrateSvg, MagnifierSvg } from "./art.tsx";
import { fourOptions, kindOf, tenOptions } from "./draws.ts";
import type { Kind } from "./draws.ts";
import { T } from "./text.ts";

const WHO: readonly Who[] = ["dede", "papa", "mama", "babaanne"];
type Phase = "b3" | "predict" | "b4" | "ten" | "done";

/** A tower: a bottom row of s blocks, then one row of d for every step. New rows get a new colour. */
function Tower({ n, s, d, filled, building, size, count }: { n: number; s: number; d: number; filled: number; building: boolean; size: number; count: Counting }) {
  const { calm } = useKitty();
  const rows = Array.from({ length: n }, (_, j) => (j === 0 ? s : d));
  let index = 0;
  return (
    <div className="pa-tower">
      {rows.map((w, j) => (
        <div key={j} className="pa-tower-row">
          {Array.from({ length: w }, (_, i) => {
            const at = index++;
            if (at >= filled) return <span key={i} className="pa-ghost pa-ghost-block" data-show={building} style={{ width: size, height: size }} />;
            const key = j === 0 ? "base" : j === n - 1 ? `new${n}` : "";
            const badge = key && count.shown(key) > i ? i + 1 : null;
            return (
              <motion.span
                key={i}
                className="pa-block"
                initial={calm ? { opacity: 0 } : { scale: 0 }}
                animate={calm ? { opacity: 1 } : { scale: 1 }}
                transition={calmMotion(calm, POP)}
              >
                <BlockSvg size={size} color={BLOCK_COLORS[j % BLOCK_COLORS.length]} />
                {badge !== null && (j === 0 ? n === 1 : true) && <span className="pa-badge">{badge}</span>}
              </motion.span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/**
 * The options sit in the Scene under the figures; the actions row holds only `back` (the way back) and the
 * practice bar, which `bar(roundDone)` draws so the hand points at «Nochmal» once the round is done.
 */
export function PatternRound({
  s,
  d,
  steep,
  round,
  back,
  bar,
}: {
  s: number;
  d: number;
  steep: boolean;
  round: number;
  back: ReactNode;
  bar: (roundDone: boolean) => ReactNode;
}) {
  const k = useKitty();
  const count = useCounting();
  const who = WHO[round % WHO.length] ?? "dede";
  const size = (n: number) => s + (n - 1) * d;
  const [phase, setPhase] = useState<Phase>("b3");
  const [built, setBuilt] = useState<Readonly<Record<number, number>>>({ 3: s + d, 4: s + 2 * d });
  const [guess, setGuess] = useState<Kind | null>(null);
  // Once per round (the round is keyed by its number), so the place rule under the key holds.
  const [choices] = useState(() => (steep ? tenOptions(s, d) : fourOptions(s, d)));

  useEffect(() => {
    k.setHat(null);
    k.say(steep ? T.pSteepScene[who] : T.pScene[who], { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; each round is keyed by its number

  const judge = () => {
    k.cut();
    setPhase("done");
    if (guess === "ok") {
      celebrate(k, "task");
      k.say(pickLine(T.pRight, d), { mood: "happy" });
    } else {
      k.react("wrongPick");
      k.say(pickLine(guess === "double" ? T.pGentleDouble : T.pGentlePlusOne, d));
      count.run("new4", d, { speak: true });
    }
  };

  const place = (_piece: string, spot: string): boolean | void => {
    const n = phase === "b3" ? 3 : phase === "b4" ? 4 : 0;
    if (!n || spot !== "fig") return;
    const have = built[n] ?? 0;
    if (have >= size(n)) return;
    setBuilt((b) => ({ ...b, [n]: have + 1 }));
    if (have + 1 < size(n)) return true;
    sfx.group();
    k.react("hop");
    k.later(SHOW_BEAT.beat, () => {
      if (n === 4) judge();
      else if (steep) {
        sfx.page();
        setPhase("ten");
        k.say(T.pTen, { mood: "thinking" });
      } else {
        sfx.page();
        setPhase("predict");
        k.say(T.pPredict, { mood: "thinking" });
      }
    });
    return true;
  };

  const pick = (n: number) => {
    k.cut();
    const id = kindOf(n, s, d, steep);
    setGuess(id);
    if (!steep) {
      setPhase("b4");
      k.react("search");
      k.say(T.pCheck, { mood: "curious" });
      return;
    }
    if (id === "ok") {
      setPhase("done");
      celebrate(k, "task");
      k.say(T.pTenRight, { mood: "proud" });
      count.run("jumps", 9, { speak: true, step: 400 });
    } else if (id === "off") {
      k.react("wrongPick");
      k.say(T.pTenOff);
      count.run("jumps", 9, { speak: true });
    } else {
      k.react("wrongPick");
      k.say(T.pTenNoStart);
      count.run("base", s, { speak: true, step: 400, then: () => count.run("jumps", 9, { speak: true, step: 400 }) });
    }
  };

  const block = steep ? 18 : 24;
  const figs = phase === "b3" || phase === "predict" || steep ? 3 : 4;
  const building = phase === "b3" ? 3 : phase === "b4" ? 4 : 0;
  const showChain = steep && guess !== null;
  const todo: Readonly<Record<Phase, readonly [Bi, Bi]>> = {
    b3: [T.pDo3, T.helpRound3],
    predict: [T.hintPick, T.helpGuess],
    b4: [T.pDo4, T.helpRound4],
    ten: [T.hintPick, T.helpTen],
    done: [T.hintRoundDone, T.helpRoundDone],
  };
  const [hint, help] = todo[phase];
  useHelp(help);

  return (
    <>
    <Scene>
      <PickPlace onPlace={place}>
        <div className="pa-stage">
          <div className="pa-source">
            <Person who={who} size={56} />
            <Piece id="block" label={T.block} disabled={!building} wiggle={!!building} className="pa-jar">
              <CrateSvg size={80} />
            </Piece>
          </div>
          <div className="pa-row pa-row-bottom">
            {Array.from({ length: figs }, (_, i) => i + 1).map((n) => {
              const have = n < 3 ? size(n) : (built[n] ?? 0);
              const tower = <Tower n={n} s={s} d={d} filled={have} building={building === n} size={block} count={count} />;
              return (
                <div key={n} className="pa-fig">
                  {building === n ? (
                    <Spot id="fig" label={T.pFig(n, have)} accepts className="pa-tray pa-tray-active">
                      {tower}
                    </Spot>
                  ) : (
                    <div className="pa-tray">{tower}</div>
                  )}
                  <span className="pa-caption">
                    <Txt line={T.fig(n)} />
                  </span>
                  <span className="pa-num" data-done={have === size(n)}>
                    {have === size(n) ? have : "..."}
                  </span>
                </div>
              );
            })}
            {(phase === "predict" || (steep && phase !== "b3")) && (
              <div className="pa-fig">
                <div className="pa-mystery">{steep && phase === "done" ? s + 9 * d : "?"}</div>
                <span className="pa-caption">
                  <Txt line={T.fig(steep ? 10 : 4)} />
                </span>
                <span className="pa-num">{steep && phase === "done" ? s + 9 * d : "?"}</span>
              </div>
            )}
          </div>
        </div>
      </PickPlace>
      {(phase === "predict" || phase === "ten") && (
        <div className="pa-options">
          <NumberChoices options={choices} onPick={pick} />
        </div>
      )}
      {showChain && (
        <div className="pa-jumps">
          <MagnifierSvg size={30} />
          <span className="pa-jump pa-jump-start">{s}</span>
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="pa-jump" data-lit={count.shown("jumps") > i}>
              +{d}
              {count.shown("jumps") > i && <span className="pa-badge">{i + 1}</span>}
            </span>
          ))}
        </div>
      )}
      <Hint line={hint} />
      {phase === "done" && (
        <div className="pa-equations">
          {steep ? (
            <MathCard delay={0.3}>
              {s} + 9 × {d} = {s + 9 * d}
            </MathCard>
          ) : (
            <MathCard delay={0.3}>
              {size(1)}, {size(2)}, {size(3)}, {size(4)}
            </MathCard>
          )}
        </div>
      )}
      <style href="ki-tty-pattern" precedence="default">
        {LOOK}
      </style>
    </Scene>
    <Actions>
      <div className="pa-choices">
        {back}
        {bar(phase === "done")}
      </div>
    </Actions>
    </>
  );
}

export const LOOK = `
.pa-stage { display: flex; align-items: flex-end; gap: 22px; }
.pa-source { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: none; }
.pa-jar { min-width: 88px; min-height: 88px; padding: 4px; border-radius: 20px; }
.pa-row { display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
.pa-fig { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.pa-tray { display: grid; place-items: center; min-width: 48px; min-height: 48px; padding: 8px; background: #fbe7c6; border: 3px solid #c99a5b; border-radius: 12px; }
.pa-tray-active { background: #fff7d1; border-color: var(--violet); box-shadow: 0 0 0 4px #6c7bd955; }
.pa-grid { display: grid; gap: 2px; }
.pa-cell { position: relative; display: grid; place-items: center; border-radius: 6px; }
.pa-ghost { display: block; border: 2px dashed transparent; border-radius: 6px; }
.pa-ghost[data-show="true"] { border-color: #c99a5b; }
.pa-badge { position: absolute; top: -8px; right: -8px; z-index: 1; display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 3px; font-size: 12px; color: #fff; background: var(--violet); border-radius: 10px; }
.pa-num { font-size: 22px; font-weight: 700; color: #9a9a9a; }
.pa-num[data-done="true"] { color: #3b3b6d; }
.pa-caption { font-size: 14px; }
.pa-mystery { display: grid; place-items: center; min-width: 72px; min-height: 72px; padding: 0 10px; font-size: 28px; font-weight: 700; color: var(--violet); background: #f1f2fd; border: 3px dashed var(--violet); border-radius: 12px; }
.pa-jumps { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 10px; flex-wrap: wrap; }
.pa-jump { position: relative; padding: 4px 12px; font-size: 20px; font-weight: 700; color: #3b3b6d; background: #e4e6fb; border-radius: 16px; }
.pa-jump[data-lit="true"] { background: #ffe9a8; }
.pa-jump-start { background: #fff1c9; }
.pa-equations { display: flex; justify-content: center; align-items: center; gap: 16px; flex-wrap: wrap; margin-top: 10px; }
.pa-tool { display: flex; align-items: center; gap: 8px; font-size: 22px; }
.pa-choices { display: flex; justify-content: center; align-items: center; gap: 18px; flex-wrap: wrap; margin-top: 8px; }
.pa-options { display: flex; justify-content: center; margin-top: 10px; }
.pa-tower { display: flex; flex-direction: column-reverse; align-items: flex-start; gap: 2px; }
.pa-tower-row { display: flex; gap: 2px; }
.pa-block { position: relative; display: block; line-height: 0; }
.pa-ghost-block { box-sizing: border-box; }
.pa-stairs { display: flex; align-items: flex-end; gap: 2px; }
.pa-stair-col { display: flex; flex-direction: column-reverse; gap: 2px; }
.pa-pond { display: grid; gap: 4px; padding: 10px 14px; background: #9fd3ea; border: 3px solid #5aa6c8; border-radius: 28px; }
.pa-pond .pa-ghost { box-sizing: border-box; border-radius: 50%; }
.pa-pond .pa-ghost[data-show="true"] { border-color: #ffffff; }
`;
