// The teaching steps of liquids (1 to 8). Each mounts fresh on every visit; its opening lines are said in the
// story's onEnter, so a step entered by a dot or a resume says them once. Amounts are small glasses (dl).
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  EstimateCard,
  Hint,
  JudgeButtons,
  LevelGauge,
  MathCard,
  MoreExamples,
  NextButton,
  NumberChoices,
  Person,
  PickPlace,
  Piece,
  PractiseButton,
  Scene,
  StartButton,
  ThingPic,
  TitleCard,
  WhyChooser,
  celebrate,
  numberLine,
  sfx,
  smallGlass,
  useFocusRecovery,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, Lang } from "../../kit/index.ts";
import { CupPic, LiquidsIcon } from "./art.tsx";
import { BOTTLE, CUPS, EX1_TARGET, EX2_GUESSES, JUG, TALL_PAIR, ex2Amount, levelOf, pour, takeBack } from "./draws.ts";
import type { CupId, Pours } from "./draws.ts";
import { CUP_NAME, T } from "./text.ts";

export type Guess = "yes" | "fewer" | "more";

export interface Nav {
  next(): void;
  goExamples(): void;
  goPractice(): void;
}

/** The story's Actions row. Its one focus recovery: a button she pressed that leaves the row hands focus on (B14). */
export function Act({ children, compact, at }: { children?: ReactNode; compact?: boolean; at: unknown }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusRecovery(ref, "button", at);
  return (
    <Actions compact={compact}>
      <div ref={ref} className="lq-act">
        {children}
      </div>
    </Actions>
  );
}

export function HintRow({ line, silent }: { line: Bi | null; silent?: boolean }) {
  return <div className="lq-hint-row">{line && <Hint line={line} silent={silent} />}</div>;
}

/** A row of pieces that hands focus to the next piece when the one she used leaves (pours). */
export function Tray({ children, at }: { children: ReactNode; at: unknown }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusRecovery(ref, ".pl-piece", at);
  return (
    <div ref={ref} className="lq-tray">
      {children}
    </div>
  );
}

/** Screen text of an amount in small glasses: "3 dl" in German, "3 çay bardağı" in Turkish (D4: no dl). */
export function glassText(lang: Lang, n: number): string {
  return lang === "tr" ? `${n} çay bardağı` : `${n} dl`;
}

/** The measuring jug (numbered lines) or the big jug (lines only). With `spot` it takes pours. */
export function Jug({
  level,
  big = false,
  label,
  arrow = null,
  spot,
  height = 240,
}: {
  level: number;
  big?: boolean;
  label?: Bi;
  arrow?: number | null;
  spot?: { id: string; accepts?: boolean; onClick?: () => void; guide?: boolean };
  height?: number;
}) {
  return (
    <LevelGauge
      view={JUG}
      level={level}
      label={label ?? (big ? T.L.jug : T.L.measure)}
      name={T.glasses}
      labelAt={big ? () => false : undefined}
      arrow={arrow}
      spot={spot}
      width={big ? 170 : 140}
      height={height}
      className={big ? "lq-big" : "lq-measure"}
    />
  );
}

/** A small glass in the tray: the glass of the language (a çay bardağı in Turkish). */
function GlassPiece({ id, guide, disabled }: { id: string; guide?: boolean; disabled?: boolean }) {
  const k = useKitty();
  return (
    <Piece id={id} label={T.L.glass} guide={guide} disabled={disabled}>
      <ThingPic thing={smallGlass(k.lang)} size={56} />
    </Piece>
  );
}

// ---- Step 1 intro --------------------------------------------------------------------------------------------------

