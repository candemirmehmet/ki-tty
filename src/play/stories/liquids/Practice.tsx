// Practice of liquids. Normal: fill to the arrow, read the jug, KI-tty's tall claim. Steep: one litre and some dl in
// dl (Turkish: mL), glasses to ml, which is more. A language switch keeps the whole round (B2): amounts are small
// glasses, only the labels follow the language.
import { Fragment, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  BackArrow,
  JudgeButtons,
  KIT,
  MathCard,
  NumberChoices,
  PickPlace,
  Piece,
  PracticeBar,
  Scene,
  ThingPic,
  afterMisses,
  celebrate,
  kittyRight,
  mixedText,
  smallGlass,
  unitText,
  unitWords,
  useHelp,
  useKitty,
  useMisses,
} from "../../kit/index.ts";
import type { Band, Bi, Draw, Lang, Practice as PracticeT } from "../../kit/index.ts";
import { CupPic } from "./art.tsx";
import { BOTTLE, CUPS, PAIRS, answerOf, makeRound, moreOf, optionsOf, sameTurn } from "./draws.ts";
import type { LqRound, PKey, PairId, Side } from "./draws.ts";
import { Act, HintRow, Jug, Tray, glassText, useFill, useTwoPours } from "./Steps.tsx";
import { T } from "./text.ts";

type Phase = "start" | "check" | "done";

/** The help (Was soll ich tun?) and the hint under the board for a round in a phase. */
export function roundLines(r: LqRound, phase: Phase): { help: Bi; hint: Bi } {
  if (phase === "done") return { help: T.practice.doneHelp, hint: T.practice.doneHint };
  switch (r.kind) {
    case "fill":
      return { help: T.practice.fillHelp, hint: T.practice.fillHint };
    case "read":
      return { help: T.practice.readHelp, hint: T.practice.read };
    case "tall":
      return phase === "start" ? { help: T.practice.tallHelp, hint: T.practice.tallClaim } : { help: T.practice.tallCheckHelp, hint: T.tall.checkHint };
    case "two":
      return { help: T.practice.twoHelp, hint: T.practice.two };
    case "ml":
      return { help: T.practice.mlHelp, hint: T.practice.ml };
    default:
      return { help: T.practice.moreHelp, hint: T.practice.more };
  }
}

/** The opening line of a round. */
export function opener(r: LqRound): Bi {
  switch (r.kind) {
    case "fill":
      return T.practice.fill;
    case "read":
      return T.practice.read;
    case "tall":
      return T.practice.tallClaim;
    case "two":
      return T.practice.two;
    case "ml":
      return T.practice.ml;
    default:
      return T.practice.more;
  }
}

/** KI-tty's line for her right pick. General wording: 1300 and 9000 have no number clip. */
export function rightLine(r: LqRound): Bi {
  if (r.kind === "read") return T.practice.readRight;
  if (r.kind === "two") return T.practice.twoRight;
  if (r.kind === "ml") return T.practice.mlRight;
  if (r.kind === "more") return T.practice.moreRight;
  return T.practice.fillRight;
}

/** The answer in the unit the choices show, for screen text: "13 dl" / "1300 mL", "300 ml", "3 çay bardağı". */
export function choiceText(lang: Lang, r: LqRound, n: number): string {
  if (r.kind === "two") return unitText(lang, n, "dl");
  if (r.kind === "ml") return unitText(lang, n, "ml");
  return glassText(lang, n);
}

function choiceSay(r: LqRound, n: number): Bi {
  if (r.kind === "two") return { de: unitWords("de", n, "dl"), tr: unitWords("tr", n, "dl") };
  if (r.kind === "ml") return { de: unitWords("de", n, "ml"), tr: unitWords("tr", n, "ml") };
  return T.glasses(n);
}

/** The question card of a steep number round, screen text only. */
export function question(lang: Lang, r: LqRound): string {
  if (r.kind === "two") return `${mixedText(lang, r.n, "l", "dl")} = ? ${lang === "tr" ? "mL" : "dl"}`;
  return `${glassText(lang, r.n)} = ? ${lang === "tr" ? "mL" : "ml"}`;
}

const sideText = (lang: Lang, s: Side): string => unitText(lang, s.n, s.unit);

/** Screen text with the German litre in the serif l, so "1 l" never reads as 11 (plan gap 3). */
export function withLitre(text: string): ReactNode {
  const parts = text.split(/(?<=\d) l(?=\s|$)/);
  if (parts.length === 1) return text;
  return parts.flatMap((p, i) =>
    i === 0
      ? [p]
      : [
          <Fragment key={i}>
            &nbsp;<span className="pl-unit">l</span>
          </Fragment>,
          p,
        ],
  );
}

