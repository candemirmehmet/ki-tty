// Practice of units. Normal: which unit, which question; steep: which unit, which number (steep things). A claim
// round (claimRound) replaces either: KI-tty's label, right or with a neighbour unit. The round holds no language:
// a switch shows the same thing in the other language's unit and keeps the phase (B2).
import { useEffect, useRef, useState } from "react";
import {
  BackArrow,
  JudgeButtons,
  KIT,
  NumberChoices,
  PracticeBar,
  Scene,
  ThingPic,
  Txt,
  afterMisses,
  celebrate,
  claimRound,
  kittyRight,
  unitAt,
  unitSymbol,
  unitText,
  unitWords,
  useHelp,
  useKitty,
  useMisses,
} from "../../kit/index.ts";
import type { Band, Bi, Draw, Practice as PracticeT, ThingId, UnitId } from "../../kit/index.ts";
import { ItemPic } from "./art.tsx";
import { ITEM, amountIn, claimUnit, claimedRank, kindOrder, makeRound, missOf, nextBig, unitOptions, valueAt, valueOrder } from "./draws.ts";
import type { PKey, UnRound } from "./draws.ts";
import { Act, Exhibit, HintRow, KIND_NAME, MISS_LINE, unitSay, useBoth } from "./Steps.tsx";
import { ITEM_NAME, T } from "./text.ts";

type Phase = "start" | "fix" | "done";

/** The help (Was soll ich tun?) and the hint under the board for a round in a phase. */
export function roundLines(r: UnRound, phase: Phase): { help: Bi; hint: Bi } {
  if (phase === "done") return { help: T.practice.doneHelp, hint: T.practice.doneHint };
  if (phase === "fix") return { help: T.practice.unitHelp, hint: T.practice.unitHint };
  switch (r.kind) {
    case "unit":
      return { help: T.practice.unitHelp, hint: T.practice.unitHint };
    case "kind":
      return { help: T.practice.kindHelp, hint: T.practice.kindHint };
    case "value":
      return { help: T.practice.valueHelp, hint: T.practice.valueHint };
    default:
      return { help: T.practice.claimHelp, hint: T.practice.claimHint };
  }
}

/** The opening line of a round. */
export function opener(r: UnRound): Bi {
  return r.kind === "unit" ? T.practice.unit : r.kind === "kind" ? T.practice.kind : r.kind === "value" ? T.practice.value : T.practice.claim;
}

/** KI-tty's line for her right pick. General wording: the thing and the number are on the screen. */
export function rightLine(r: UnRound): Bi {
  return r.kind === "kind" ? T.practice.kindRight : T.practice.right;
}

/** The everyday thing beside a claim's check, for the right unit (plan section 4). */
const REF_OF: Partial<Record<UnitId, ThingId>> = { cm: "finger", dm: "hand", m: "step", km: "way", g: "clip", kg: "flour", t: "car", l: "milk", dl: "glass", ml: "spoon" };

// The claim's last direction: the next wrong unit goes the other way. Read when a round is drawn, written after it
// mounts: StrictMode draws twice in dev.
let lastBig = false;

export function PracticeStep({ practice, onBack }: { practice: PracticeT<PKey>; onBack: () => void }) {
  if (!practice.nums) return null;
  return <Round key={practice.round} nums={practice.nums} band={practice.band} practice={practice} onBack={onBack} />;
}

