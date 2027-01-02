// The teaching steps of units (1 to 8). Each mounts fresh on every visit; its opening lines are said in the story's
// onEnter, so a step entered by a dot or a resume says them once. Options are drawn for both languages at mount
// (each under its own key), so a language switch keeps the question and never redraws the right answer's place.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import {
  Actions,
  BackPill,
  Decision,
  Hint,
  JudgeButtons,
  KIT,
  MathCard,
  MoneyPic,
  MoreExamples,
  NextButton,
  NumberChoices,
  PickPlace,
  Piece,
  PractiseButton,
  Scene,
  Spot,
  StartButton,
  TapButton,
  ThingPic,
  TitleCard,
  Txt,
  WhyChooser,
  afterMisses,
  calmMotion,
  celebrate,
  pieceFromKey,
  POP,
  shuffle,
  unitAt,
  unitSymbol,
  unitText,
  unitWord,
  unitWords,
  unitsOf,
  useFocusRecovery,
  useHelp,
  useKitty,
  useMisses,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, Lang, ThingId, UnitKind } from "../../kit/index.ts";
import { ItemPic, OnScale, Sign, UnitMark, UnitsIcon } from "./art.tsx";
import { ASK_CARDS, BEETLE, FIT_ITEMS, SHELVES, amountIn, beetleOptions, ex1Order, ex2Options, ex3Options, missOf, refsState, unitOptions } from "./draws.ts";
import type { AskId, ItemId, Miss, RefId, ShelfId } from "./draws.ts";
import { ASK_NAME, ITEM_NAME, REF_LINE, T } from "./text.ts";

export interface Nav {
  next(): void;
  goExamples(): void;
  goPractice(): void;
  goIdea(): void;
}

/** The story's Actions row. Its one focus recovery: a button she pressed that leaves the row hands focus on (B14). */
export function Act({ children, compact, at }: { children?: ReactNode; compact?: boolean; at: unknown }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusRecovery(ref, "button", at);
  return (
    <Actions compact={compact}>
      <div ref={ref} className="un-act">
        {children}
      </div>
    </Actions>
  );
}

export function HintRow({ line, silent }: { line: Bi | null; silent?: boolean }) {
  return <div className="un-hint-row">{line && <Hint line={line} silent={silent} />}</div>;
}

/** What a unit button says to a screen reader: the German plural ("Minuten"), the Turkish word. */
export function unitSay(rank: number): Bi {
  return { de: unitAt(rank).manyDe, tr: unitWord(rank).tr };
}

/** Options drawn once for both languages, each under its own key, so a switch shows the same question. */
export function useBoth(draw: (lang: Lang) => number[]): Readonly<Record<Lang, readonly number[]>> {
  const [both] = useState(() => ({ de: draw("de"), tr: draw("tr") }));
  return both;
}

/** The line for a wrong unit: too big, too small or another kind. */
export const MISS_LINE: Readonly<Record<Miss, Bi>> = { tooBig: T.fit.tooBig, tooSmall: T.fit.tooSmall, otherKind: T.fit.otherKind };

