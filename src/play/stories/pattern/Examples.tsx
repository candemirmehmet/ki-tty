// Two shorter worked examples of the same idea (spot the pattern, continue it, say its rule):
// Papa's block staircases (1, 3, 6, 10) and the lily pads in Dede's pond (1, 2, 4, 8).
// She builds figure 3 and figure 4 by hand, guesses figure 4 first; no WHY round.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import {
  Actions,
  BLOCK_COLORS,
  BlockSvg,
  Hint,
  MathCard,
  NextButton,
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
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, Counting, Who } from "../../kit/index.ts";
import { CrateSvg, LilyPadSvg, MagnifierSvg, StairsSvg } from "./art.tsx";
import { slipOptions } from "./draws.ts";
import { LOOK } from "./Round.tsx";
import { T } from "./text.ts";

export type ExampleId = "stairs" | "pond";
type Phase = "b3" | "predict" | "b4" | "checked" | "rule";

const STEP = 24;
const PAD = 30;

interface FigProps {
  readonly n: number;
  readonly filled: number;
  readonly building: boolean;
  readonly count: Counting;
}

/** Staircase n: columns of height 1..n, built column by column, so the old staircase is the start. */
function Stairs({ n, filled, building, count }: FigProps) {
  const { calm } = useKitty();
  let index = 0;
  return (
    <div className="pa-stairs">
      {Array.from({ length: n }, (_, c) => (
        <div key={c} className="pa-stair-col">
          {Array.from({ length: c + 1 }, (_, i) => {
            const at = index++;
            if (at >= filled) return <span key={i} className="pa-ghost pa-ghost-block" data-show={building} style={{ width: STEP, height: STEP }} />;
            const badge = c === n - 1 && n > 1 && count.shown(`new${n}`) > i ? i + 1 : null;
            return (
              <motion.span key={i} className="pa-block" initial={calm ? { opacity: 0 } : { scale: 0 }} animate={calm ? { opacity: 1 } : { scale: 1 }} transition={calmMotion(calm, POP)}>
                <BlockSvg size={STEP} color={BLOCK_COLORS[c % BLOCK_COLORS.length]} />
                {badge !== null && <span className="pa-badge">{badge}</span>}
              </motion.span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** The pond on day n: 2^(n-1) lily pads; the second half are the new ones of that day. */
function Pond({ n, filled, building, count }: FigProps) {
  const { calm } = useKitty();
  const total = 2 ** (n - 1);
  const half = total / 2;
  const cols = total >= 8 ? 4 : total >= 2 ? 2 : 1;
  return (
    <div className="pa-pond" style={{ gridTemplateColumns: `repeat(${cols}, ${PAD}px)` }}>
      {Array.from({ length: total }, (_, i) => {
        if (i >= filled) return <span key={i} className="pa-ghost" data-show={building} style={{ width: PAD, height: PAD }} />;
        const fresh = n > 1 && i >= half;
        const badge = fresh && count.shown(`new${n}`) > i - half ? i - half + 1 : null;
        return (
          <motion.span key={i} className="pa-block" initial={calm ? { opacity: 0 } : { scale: 0 }} animate={calm ? { opacity: 1 } : { scale: 1 }} transition={calmMotion(calm, POP)}>
            <LilyPadSvg size={PAD} fresh={fresh} />
            {badge !== null && <span className="pa-badge">{badge}</span>}
          </motion.span>
        );
      })}
    </div>
  );
}

interface ExampleSpec {
  readonly who: Who;
  readonly seq: readonly [number, number, number, number];
  readonly wrong: readonly { readonly n: number; readonly line: Bi }[];
  readonly intro: Bi;
  readonly predict: Bi;
  readonly right: Bi;
  readonly rule: Bi;
  readonly hint: Bi;
  readonly help: Bi;
  readonly piece: Bi;
  readonly source: ReactNode;
  readonly spot: (n: number, have: number) => Bi;
  readonly caption: (n: number) => Bi;
  readonly Figure: ComponentType<FigProps>;
}

const SPECS: Readonly<Record<ExampleId, ExampleSpec>> = {
  stairs: {
    who: "papa",
    seq: [1, 3, 6, 10],
    wrong: [
      { n: 9, line: T.stairs9 },
      { n: 12, line: T.stairs12 },
    ],
    intro: T.stairsIntro,
    predict: T.stairsPredict,
    right: T.stairsRight,
    rule: T.stairsRule,
    hint: T.stairsHint,
    help: T.helpStairs,
    piece: T.block,
    source: <CrateSvg size={76} />,
    spot: T.stairsSpot,
    caption: T.stairsCaption,
    Figure: Stairs,
  },
  pond: {
    who: "dede",
    seq: [1, 2, 4, 8],
    wrong: [
      { n: 6, line: T.pond6 },
      { n: 7, line: T.pond7 },
    ],
    intro: T.pondIntro,
    predict: T.pondPredict,
    right: T.pondRight,
    rule: T.pondRule,
    hint: T.pondHint,
    help: T.helpPond,
    piece: T.pondPiece,
    source: <LilyPadSvg size={64} fresh flower />,
    spot: T.pondSpot,
    caption: T.pondCaption,
    Figure: Pond,
  },
};

export function ExampleIcon({ id, size = 28 }: { id: ExampleId; size?: number }) {
  return id === "stairs" ? <StairsSvg size={size} /> : <LilyPadSvg size={size} fresh flower />;
}

/** `back` is always shown (the way she came); `menu` (next example, practice) once the rule is said. */
export function PatternExample({ id, back, menu }: { id: ExampleId; back: ReactNode; menu: ReactNode }) {
  const spec = SPECS[id];
  const k = useKitty();
  const count = useCounting();
  const [a, b, c, d] = spec.seq;
  const size = (n: number) => spec.seq[n - 1] ?? 0;
  const [phase, setPhase] = useState<Phase>("b3");
  const [filled, setFilled] = useState<Readonly<Record<number, number>>>({ 1: a, 2: b, 3: b, 4: c });
  const [guess, setGuess] = useState<number | null>(null);
  // Stairs: 10 with 9 or 12, left or right. Pond: both slips lie below 8, so [6, 7, 8] stays fixed (section 11).
  const [choices] = useState(() => slipOptions(d, spec.wrong.map((w) => w.n), `pattern:${id}`));

  useEffect(() => {
    k.say(spec.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; the example is keyed by its id and visit

  const building = phase === "b3" ? 3 : phase === "b4" ? 4 : 0;
  const todo: Readonly<Record<Phase, readonly [Bi, Bi]>> = {
    b3: [spec.hint, spec.help],
    predict: [T.hintPick, T.helpGuess],
    b4: [spec.hint, spec.help],
    checked: [T.hintNext, T.helpNext],
    rule: [T.hintChoose, T.helpMenu],
  };
  const [hint, help] = todo[phase];
  useHelp(help);

  const judge = () => {
    k.cut();
    setPhase("checked");
    if (guess === d) {
      celebrate(k, "task");
      k.say(spec.right, { mood: "proud" });
      return;
    }
    const w = spec.wrong.find((x) => x.n === guess);
    k.react("wrongPick");
    if (w) k.say(w.line);
    count.run("new4", d - c, { speak: true });
  };

  const place = (_piece: string, spot: string): boolean | void => {
    const n = building;
    if (!n || spot !== `ex${n}`) return;
    const have = filled[n] ?? 0;
    if (have >= size(n)) return;
    setFilled((f) => ({ ...f, [n]: have + 1 }));
    if (have + 1 < size(n)) return true;
    sfx.group();
    k.react("hop");
    k.later(SHOW_BEAT.beat, () => {
      if (n === 4) judge();
      else {
        sfx.page();
        setPhase("predict");
        k.say(spec.predict, { mood: "thinking" });
      }
    });
    return true;
  };

  const pick = (n: number) => {
    k.cut();
    setGuess(n);
    setPhase("b4");
    k.react("search");
    k.say(T.predicted, { mood: "curious" });
  };

  const toRule = () => {
    k.cut();
    sfx.page();
    setPhase("rule");
    k.say(spec.rule, { mood: "happy", then: () => k.say(T.sameIdea, { mood: "proud" }) });
  };

  const figs = phase === "b3" || phase === "predict" ? 3 : 4;
  const Figure = spec.Figure;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="pa-stage">
            <div className="pa-source">
              <Person who={spec.who} size={60} />
              <Piece id="ex" label={spec.piece} disabled={!building} wiggle={!!building} className="pa-jar">
                {spec.source}
              </Piece>
            </div>
            <div className="pa-row">
              {Array.from({ length: figs }, (_, i) => i + 1).map((n) => {
                const have = filled[n] ?? 0;
                const fig = <Figure n={n} filled={have} building={building === n} count={count} />;
                return (
                  <div key={n} className="pa-fig">
                    {building === n ? (
                      <Spot id={`ex${n}`} label={spec.spot(n, have)} accepts className="pa-tray pa-tray-active">
                        {fig}
                      </Spot>
                    ) : (
                      <div className="pa-tray">{fig}</div>
                    )}
                    <span className="pa-caption">
                      <Txt line={spec.caption(n)} />
                    </span>
                    <span className="pa-num" data-done={have === size(n)}>
                      {have === size(n) ? have : "..."}
                    </span>
                  </div>
                );
              })}
              {phase === "predict" && (
                <div className="pa-fig">
                  <div className="pa-mystery">?</div>
                  <span className="pa-caption">
                    <Txt line={spec.caption(4)} />
                  </span>
                  <span className="pa-num">?</span>
                </div>
              )}
            </div>
          </div>
        </PickPlace>
        {phase === "predict" && (
          <div className="pa-options">
            <NumberChoices options={choices} onPick={pick} />
          </div>
        )}
        {phase === "rule" && (
          <>
            <div className="pa-jumps">
              <MagnifierSvg size={34} />
              {[b - a, c - b, d - c].map((j, i) => (
                <motion.span
                  key={i}
                  className="pa-jump"
                  initial={k.calm ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={calmMotion(k.calm, { delay: i * 0.25 })}
                >
                  +{j}
                </motion.span>
              ))}
            </div>
            <div className="pa-equations">
              <MathCard delay={0.3}>
                {a}, {b}, {c}, {d}
              </MathCard>
              <span className="pa-tool">
                <MagnifierSvg size={40} /> <Txt line={T.repeats} />
              </span>
            </div>
          </>
        )}
      </Scene>
      <Actions>
        <div className="pa-choices">
          <Hint line={hint} />
          {back}
          {/* The back button is a second big button, so the show-me hand is told (NextButton guides). */}
          {phase === "checked" && <NextButton onClick={toRule} />}
          {phase === "rule" && menu}
        </div>
      </Actions>
      <style href="ki-tty-pattern" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