function Round({ nums, band, practice, onBack }: { nums: Draw<PKey>; band: Band; practice: PracticeT<PKey>; onBack: () => void }) {
  const k = useKitty();
  const [r] = useState<UnRound>(() => makeRound(nums, band, { claim: claimRound(), truth: kittyRight(), big: nextBig(lastBig) }));
  // The direction the label really took: a top or bottom unit falls back to the other side.
  useEffect(() => {
    if (r.kind === "claim" && !r.truth) lastBig = claimUnit(k.lang, r.item, r.band, r.big)?.big ?? r.big;
  }, [r, k.lang]);
  const [phase, setPhase] = useState<Phase>("start");
  // Kinds and values stand in a drawn order (positions 0 to 2 as options); units sorted by rank (kit/units.ts).
  const [kinds] = useState(() => (r.kind === "kind" ? kindOrder(r.item, r.j) : []));
  const [factors] = useState(() => (r.kind === "value" ? valueOrder(r.item, "units.value") : []));
  const units = useBoth((lang) => (r.kind === "unit" || r.kind === "claim" ? unitOptions(lang, r.item, band, `units.${r.kind === "claim" ? "fix" : "unit"}.${ITEM[r.item].kind}.${lang}`) : []));
  const [picked, setPicked] = useState<number | null>(null);
  const m = useMisses(`${practice.round}-${phase}`);

  const said = useRef(false);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    k.say(opener(r), { mood: r.kind === "claim" ? "proud" : undefined });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: a round remounts (key) for new numbers

  const { help, hint } = roundLines(r, phase);
  useHelp(help);
  const a = amountIn(k.lang, r.item);
  const positions = (n: number) => Array.from({ length: n }, (_, i) => i);
  const right = r.kind === "kind" ? kinds.indexOf(ITEM[r.item].kind) : r.kind === "value" ? factors.indexOf(1) : a.rank;
  const shown = r.kind === "kind" ? positions(kinds.length) : r.kind === "value" ? positions(factors.length) : units[k.lang];

  const pick = (v: number) => {
    k.cut();
    setPicked(v);
    if (v === right) {
      setPhase("done");
      celebrate(k, "task");
      k.say(rightLine(r), { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    const line = r.kind === "kind" ? T.practice.kindMiss : r.kind === "value" ? T.practice.valueMiss : MISS_LINE[missOf(a.rank, v)];
    k.say(afterMisses(m.miss(), line, help), { mood: "thinking" });
  };
  const judge = (v: "yes" | "no") => {
    k.cut();
    if (r.truth) {
      setPhase("done");
      celebrate(k, "step");
      k.say(T.practice.claimRight, { mood: "happy" });
      if (v === "yes") k.say(T.praise, { queue: true });
      return;
    }
    // She said Nein to a wrong label: she caught KI-tty's mistake, the tumble (B18) and her praise, as in step 5.
    if (v === "no") k.react("tumble", { item: <ItemPic id={r.item} lang={k.lang} size={40} /> });
    const big = claimUnit(k.lang, r.item, r.band, r.big)?.big ?? r.big;
    k.say(big ? T.practice.oopsBig : T.practice.oopsSmall, { mood: "confused" });
    if (v === "no") k.say(T.praise, { queue: true });
    k.say(T.practice.fix, { queue: true });
    setPicked(null);
    setPhase("fix");
  };

  const done = phase === "done";
  const name = ITEM_NAME[r.item];
  let board;
  if (r.kind === "kind") {
    board = (
      <div className="un-exhibit" role="img" aria-label={k.t(name)}>
        <ItemPic id={r.item} lang={k.lang} size={150} />
        <span className="un-item-name">
          <Txt line={name} />
        </span>
      </div>
    );
  } else if (r.kind === "value") {
    board = <Exhibit id={r.item} n={done ? a.n : null} rank={a.rank} fresh={done} />;
  } else if (r.kind === "claim") {
    const shownRank = phase === "start" ? claimedRank(k.lang, r) : done ? a.rank : null;
    const ref = REF_OF[unitAt(a.rank).id];
    board = (
      <div className="un-board">
        <Exhibit id={r.item} n={a.n} rank={shownRank} fresh={done && !r.truth} />
        {phase !== "start" && ref && (
          <span className="un-ref-side" aria-hidden="true">
            <ThingPic thing={ref} size={80} />
            <span className="un-ref-face">1 {unitSymbol(k.lang, a.rank)}</span>
          </span>
        )}
      </div>
    );
  } else {
    board = <Exhibit id={r.item} n={a.n} rank={done ? a.rank : null} fresh={done} />;
  }

  const asking = !done && (r.kind !== "claim" || phase === "fix");
  const kindName = (v: number): Bi => KIND_NAME[kinds[v] ?? "length"];
  const valueWords = (lang: "de" | "tr", v: number) => unitWords(lang, valueAt(lang, r.item, factors[v] ?? 1), amountIn(lang, r.item).rank);
  const face = (v: number): Bi | string => (r.kind === "kind" ? kindName(v) : r.kind === "value" ? unitText(k.lang, valueAt(k.lang, r.item, factors[v] ?? 1), a.rank) : unitSymbol(k.lang, v));
  const say = (v: number): Bi => (r.kind === "kind" ? kindName(v) : r.kind === "value" ? { de: valueWords("de", v), tr: valueWords("tr", v) } : unitSay(v));
  const answer = r.kind === "claim" ? String(r.truth) : r.kind === "kind" ? ITEM[r.item].kind : r.kind === "value" ? unitText(k.lang, a.n, a.rank) : unitSymbol(k.lang, a.rank);
  return (
    <>
      <Scene>
        <div className={`un-wrap un-round units-round-${r.kind}`} data-kind={r.kind} data-phase={phase} data-item={r.item} data-answer={answer}>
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
            {asking && (
              <NumberChoices
                options={shown}
                onPick={pick}
                picked={picked !== null && shown.includes(picked) ? picked : null}
                text={face}
                say={say}
                label={r.kind === "kind" ? T.L.kinds : r.kind === "value" ? T.L.numbers : T.L.units}
              />
            )}
            {r.kind === "claim" && phase === "start" && (
              <JudgeButtons
                size="compact"
                choices={[
                  { id: "yes", line: KIT.yes },
                  { id: "no", line: KIT.no },
                ]}
                onPick={judge}
              />
            )}
          </>
        )}
      </Act>
    </>
  );
}