/** A thing with its museum label. `pop` makes the unit appear with a pop (a fade in calm mode). */
export function Exhibit({ id, n, rank, size = 150, fresh = false, label }: { id: ItemId; n: number | null; rank: number | null; size?: number; fresh?: boolean; label?: Bi }) {
  const k = useKitty();
  const name = label ?? ITEM_NAME[id];
  const shown = n === null ? k.t(T.L.noNumber) : String(n);
  // The unit word in the number's form ("2 Stunden"), without the number: shown stands before it.
  const unit = rank === null ? k.t(T.L.blank) : unitWords(k.lang, n ?? 1, rank).replace(/^\S+\s+/, "");
  return (
    <div className="un-exhibit" role="img" aria-label={`${k.t(name)}. ${k.t(T.L.sign)}: ${shown} ${unit}`}>
      <ItemPic id={id} lang={k.lang} size={size} />
      <Sign lang={k.lang} n={n} rank={rank} fresh={fresh} />
    </div>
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
    k.say(T.intro.a, { mood: "curious" });
    k.say(T.intro.b, { queue: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the intro's lines, once per mount
  return (
    <>
      <Scene>
        <TitleCard title={T.title}>
          <UnitsIcon size={150} />
          <span className="un-museum">
            <Txt line={T.L.museum} />
            <Sign lang={k.lang} n={18} rank={null} />
          </span>
        </TitleCard>
      </Scene>
      <Act at="intro">
        <StartButton onClick={nav.next} />
      </Act>
    </>
  );
}

// ---- Step 2 ask: six things onto the three question shelves --------------------------------------------------------

const SHELF_NAME: Readonly<Record<ShelfId, Bi>> = { length: T.L.shelfLength, mass: T.L.shelfMass, volume: T.L.shelfVolume };
const ASK_PIC: Readonly<Record<AskId, ThingId>> = { pencil: "pencil", road: "way", appleScale: "apple", flourScale: "flour", bathtub: "bathtub", bucket: "bucket" };

function AskPic({ id, size }: { id: AskId; size: number }) {
  const pic = <ThingPic thing={ASK_PIC[id]} size={id === "appleScale" || id === "flourScale" ? size * 0.7 : size} />;
  return id === "appleScale" || id === "flourScale" ? <OnScale>{pic}</OnScale> : pic;
}

export function AskStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [order] = useState(() => shuffle(ASK_CARDS));
  const [shelves] = useState(() => shuffle(SHELVES));
  const [placed, setPlaced] = useState<Partial<Record<AskId, ShelfId>>>({});
  const m = useMisses("ask");
  const done = Object.keys(placed).length === ASK_CARDS.length;
  useHelp(done ? T.next : T.ask.help);
  const place = (piece: string, spot: string): boolean | void => {
    const card = ASK_CARDS.find((c) => `c-${c.id}` === piece);
    if (!card || !spot.startsWith("shelf-") || done || placed[card.id]) return;
    k.cut();
    if (spot !== `shelf-${card.shelf}`) {
      k.react("wrongPick");
      k.say(afterMisses(m.miss(), T.ask.miss, T.ask.help), { mood: "thinking" });
      return false;
    }
    const next = { ...placed, [card.id]: card.shelf };
    setPlaced(next);
    if (Object.keys(next).length === ASK_CARDS.length) {
      celebrate(k, "task");
      k.say(T.ask.done, { mood: "happy" });
    }
    return true;
  };
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="un-wrap" data-placed={Object.keys(placed).length}>
            <div className="un-cards" role="group" aria-label={k.t(T.L.cards)}>
              {order.map((c) =>
                placed[c.id] ? (
                  <div key={c.id} className="un-card-gap" />
                ) : (
                  <Piece key={c.id} id={`c-${c.id}`} label={ASK_NAME[c.id]}>
                    <span className="un-thing-card">
                      <AskPic id={c.id} size={64} />
                    </span>
                  </Piece>
                ),
              )}
            </div>
            <div role="group" aria-label={k.t(T.L.shelves)}>
              <Decision className="un-shelves">
                {shelves.map((s) => (
                  <Spot key={s} id={`shelf-${s}`} label={SHELF_NAME[s]} accepts={!done} className="un-shelf">
                    <span className="un-shelf-name">
                      <Txt line={SHELF_NAME[s]} />
                    </span>
                    <span className="un-shelf-board">
                      {ASK_CARDS.filter((c) => placed[c.id] === s).map((c) => (
                        <AskPic key={c.id} id={c.id} size={44} />
                      ))}
                    </span>
                  </Spot>
                ))}
              </Decision>
            </div>
            <HintRow line={done ? null : T.ask.hint} />
          </div>
        </PickPlace>
      </Scene>
      <Act compact at={done}>
        {done && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 3 refs: a card per unit, turned to its everyday thing -----------------------------------------------------

const REF_PIC: Readonly<Record<Exclude<RefId, "mm">, ThingId>> = { cm: "finger", dm: "hand", m: "step", km: "way", g: "clip", kg: "flour", l: "milk", dl: "glass", half: "bottle" };
const REF_ROW: Readonly<Record<RefId, UnitKind>> = { mm: "length", cm: "length", dm: "length", m: "length", km: "length", g: "mass", kg: "mass", l: "volume", dl: "volume", half: "volume" };

function RefFace({ id, lang }: { id: RefId; lang: Lang }) {
  if (id === "half") return <Txt line={T.L.halfFace} />;
  return (
    <>
      1&nbsp;
      <UnitMark lang={lang} rank={unitAt(id).rank} />
    </>
  );
}

function RefThing({ id, lang }: { id: RefId; lang: Lang }) {
  if (id === "mm") {
    const coin = pieceFromKey("c20");
    return coin ? <MoneyPic lang={lang} piece={coin} size={44} /> : null;
  }
  return <ThingPic thing={REF_PIC[id]} size={56} />;
}

export function RefsStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  // The cards of the language shown, on every render (Turkish has no mm, dm or dl card, D3); turned kept by id.
  const [turned, setTurned] = useState<readonly RefId[]>([]);
  const { cards, turned: count, done } = refsState(k.lang, turned);
  useHelp(done ? T.refs.done : T.refs.help);
  const turn = (id: RefId) => {
    k.cut();
    const next = turned.includes(id) ? turned : [...turned, id];
    setTurned(next);
    k.say(REF_LINE[id]);
    if (refsState(k.lang, next).done && !done) {
      celebrate(k, "step");
      k.say(T.refs.done, { queue: true, mood: "happy" });
    }
  };
  const first = cards.find((c) => !turned.includes(c));
  const rows: readonly UnitKind[] = ["length", "mass", "volume"];
  return (
    <>
      <Scene>
        <div className="un-wrap" data-turned={count} data-cards={cards.length}>
          <div className="un-refs" role="group" aria-label={k.t(T.L.refs)}>
            {rows.map((row) => (
              <div key={row} className="un-ref-row">
                {cards
                  .filter((c) => REF_ROW[c] === row)
                  .map((c) => (
                    <TapButton
                      key={c}
                      className="un-ref"
                      data-turned={turned.includes(c) || undefined}
                      data-guide={c === first ? "tap" : undefined}
                      aria-label={k.t(c === "half" ? T.L.cardHalf : T.card(unitWord(c)))}
                      onClick={() => turn(c)}
                    >
                      {turned.includes(c) && (
                        <motion.span className="un-ref-pic" initial={k.calm ? { opacity: 0 } : { scale: 0.4, opacity: 0 }} animate={k.calm ? { opacity: 1 } : { scale: 1, opacity: 1 }} transition={calmMotion(k.calm, POP)}>
                          <RefThing id={c} lang={k.lang} />
                        </motion.span>
                      )}
                      <span className="un-ref-face">
                        <RefFace id={c} lang={k.lang} />
                      </span>
                    </TapButton>
                  ))}
              </div>
            ))}
          </div>
          <HintRow line={done ? null : T.refs.hint} silent />
        </div>
      </Scene>
      <Act compact at={done}>
        {done && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 4 fit: five labels in turn -------------------------------------------------------------------------------

const FIT_LINES: Readonly<Record<string, readonly [ask: Bi, right: Bi]>> = {
  pencil: [T.fit.pencil, T.fit.pencilRight],
  door: [T.fit.door, T.fit.doorRight],
  village: [T.fit.road, T.fit.roadRight],
  apple: [T.fit.apple, T.fit.appleRight],
  bathtub: [T.fit.bathtub, T.fit.bathtubRight],
};
export const fitAsk = (i: number): Bi => (FIT_LINES[FIT_ITEMS[i] ?? "pencil"] ?? [T.fit.pencil, T.fit.pencilRight])[0];
const fitRight = (i: number): Bi => (FIT_LINES[FIT_ITEMS[i] ?? "pencil"] ?? [T.fit.pencil, T.fit.pencilRight])[1];

function FitLabel({ item, onRight }: { item: ItemId; onRight: () => void }) {
  const k = useKitty();
  const options = useBoth((lang) => unitOptions(lang, item, "normal", `units.fit.${lang}`));
  const [picked, setPicked] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const m = useMisses(item);
  const { n, rank } = amountIn(k.lang, item);
  const shown = options[k.lang];
  const pick = (r: number) => {
    k.cut();
    setPicked(r);
    if (r === rank) {
      setSolved(true);
      onRight();
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), MISS_LINE[missOf(rank, r)], T.fit.help), { mood: "thinking" });
  };
  return (
    <>
      <Scene>
        <div className="un-wrap" data-item={item} data-solved={solved} data-answer={unitSymbol(k.lang, rank)}>
          <Exhibit id={item} n={n} rank={solved ? rank : null} fresh={solved} />
          <HintRow line={solved ? null : T.fit.hint} silent />
        </div>
      </Scene>
      <Act at={`${item}-${solved}`}>
        {!solved && <NumberChoices options={shown} onPick={pick} picked={picked !== null && shown.includes(picked) ? picked : null} text={(r) => unitSymbol(k.lang, r)} say={unitSay} label={T.L.units} />}
      </Act>
    </>
  );
}

export function FitStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [i, setI] = useState(0);
  const done = i >= FIT_ITEMS.length;
  useHelp(done ? T.fit.done : T.fit.help);
  const onRight = () => {
    celebrate(k, "step");
    k.say(fitRight(i), {
      mood: "happy",
      then: () => {
        const next = i + 1;
        setI(next);
        if (next < FIT_ITEMS.length) k.say(fitAsk(next));
        else k.say(T.fit.done);
      },
    });
  };
  if (done) {
    return (
      <>
        <Scene>
          <div className="un-wrap" data-done="true">
            <div className="un-gallery">
              {FIT_ITEMS.map((id) => {
                const a = amountIn(k.lang, id);
                return <Exhibit key={id} id={id} n={a.n} rank={a.rank} size={80} />;
              })}
            </div>
          </div>
        </Scene>
        <Act compact at="done">
          <NextButton onClick={nav.next} />
        </Act>
      </>
    );
  }
  const item = FIT_ITEMS[i] ?? "pencil";
  return <FitLabel key={item} item={item} onRight={onRight} />;
}

// ---- Step 5 claim: KI-tty's beetle of 3 m ---------------------------------------------------------------------------

type ClaimPhase = "claim" | "check" | "fix" | "done";
const CM = unitAt("cm").rank;
const M = unitAt("m").rank;

function Beetle3m() {
  const k = useKitty();
  return (
    <div className="un-check" data-grown="true">
      <div className="un-check-row">
        <motion.span role="img" aria-label={`${k.t(T.L.beetle)}, 3 m`} initial={k.calm ? { opacity: 0 } : { scale: 0.2, opacity: 0 }} animate={k.calm ? { opacity: 1 } : { scale: 1, opacity: 1 }} transition={calmMotion(k.calm, { duration: 0.9 })}>
          <ThingPic thing="beetle" size={230} />
        </motion.span>
        <span role="img" aria-label={k.t(T.L.car)}>
          <ThingPic thing="car" size={230} />
        </span>
      </div>
      <div className="un-strip" role="img" aria-label={k.t(T.L.strip)}>
        {[0, 1, 2].map((s) => (
          <ThingPic key={s} thing="step" size={76} />
        ))}
      </div>
    </div>
  );
}

export function ClaimStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [phase, setPhase] = useState<ClaimPhase>("claim");
  const [verdict, setVerdict] = useState<"yes" | "no" | null>(null);
  // mm, cm, m and km read the same in both languages: one draw.
  const [shown] = useState(() => beetleOptions());
  const [picked, setPicked] = useState<number | null>(null);
  const m = useMisses("beetle");
  useWatch(phase === "check");
  useHelp(phase === "claim" ? T.claim.help : phase === "done" ? T.next : T.claim.fix);
  const judge = (v: "yes" | "no") => {
    k.cut();
    setVerdict(v);
    setPhase("check");
    k.say(T.claim.check, {
      then: () => {
        setPhase("fix");
        // She said Nein to KI-tty's wrong label: she caught the mistake, the tumble (B18).
        if (v === "no") k.react("tumble", { item: <ThingPic thing="beetle" size={40} /> });
        k.say(T.claim.oops, { mood: "confused" });
        k.say(v === "no" ? T.praise : T.claim.both, { queue: true });
        k.say(T.claim.fix, { queue: true });
      },
    });
  };
  const pick = (r: number) => {
    k.cut();
    setPicked(r);
    if (r === CM) {
      setPhase("done");
      celebrate(k, "task");
      k.say(T.claim.fixed, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), MISS_LINE[missOf(CM, r)], T.claim.fix), { mood: "thinking" });
  };
  return (
    <>
      <Scene>
        <div className="un-wrap" data-phase={phase} data-verdict={verdict ?? ""}>
          {phase === "claim" || phase === "done" ? (
            <div className="un-exhibit" role="img" aria-label={`${k.t(T.L.beetle)}. ${k.t(T.L.sign)}: ${BEETLE} ${unitSymbol(k.lang, phase === "done" ? CM : M)}`}>
              <ThingPic thing="beetle" size={phase === "done" ? 70 : 90} />
              <Sign lang={k.lang} n={BEETLE} rank={phase === "done" ? CM : M} fresh={phase === "done"} />
              {phase === "done" && <ThingPic thing="finger" size={90} />}
            </div>
          ) : (
            <Beetle3m />
          )}
          <HintRow line={phase === "claim" ? T.claim.hint : phase === "fix" ? T.claim.fixHint : null} silent />
        </div>
      </Scene>
      <Act compact={phase !== "fix"} at={phase}>
        {phase === "claim" && (
          <JudgeButtons
            size="compact"
            choices={[
              { id: "yes", line: KIT.yes },
              { id: "no", line: KIT.no },
            ]}
            onPick={judge}
          />
        )}
        {phase === "fix" && <NumberChoices options={shown} onPick={pick} picked={picked} text={(r) => unitSymbol(k.lang, r)} say={unitSay} label={T.L.units} />}
        {phase === "done" && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 6 why ----------------------------------------------------------------------------------------------------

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
        <div className="un-wrap">
          <div className="un-exhibit" aria-hidden="true">
            <ThingPic thing="beetle" size={70} />
            <ThingPic thing="finger" size={90} />
            <Sign lang={k.lang} n={BEETLE} rank={CM} />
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

// ---- Step 7 idea ---------------------------------------------------------------------------------------------------

const KIND_NAME: Readonly<Record<UnitKind, Bi>> = { length: T.L.kindLength, mass: T.L.kindMass, volume: T.L.kindVolume, time: T.L.kindTime, money: T.L.kindMoney };
export { KIND_NAME };

export function IdeaStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  useHelp(T.idea.help);
  const kinds: readonly UnitKind[] = ["length", "mass", "volume", "time", "money"];
  return (
    <>
      <Scene>
        <div className="un-wrap">
          <div className="un-idea">
            {kinds.map((kind, i) => (
              <MathCard key={kind} delay={0.15 * i}>
                <span className="un-idea-kind">
                  <Txt line={KIND_NAME[kind]} />
                </span>
                {unitsOf(k.lang, "normal", kind).map((r, j) => (
                  <span key={r}>
                    {j > 0 ? ", " : " "}
                    <UnitMark lang={k.lang} rank={r} />
                  </span>
                ))}
              </MathCard>
            ))}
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

// ---- Step 8 examples: the apple's number, the minutes of brushing, the Rappen coin ---------------------------------

export const EX_LINES: readonly Bi[] = [T.ex.ex1, T.ex.ex2, T.ex.ex3];

export function ExampleStep({ nav, seq, onMore }: { nav: Nav; seq: number; onMore: () => void }) {
  const k = useKitty();
  const last = seq >= 2;
  // The apple's numbers stand in a drawn order (sorted, 200 would always be in the middle); units sorted by rank.
  const [apple] = useState(() => (seq === 0 ? ex1Order() : []));
  const options = useBoth((lang) => (seq === 0 ? apple.map((_, i) => i) : seq === 1 ? ex2Options(lang) : ex3Options(lang)));
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const m = useMisses(`ex${seq}`);
  const item: ItemId = seq === 0 ? "apple" : seq === 1 ? "teeth" : "coinSmall";
  const a = amountIn(k.lang, item);
  const right = seq === 0 ? apple.indexOf(a.n) : a.rank;
  useHelp(done ? (last ? T.ex.doneLast : T.ex.done) : EX_LINES[seq] ?? T.ex.ex1);
  const pick = (v: number) => {
    k.cut();
    setPicked(v);
    if (v === right) {
      setDone(true);
      celebrate(k, "task");
      k.say(seq === 0 ? T.ex.ex1Right : seq === 1 ? T.ex.ex2Right : T.ex.ex3Right, { mood: "happy" });
      k.say(last ? T.ex.doneLast : T.ex.done, { queue: true });
      return;
    }
    k.react("wrongPick");
    const line = seq === 0 ? ((apple[v] ?? 0) > a.n ? T.ex.ex1Miss : T.ex.ex1MissSmall) : MISS_LINE[missOf(a.rank, v)];
    k.say(afterMisses(m.miss(), line, EX_LINES[seq] ?? T.ex.ex1), { mood: "thinking" });
  };
  const shown = options[k.lang];
  const gram = (i: number) => apple[i] ?? 0;
  const text = seq === 0 ? (i: number) => unitText(k.lang, gram(i), "g") : (r: number) => unitSymbol(k.lang, r);
  const say = seq === 0 ? (i: number): Bi => ({ de: unitWords("de", gram(i), "g"), tr: unitWords("tr", gram(i), "g") }) : unitSay;
  return (
    <>
      <Scene>
        <div className="un-wrap" data-ex={seq + 1} data-done={done} data-answer={seq === 0 ? unitText(k.lang, a.n, "g") : unitSymbol(k.lang, right)}>
          {seq === 0 ? <Exhibit id={item} n={done ? a.n : null} rank={a.rank} fresh={done} /> : <Exhibit id={item} n={a.n} rank={done ? a.rank : null} fresh={done} />}
          <HintRow line={done ? null : seq === 0 ? T.practice.valueHint : T.fit.hint} silent />
        </div>
      </Scene>
      <Act at={`${seq}-${done}`}>
        <BackPill onClick={nav.goIdea} />
        {!done && <NumberChoices options={shown} onPick={pick} picked={picked !== null && shown.includes(picked) ? picked : null} text={text} say={say} label={seq === 0 ? T.L.numbers : T.L.units} />}
        {done && !last && <MoreExamples line={T.idea.more} onClick={onMore} guide />}
        {done && <PractiseButton onClick={nav.goPractice} guide={last} />}
      </Act>
    </>
  );
}
