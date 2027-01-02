// Practice of length. Normal: measure from the 0, m and cm to cm, which unit fits; a third of the rounds KI-tty
// claims a length instead. Steep: a thing that starts off the 0, cm and mm to mm, cm to m and cm, km to m (German).
// A language switch keeps the whole round (B2): only the text follows, kinds are chosen when the round starts.
import { useEffect, useRef, useState } from "react";
import {
  BackArrow,
  CoinSvg,
  JudgeButtons,
  KIT,
  MathCard,
  NumberChoices,
  PracticeBar,
  Scene,
  ThingPic,
  afterMisses,
  celebrate,
  claimRound,
  joined,
  kittyRight,
  mcm,
  mixedText,
  unitRank,
  unitSymbol,
  unitWord,
  useHelp,
  useKitty,
  useMisses,
} from "../../kit/index.ts";
import type { Band, Bi, Draw, Lang, Practice as PracticeT, ThingId } from "../../kit/index.ts";
import { FIT_UNIT, RULER, SHORT_RULER, answerOf, fitOptions, makeRound, optionsOf } from "./draws.ts";
import type { FitId, LnRound, PKey } from "./draws.ts";
import { Stick } from "./art.tsx";
import { RulerBoard } from "./Ruler.tsx";
import { Act, HintRow, useToZero } from "./Steps.tsx";
import { FIT_NAME, OBJ_NAME, T } from "./text.ts";

type Phase = "start" | "read" | "check" | "done";

/** The help (Was soll ich tun?) and the hint under the board for a round in a phase. */
export function roundLines(r: LnRound, phase: Phase): { help: Bi; hint: Bi } {
  if (phase === "done") return { help: T.p.doneHelp, hint: T.p.doneHint };
  switch (r.kind) {
    case "measure":
      return phase === "start" ? { help: T.p.slideHelp, hint: T.p.slideHint } : { help: T.p.measureHelp, hint: T.p.measureHint };
    case "claim":
      return phase === "start" ? { help: T.p.claimHelp, hint: T.p.claimAsk } : { help: T.p.slideHelp, hint: T.p.slideHint };
    case "fit":
      return { help: r.mmBand ? T.p.fitHelp : T.p.fitHelp3, hint: T.p.fit };
    case "offset":
      return { help: T.p.offsetHelp, hint: T.meter.bedHint };
    case "mm":
      return { help: T.p.mmHelp, hint: T.meter.bedHint };
    case "toCm":
      return { help: T.p.toCmHelp, hint: T.meter.bedHint };
    case "toM":
      return { help: T.p.toMHelp, hint: T.meter.bedHint };
    default:
      return { help: T.p.kmHelp, hint: T.meter.bedHint };
  }
}

/** The opening line of a round. */
export function opener(r: LnRound): Bi {
  switch (r.kind) {
    case "measure":
      return T.p.measure;
    case "claim":
      return joined(T.p.iSay, r.said, T.unit.cm);
    case "fit":
      return T.p.fit;
    case "offset":
      return T.p.offset;
    case "mm":
      return T.p.mm;
    case "toCm":
      return T.p.toCm;
    case "toM":
      return T.p.toM;
    default:
      return T.p.km;
  }
}

/** KI-tty's line for her right pick. Numbers above 1000 have no clip, so km and toM use general wording. */
export function rightLine(r: LnRound): Bi {
  if (r.kind === "fit") return T.p.fitRight;
  if (r.kind === "toM") return T.p.toMRight;
  if (r.kind === "km") return T.p.kmRight;
  return joined(T.p.rightIs, answerOf(r), r.kind === "mm" ? T.unit.mm : T.unit.cm);
}

/** The question card of a number round, screen text only. */
function question(lang: Lang, r: LnRound): string {
  if (r.kind === "toCm") return `${mcm(lang, 100 * r.m + r.cm)} = ? cm`;
  if (r.kind === "toM") return `${r.cm} cm = ? m ? cm`;
  if (r.kind === "km") return `${mixedText(lang, answerOf(r), "km", "m")} = ? m`;
  return "";
}

const FIT_ART: Readonly<Record<Exclude<FitId, "coin">, ThingId>> = {
  ant: "ant",
  pencil: "pencil",
  banana: "banana",
  spoon: "spoon",
  book: "book",
  door: "door",
  bed: "bed",
  car: "car",
  tent: "tent",
  wayOma: "way",
  train: "way",
  bike: "way",
};

function FitPic({ fit }: { fit: FitId }) {
  return fit === "coin" ? <CoinSvg size={110} /> : <ThingPic thing={FIT_ART[fit]} size={150} />;
}

export function PracticeStep({ practice, onBack }: { practice: PracticeT<PKey>; onBack: () => void }) {
  if (!practice.nums) return null;
  return <Round key={practice.round} nums={practice.nums} band={practice.band} practice={practice} onBack={onBack} />;
}