export function IntroStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const said = useRef(false);
  useHelp(T.intro.help);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    k.say(T.intro.intro, { mood: "curious" });
    k.say(T.intro.wonder, { queue: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the intro's lines, once per mount
  return (
    <>
      <Scene>
        <TitleCard title={T.title}>
          <LiquidsIcon size={150} />
          <Person who="mama" size={100} />
        </TitleCard>
      </Scene>
      <Act at="intro">
        <StartButton onClick={nav.next} />
      </Act>
    </>
  );
}

// ---- Step 2 tall: the tall glass (2 dl) and the wide bowl (3 dl), poured into two measuring jugs -----------------

type TallVerdict = "tall" | "wide" | "same";
type JugId = "mA" | "mB";

/**
 * Two containers poured into two measuring jugs: `at` says which jug took which container. A drop on a jug that is
 * already full is refused with `other`.
 */
export function useTwoPours(cups: readonly [CupId, CupId], onBoth: () => void) {
  const k = useKitty();
  const [at, setAt] = useState<Partial<Record<CupId, JugId>>>({});
  const place = (piece: string, spot: string): boolean | void => {
    const cup = cups.find((c) => `c-${c}` === piece);
    if (!cup || (spot !== "mA" && spot !== "mB") || at[cup]) return;
    k.cut();
    if (Object.values(at).includes(spot)) {
      k.say(T.tall.other, { mood: "thinking" });
      return false;
    }
    const next = { ...at, [cup]: spot };
    setAt(next);
    if (cups.every((c) => next[c])) onBoth();
    return true;
  };
  const levelIn = (jug: JugId, dl: (c: CupId) => number) => cups.filter((c) => at[c] === jug).reduce((s, c) => s + dl(c), 0);
  return { at, place, levelIn, both: cups.every((c) => at[c]) };
}

export function TallStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [verdict, setVerdict] = useState<TallVerdict | null>(null);
  const cups = [TALL_PAIR.tall, TALL_PAIR.low] as const;
  const two = useTwoPours(cups, () => {
    // She said the bowl against KI-tty's "the tall glass": she caught KI-tty's mistake, the tumble (B18).
    if (verdict === "wide") k.react("tumble", { item: <CupPic cup="tallGlass" scale={0.4} /> });
    else celebrate(k, "step");
    k.say(T.tall.result, { mood: "confused" });
    if (verdict === "wide") k.say(T.praise, { queue: true });
    if (verdict === "tall") k.say(T.tall.both, { queue: true });
    k.say(T.tall.learn, { queue: true });
  });
  const done = two.both;
  useHelp(verdict === null ? T.tall.help : done ? T.next : T.tall.checkHelp);
  const pick = (id: TallVerdict) => {
    k.cut();
    setVerdict(id);
    k.say(T.tall.check);
  };
  const dl = (c: CupId) => CUPS[c].dl;
  const open = verdict !== null && !done;
  return (
    <>
      <Scene>
        <PickPlace onPlace={two.place}>
          <div className="lq-wrap" data-phase={verdict === null ? "claim" : done ? "done" : "check"} data-verdict={verdict ?? ""}>
            <div className="lq-board">
              <div className="lq-cups">
                {cups.map((c) =>
                  two.at[c] ? (
                    <div key={c} className="lq-cup-gap" />
                  ) : (
                    <Piece key={c} id={`c-${c}`} label={CUP_NAME[c]} disabled={verdict === null} guide={c === cups.find((x) => !two.at[x])}>
                      <CupPic cup={c} />
                    </Piece>
                  ),
                )}
              </div>
              <div className="lq-jugs">
                {(["mA", "mB"] as const).map((j, i) => (
                  <Jug key={j} level={two.levelIn(j, dl)} label={i === 0 ? T.L.measureA : T.L.measureB} spot={open ? { id: j, accepts: !Object.values(two.at).includes(j) } : undefined} height={220} />
                ))}
              </div>
            </div>
            <HintRow line={verdict === null ? T.tall.hint : done ? null : T.tall.checkHint} />
          </div>
        </PickPlace>
      </Scene>
      <Act compact at={`${verdict}-${done}`}>
        {verdict === null && (
          <JudgeButtons
            size="compact"
            choices={[
              { id: "tall", line: T.tall.tall },
              { id: "wide", line: T.tall.wide },
              { id: "same", line: T.tall.same },
            ]}
            onPick={pick}
          />
        )}
        {done && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 3 guess: KI-tty's 100 small glasses ----------------------------------------------------------------------

export function GuessStep({ onGuess }: { onGuess: (g: Guess) => void }) {
  const k = useKitty();
  const pick = (g: Guess) => {
    k.cut();
    onGuess(g);
  };
  return (
    <>
      <Scene>
        <div className="lq-wrap">
          <div className="lq-board">
            <Jug level={0} big />
            <div className="lq-glasses" role="img" aria-label={k.t(T.L.glass)}>
              <ThingPic thing={smallGlass(k.lang)} size={72} />
            </div>
          </div>
          <HintRow line={T.tall.hint} />
        </div>
      </Scene>
      <Act compact at="guess">
        <JudgeButtons
          size="compact"
          choices={[
            { id: "yes", line: T.guess.yes },
            { id: "fewer", line: T.guess.fewer },
            { id: "more", line: T.guess.more },
          ]}
          onPick={pick}
        />
      </Act>
    </>
  );
}

// ---- Step 4 fill: ten small glasses fill the big jug ---------------------------------------------------------------

const GLASSES = 10;

export function FillStep({ nav, guess }: { nav: Nav; guess: Guess | null }) {
  const k = useKitty();
  const [n, setN] = useState(0);
  const done = n === GLASSES;
  useHelp(done ? T.next : T.fill.help);
  const place = (piece: string, spot: string): boolean | void => {
    if (spot !== "jug" || !piece.startsWith("g") || done) return;
    k.cut();
    const next = n + 1;
    setN(next);
    sfx.ding(next);
    k.say(numberLine(next));
    if (next === GLASSES) {
      // She said "fewer" against KI-tty's 100: she caught it, the tumble (B18).
      if (guess === "fewer") k.react("tumble", { item: <ThingPic thing={smallGlass(k.lang)} size={40} /> });
      else celebrate(k, "task");
      k.say(guess === "yes" ? T.fill.fullBoth : T.fill.full, { queue: true, mood: guess === "yes" ? "happy" : "confused" });
      if (guess === "fewer") k.say(T.praise, { queue: true });
    }
  };
  const back = () => {
    if (done || n === 0) return;
    k.cut();
    sfx.pickUp();
    setN(n - 1);
  };
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="lq-wrap" data-level={n} data-phase={done ? "done" : "fill"}>
            <div className="lq-board">
              <Tray at={n}>
                {Array.from({ length: GLASSES - n }, (_, i) => (
                  <GlassPiece key={`g${n + i}`} id={`g${n + i}`} guide={i === 0} />
                ))}
              </Tray>
              <Jug level={n} big spot={{ id: "jug", accepts: !done, onClick: back, guide: true }} height={280} />
            </div>
            <HintRow line={done ? null : T.fill.hint} />
          </div>
        </PickPlace>
      </Scene>
      <Act compact at={done}>
        {done && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 5 why ----------------------------------------------------------------------------------------------------

export function WhyStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      k.say(T.why.right, { mood: "happy", then: nav.next });
      return;
    }
    k.react("wrongPick");
    k.say(id === "b" ? T.why.gentleB : T.why.gentleC);
  };
  return (
    <>
      <Scene>
        <div className="lq-wrap">
          <div className="lq-board">
            <Jug level={GLASSES} big height={200} />
            <MathCard>
              {k.lang === "tr" ? (
                "1 L = 10 çay bardağı"
              ) : (
                <>
                  1&nbsp;<span className="pl-unit">l</span> = 10 dl
                </>
              )}
            </MathCard>
          </div>
        </div>
      </Scene>
      <Actions>
        <WhyChooser
          reasons={[
            { id: "a", text: T.whyA },
            { id: "b", text: T.whyB },
            { id: "c", text: T.whyC },
          ]}
          onPick={why}
          prompt={T.why.ask}
          right="a"
        />
        <Hint line={T.why.hint} silent />
      </Actions>
    </>
  );
}

// ---- Step 6 half: two bottles of half a litre fill the jug --------------------------------------------------------

export function HalfStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [bottles, setBottles] = useState(0);
  const done = bottles === 2;
  useHelp(done ? T.next : T.half.help);
  const place = (piece: string, spot: string): boolean | void => {
    if (spot !== "jug" || !piece.startsWith("b") || done) return;
    k.cut();
    const next = bottles + 1;
    setBottles(next);
    if (next === 1) {
      k.say(T.half.mid);
      k.say(T.half.second, { queue: true });
    } else {
      celebrate(k, "task");
      k.say(T.half.full, { mood: "happy" });
    }
    return true;
  };
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="lq-wrap" data-level={bottles * BOTTLE} data-phase={done ? "done" : "pour"}>
            <div className="lq-board">
              <Tray at={bottles}>
                {!done && (
                  <Piece key={`b${bottles}`} id={`b${bottles}`} label={T.L.bottle} guide>
                    <span className="lq-bottle">
                      <ThingPic thing="bottle" size={110} />
                      <span className="lq-tag">
                        {k.lang === "tr" ? (
                          "yarım litre"
                        ) : (
                          <>
                            ½&nbsp;<span className="pl-unit">l</span>
                          </>
                        )}
                      </span>
                    </span>
                  </Piece>
                )}
              </Tray>
              <Jug level={bottles * BOTTLE} big spot={{ id: "jug", accepts: !done, guide: true }} height={280} />
            </div>
            <HintRow line={done ? null : T.half.hint} />
          </div>
        </PickPlace>
      </Scene>
      <Act compact at={done}>
        {done && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 7 idea ---------------------------------------------------------------------------------------------------

export function IdeaStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  useHelp(T.idea.help);
  const l = <span className="pl-unit">l</span>;
  return (
    <>
      <Scene>
        <div className="lq-wrap">
          <div className="lq-idea">
            <LiquidsIcon size={120} />
            <div className="lq-idea-cards">
              {k.lang === "tr" ? (
                <>
                  <MathCard>1 L = 10 çay bardağı</MathCard>
                  <MathCard delay={0.3}>yarım litre = 5 çay bardağı</MathCard>
                </>
              ) : (
                <>
                  <MathCard>1&nbsp;{l} = 10 dl</MathCard>
                  <MathCard delay={0.3}>½&nbsp;{l} = 5 dl</MathCard>
                </>
              )}
            </div>
            <div className="lq-idea-cups" aria-hidden="true">
              <CupPic cup="tallGlass" scale={0.7} />
              <CupPic cup="bowl" scale={0.7} />
            </div>
          </div>
          <HintRow line={T.idea.hint} silent />
        </div>
      </Scene>
      <Act at="idea">
        <MoreExamples line={T.idea.more} onClick={nav.goExamples} guide />
        <PractiseButton onClick={nav.goPractice} />
      </Act>
    </>
  );
}

// ---- Step 8 examples: fill to the arrow; estimate the drink bottle, then measure -----------------------------------

/** A measuring jug she fills from a tray of glasses (and the bottle), with a tap taking the last pour back. */
export function useFill(cap: number = JUG.to) {
  const k = useKitty();
  const [pours, setPours] = useState<Pours>([]);
  const add = (v: number): number | null => {
    const next = pour(pours, v, cap);
    if (!next) return null;
    setPours(next);
    return levelOf(next);
  };
  /** The level after the last pour came back (it may now stand at the arrow), or null with nothing to take. */
  const back = (): number | null => {
    const t = takeBack(pours);
    if (t.back === null) return null;
    k.cut();
    sfx.pickUp();
    setPours(t.pours);
    return levelOf(t.pours);
  };
  return { pours, level: levelOf(pours), add, back };
}

export function ExampleOne({ nav, onMore }: { nav: Nav; onMore: () => void }) {
  const k = useKitty();
  const f = useFill();
  const [done, setDone] = useState(false);
  useHelp(done ? T.ex.done : T.practice.fillHelp);
  const check = (level: number | null) => {
    if (level === EX1_TARGET) {
      setDone(true);
      celebrate(k, "task");
      k.say(T.ex.ex1Right, { mood: "happy" });
      k.say(T.ex.done, { queue: true });
    } else if (level !== null && level > EX1_TARGET) k.say(T.practice.fillOver, { mood: "thinking" });
  };
  const place = (piece: string, spot: string): boolean | void => {
    if (spot !== "measure" || !piece.startsWith("g") || done) return;
    k.cut();
    const level = f.add(1);
    if (level === null) return false;
    check(level);
    return true;
  };
  const left = 5 - f.pours.length;
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="lq-wrap" data-ex="1" data-level={f.level} data-done={done}>
            <div className="lq-board">
              <div className="lq-zettel" role="img" aria-label={`${k.t(T.L.zettel)}: ${k.t(T.glasses(EX1_TARGET))}`}>
                {glassText(k.lang, EX1_TARGET)}
              </div>
              <Tray at={f.pours.length}>
                {Array.from({ length: left }, (_, i) => (
                  <GlassPiece key={`g${f.pours.length + i}`} id={`g${f.pours.length + i}`} guide={i === 0} disabled={done} />
                ))}
              </Tray>
              <Jug level={f.level} arrow={EX1_TARGET} spot={{ id: "measure", accepts: !done, onClick: done ? undefined : () => check(f.back()), guide: true }} />
            </div>
            <HintRow line={done ? null : f.level > EX1_TARGET ? T.practice.fillOver : T.practice.fillHint} />
          </div>
        </PickPlace>
      </Scene>
      <Act at={done}>
        {done && <MoreExamples line={T.idea.more} onClick={onMore} guide />}
        <PractiseButton onClick={nav.goPractice} />
      </Act>
    </>
  );
}

export function ExampleTwo({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [amount] = useState(() => ex2Amount());
  const [guess, setGuess] = useState<number | null>(null);
  const [poured, setPoured] = useState(false);
  useHelp(guess === null ? T.ex.ex2 : poured ? T.ex.doneLast : T.ex.ex2Pour);
  const pick = (n: number) => {
    k.cut();
    setGuess(n);
    k.say(T.ex.ex2Pour);
  };
  const place = (piece: string, spot: string): boolean | void => {
    if (piece !== "drink" || spot !== "measure" || poured) return;
    k.cut();
    setPoured(true);
    celebrate(k, "step");
    k.say(T.ex.ex2Read);
    k.say(T.ex.doneLast, { queue: true });
    return true;
  };
  const text = (n: number): Bi => ({ de: glassText("de", n), tr: glassText("tr", n) });
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="lq-wrap" data-ex="2" data-guess={guess ?? ""} data-done={poured} data-amount={amount}>
            <EstimateCard estimate={guess === null ? null : { text: text(guess), name: T.glasses(guess) }} measured={poured ? { text: text(amount), name: T.glasses(amount) } : null} />
            <div className="lq-board">
              <Tray at={poured}>
                {!poured && (
                  <Piece id="drink" label={T.L.drink} disabled={guess === null} guide>
                    {/* The bottle grows with what it holds (volume as size cubed): 5 glasses draw at 120. */}
                    <ThingPic thing="bottle" size={Math.round(120 * Math.cbrt(amount / BOTTLE))} />
                  </Piece>
                )}
              </Tray>
              <Jug level={poured ? amount : 0} spot={guess !== null && !poured ? { id: "measure", guide: true } : undefined} />
            </div>
            {guess === null ? null : <HintRow line={poured ? null : T.ex.ex2Pour} silent />}
          </div>
        </PickPlace>
      </Scene>
      <Act at={`${guess}-${poured}`}>
        {guess === null && <NumberChoices options={EX2_GUESSES} onPick={pick} text={(n) => glassText(k.lang, n)} say={T.glasses} label={T.L.guess} />}
        {poured && <PractiseButton onClick={nav.goPractice} guide />}
      </Act>
    </>
  );
}