// The last claim pair, so the next claim shows another one (plan section 5), and whether the last "which is more"
// round was the same turn. Read when a round is drawn, written after it mounts: StrictMode draws twice in dev.
let lastPair: PairId | null = null;
let lastSame = false;

export function PracticeStep({ practice, onBack }: { practice: PracticeT<PKey>; onBack: () => void }) {
  // The steep intro is said once per practice visit, on the first steep round (kept by round, so a second render agrees).
  const steepAt = useRef<number | null>(null);
  if (!practice.nums) return null;
  if (practice.band === "steep" && steepAt.current === null) steepAt.current = practice.round;
  const intro = steepAt.current === practice.round;
  return <Round key={practice.round} nums={practice.nums} band={practice.band} practice={practice} onBack={onBack} intro={intro} />;
}

function Round({ nums, band, practice, onBack, intro }: { nums: Draw<PKey>; band: Band; practice: PracticeT<PKey>; onBack: () => void; intro: boolean }) {
  const k = useKitty();
  const [r] = useState<LqRound>(() => {
    return makeRound(nums, band, k.lang, { right: kittyRight(), last: lastPair, same: band === "steep" && nums.kind === 2 && sameTurn(lastSame) });
  });
  useEffect(() => {
    if (r.kind === "tall") lastPair = r.pair;
    if (r.kind === "more") lastSame = moreOf(r) === "same";
  }, [r]);
  const [phase, setPhase] = useState<Phase>("start");
  const [options] = useState<readonly number[]>(() => (r.kind === "read" || r.kind === "two" || r.kind === "ml" ? optionsOf(r) : []));
  // Her last wrong pick keeps a neutral mark until her next pick (B11).
  const [picked, setPicked] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<"yes" | "no" | null>(null);
  const m = useMisses(`${practice.round}`);

  const said = useRef(false);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    if (intro) k.say(T.practice.steepIntro);
    k.say(opener(r), { queue: intro, mood: r.kind === "tall" ? "proud" : undefined });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: a round remounts (key) for new numbers

  const { help, hint } = roundLines(r, phase);
  useHelp(help);
  const done = phase === "done";
  const finish = () => {
    setPhase("done");
    celebrate(k, "task");
    k.say(rightLine(r), { mood: "happy" });
  };

  // fill
  const f = useFill();
  const fillCheck = (level: number | null) => {
    if (level === r.n) finish();
    else if (level !== null && level > r.n) k.say(T.practice.fillOver, { mood: "thinking" });
  };
  const fillPlace = (piece: string, spot: string): boolean | void => {
    if (spot !== "measure" || done) return;
    const v = piece === "bottle" ? BOTTLE : piece.startsWith("g") ? 1 : 0;
    if (v === 0) return;
    k.cut();
    const level = f.add(v);
    if (level === null) {
      k.say(T.practice.fillTooMuch, { mood: "thinking" });
      return false;
    }
    fillCheck(level);
    return true;
  };

  // tall
  const pair = PAIRS[r.pair];
  const two = useTwoPours([pair.tall, pair.low], () => {
    setPhase("done");
    // She said "Nein" to a wrong claim: she caught KI-tty's mistake, the tumble (B18).
    if (!r.truth && verdict === "no") k.react("tumble", { item: <CupPic cup={pair.tall} scale={0.3} /> });
    else celebrate(k, "step");
    k.say(r.truth ? T.practice.tallRight : pair.truth === "same" ? T.practice.tallSame : T.practice.tallOops, { mood: r.truth ? "happy" : "confused" });
    if ((verdict === "yes") === r.truth) k.say(T.praise, { queue: true });
  });
  const judge = (v: "yes" | "no") => {
    k.cut();
    setVerdict(v);
    setPhase("check");
    k.say(T.practice.tallCheck);
  };

  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === answerOf(r)) {
      finish();
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), r.kind === "read" ? T.practice.readLook : T.practice.miss, help));
  };
  const compare = (id: "left" | "right" | "same") => {
    k.cut();
    if (id === moreOf(r)) {
      finish();
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), T.practice.miss, help));
  };

  let board;
  if (r.kind === "fill") {
    const glassesLeft = 9 - f.pours.filter((v) => v === 1).length;
    const bottleIn = f.pours.includes(BOTTLE);
    board = (
      <PickPlace onPlace={fillPlace}>
        <div className="lq-board">
          <div className="lq-zettel" role="img" aria-label={`${k.t(T.L.zettel)}: ${k.t(T.glasses(r.n))}`}>
            {glassText(k.lang, r.n)}
          </div>
          <Tray at={f.pours.length}>
            {!bottleIn && (
              <Piece id="bottle" label={T.L.bottle} disabled={done}>
                <ThingPic thing="bottle" size={72} />
              </Piece>
            )}
            {Array.from({ length: glassesLeft }, (_, i) => (
              <Piece key={`g${i}`} id={`g${i}`} label={T.L.glass} guide={i === 0} disabled={done}>
                <ThingPic thing={smallGlass(k.lang)} size={44} />
              </Piece>
            ))}
          </Tray>
          <Jug level={f.level} arrow={r.n} spot={{ id: "measure", accepts: !done, onClick: done ? undefined : () => fillCheck(f.back()), guide: true }} height={220} />
        </div>
      </PickPlace>
    );
  } else if (r.kind === "read") {
    board = (
      <div className="lq-board">
        <Jug level={r.n} />
      </div>
    );
  } else if (r.kind === "tall") {
    const dl = (c: keyof typeof CUPS) => CUPS[c].dl;
    const open = phase === "check";
    // One scale for both, so the pictures hold what they say.
    const scale = 0.7;
    board = (
      <PickPlace onPlace={two.place}>
        <div className="lq-board">
          <div className="lq-cups">
            {[pair.tall, pair.low].map((c) =>
              two.at[c] ? (
                <div key={c} className="lq-cup-gap" />
              ) : (
                <Piece key={c} id={`c-${c}`} label={c === pair.tall ? T.L.taller : T.L.lower} disabled={!open} guide={c === [pair.tall, pair.low].find((x) => !two.at[x])}>
                  <CupPic cup={c} scale={scale} />
                </Piece>
              ),
            )}
          </div>
          <div className="lq-jugs">
            {(["mA", "mB"] as const).map((j, i) => (
              <Jug key={j} level={two.levelIn(j, dl)} label={i === 0 ? T.L.measureA : T.L.measureB} spot={open ? { id: j, accepts: !Object.values(two.at).includes(j) } : undefined} height={200} />
            ))}
          </div>
        </div>
      </PickPlace>
    );
  } else if (r.kind === "two") {
    board = (
      <div className="lq-board">
        <Jug level={10} big height={200} />
        <Jug level={r.n - 10} height={200} />
        <MathCard>{withLitre(question(k.lang, r))}</MathCard>
      </div>
    );
  } else if (r.kind === "ml") {
    board = (
      <div className="lq-board lq-col">
        <div className="lq-glasses" role="img" aria-label={k.t(T.glasses(r.n))}>
          {Array.from({ length: r.n }, (_, i) => (
            <ThingPic key={i} thing={smallGlass(k.lang)} size={48} />
          ))}
        </div>
        <MathCard>{question(k.lang, r)}</MathCard>
      </div>
    );
  } else {
    board = (
      <div className="lq-board">
        {[r.left, r.right].map((s, i) => (
          <div key={i} className="lq-zettel lq-side" role="img" aria-label={`${k.t(T.L.zettel)}: ${unitWords(k.lang, s.n, s.unit)}`}>
            {withLitre(sideText(k.lang, s))}
          </div>
        ))}
      </div>
    );
  }

  const asking = !done && (r.kind === "read" || r.kind === "two" || r.kind === "ml");
  const answer = r.kind === "tall" ? String(r.truth) : r.kind === "more" ? moreOf(r) : String(answerOf(r));
  return (
    <>
      <Scene>
        <div className="lq-wrap lq-round" data-kind={r.kind} data-phase={phase} data-answer={answer} data-pair={r.kind === "tall" ? r.pair : undefined} data-level={r.kind === "fill" ? f.level : undefined}>
          {board}
          <HintRow line={hint} silent={!done && phase === "start"} />
        </div>
      </Scene>
      <Act compact={!asking} at={phase}>
        {done ? (
          <PracticeBar practice={practice} back={{ label: KIT.back, onClick: onBack }} guide />
        ) : (
          <>
            <BackArrow label={KIT.back} onClick={onBack} />
            {asking && <NumberChoices options={options} onPick={pick} picked={picked} text={(n) => choiceText(k.lang, r, n)} say={(n) => choiceSay(r, n)} label={T.L.choices} />}
            {r.kind === "tall" && phase === "start" && (
              <JudgeButtons
                size="compact"
                choices={[
                  { id: "yes", line: KIT.yes },
                  { id: "no", line: KIT.no },
                ]}
                onPick={judge}
              />
            )}
            {r.kind === "more" && (
              <JudgeButtons
                size="compact"
                choices={[
                  { id: "left", line: T.practice.left },
                  { id: "right", line: T.practice.right },
                  { id: "same", line: T.practice.same },
                ]}
                onPick={compare}
              />
            )}
          </>
        )}
      </Act>
    </>
  );
}