function Round({ nums, band, practice, onBack }: { nums: Draw<PKey>; band: Band; practice: PracticeT<PKey>; onBack: () => void }) {
  const k = useKitty();
  const [r] = useState<LnRound>(() => makeRound(nums, band, k.lang, band === "normal" && claimRound(), kittyRight()));
  const [phase, setPhase] = useState<Phase>(r.kind === "measure" || r.kind === "claim" ? "start" : "read");
  const [options] = useState<readonly number[]>(() => (r.kind === "fit" ? fitOptions(k.lang, r.fit) : r.kind === "measure" || r.kind === "claim" ? [] : optionsOf(r)));
  // Her last wrong pick keeps a neutral mark until her next pick (B11).
  const [picked, setPicked] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<"yes" | "no" | null>(null);
  // The offset thing may be slid freely (the help says so); nothing judges where it lies.
  const [offAt, setOffAt] = useState(r.start);
  const m = useMisses(`${practice.round}`);

  const said = useRef(false);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    k.say(opener(r), { mood: r.kind === "claim" ? "proud" : undefined });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: a round remounts (key) for new numbers

  const { help, hint } = roundLines(r, phase);
  useHelp(help);

  const toZero = useToZero(r.start, T.p.zero, () => {
    // The read hint under the board says itself once the phase is "read".
    if (r.kind === "measure") {
      setPhase("read");
      return;
    }
    // The claim checked: she said "Nein" to a wrong claim, the tumble (B18).
    setPhase("done");
    if (!r.truth && verdict === "no") k.react("tumble", { item: <span className="ln-tumble"><Stick obj={r.obj} /></span> });
    else celebrate(k, "step");
    k.say(r.truth ? T.p.claimRight : T.p.claimOops, { mood: r.truth ? "happy" : "confused" });
    if ((verdict === "yes") === r.truth) k.say(T.praise, { queue: true });
  });

  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    const right = r.kind === "fit" ? unitRank(FIT_UNIT[r.fit]) : answerOf(r);
    if (n === right) {
      setPhase("done");
      celebrate(k, "task");
      k.say(rightLine(r), { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), T.p.miss, help));
  };
  const judge = (v: "yes" | "no") => {
    k.cut();
    setVerdict(v);
    setPhase("check");
    k.say(T.p.claimCheck);
  };

  const done = phase === "done";
  let board;
  if (r.kind === "measure" || r.kind === "claim") {
    const sliding = (r.kind === "measure" && phase === "start") || (r.kind === "claim" && phase === "check");
    const reading = r.kind === "measure" && phase === "read";
    board = (
      <RulerBoard
        view={RULER}
        slide={{ obj: r.obj, at: toZero.at, len: r.len, onMove: toZero.move, locked: !sliding }}
        ticks={sliding ? { onTick: toZero.tick, guide: 0 } : reading ? { onTick: (v) => pick(v / 10), landed: picked === null ? [] : [picked * 10], decision: true } : null}
      />
    );
  } else if (r.kind === "offset") {
    board = <RulerBoard view={RULER} slide={{ obj: r.obj, at: offAt, len: r.len, onMove: (v) => { k.cut(); setOffAt(v); }, locked: done }} />;
  } else if (r.kind === "mm") {
    board = <RulerBoard view={SHORT_RULER} still={[{ id: "thing", obj: r.obj, from: 0, len: r.len, label: T.liesFrom(OBJ_NAME[r.obj], 0) }]} />;
  } else if (r.kind === "fit") {
    board = (
      <div className="ln-fit" role="img" aria-label={k.t(FIT_NAME[r.fit])}>
        <FitPic fit={r.fit} />
        <span className="ln-fit-name">
          {FIT_NAME[r.fit][k.lang]}
        </span>
      </div>
    );
  } else {
    board = <MathCard>{question(k.lang, r)}</MathCard>;
  }

  const asking = !done && phase === "read" && r.kind !== "measure";
  const claiming = !done && r.kind === "claim" && phase === "start";
  const text = (n: number): string => (r.kind === "fit" ? unitSymbol(k.lang, n) : r.kind === "toM" ? mcm(k.lang, n) : r.kind === "mm" ? `${n} mm` : r.kind === "km" ? `${n} m` : `${n} cm`);
  return (
    <>
      <Scene>
        <div className="ln-wrap ln-round" data-kind={r.kind} data-phase={phase} data-answer={r.kind === "fit" ? FIT_UNIT[r.fit] : answerOf(r)} data-start={r.start} data-said={r.said} data-truth={r.truth}>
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
            {asking && <NumberChoices options={options} onPick={pick} picked={picked} text={text} say={r.kind === "fit" ? (n) => unitWord(n) : undefined} label={r.kind === "fit" ? T.L.units : T.L.choices} />}
            {claiming && <JudgeButtons size="compact" choices={[{ id: "yes", line: KIT.yes }, { id: "no", line: KIT.no }]} onPick={judge} />}
          </>
        )}
      </Act>
    </>
  );
}
