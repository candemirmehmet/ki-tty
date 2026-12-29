// Steps 3 to 5 on the scene's number line (37 to 50): KI-tty's 27 lands past the note, Opa counts up with her change,
// then the same way backwards. One live part at a time: ticks locked while she lays money, the Kasse while a tick is asked.
import { useEffect, useRef, useState } from "react";
import {
  Actions,
  Hint,
  MathCard,
  MoneyBundle,
  MoneySource,
  MoneyTray,
  NextButton,
  NumberLine,
  PickPlace,
  Piece,
  SameOrDifferent,
  Scene,
  celebrate,
  money,
  sfx,
  useFocusRecovery,
  useHelp,
  useKitty,
  useLangChange,
} from "../../kit/index.ts";
import type { Bi, Lang, NlArc, NlMark, NlView } from "../../kit/index.ts";
import { GiftFor, NotePic, Tagged } from "./art.tsx";
import { changePieces, jumpName, jumpText } from "./jumps.ts";
import { inView, tickName, tickText } from "./look.ts";
import { focusIn, pieces, useFocusWhen, useLineFocusOnMount, useTray } from "./parts.tsx";
import { T } from "./text.ts";

/** Papa's present (TR magazine) at 37, his 50 note: the same minor units in both languages. */
export const PRICE = 3700;
export const NOTE = 5000;
const ROUND = 4000;
const KITTY = 6400;
const whole = (v: number) => v / 100;
/** Card sums and KI-tty's quick answer, built from the amounts above so a changed price cannot leave a stale card. */
export const CARDS = {
  path: `${whole(PRICE)} → ${whole(ROUND)} → ${whole(NOTE)}`,
  jumps: `${whole(ROUND - PRICE)} + ${whole(NOTE - ROUND)} = ${whole(NOTE - PRICE)}`,
  minus: `${whole(NOTE)} − ${whole(PRICE)} = ${whole(NOTE - PRICE)}`,
  minusAsk: `${whole(NOTE)} − ${whole(PRICE)} = ?`,
  plus: `${whole(PRICE)} + ${whole(NOTE - PRICE)} = ${whole(NOTE)}`,
  upAll: `${whole(PRICE)} + ${whole(ROUND - PRICE)} + ${whole(NOTE - ROUND)} = ${whole(NOTE)}`,
  landed: `${whole(KITTY)}`,
  quick: KITTY - PRICE,
} as const;
/** 30 to 70 by 5, labels at the tens: a tick per Franken would be 41 ticks, under the 24 px pitch (nothing is tapped). */
const TEST_VIEW: NlView = { from: 3000, to: 7000, step: 500 };
export const COUNT_VIEW: NlView = { from: 3000, to: 5000, step: 100 };
const KASSE: Readonly<Record<Lang, readonly string[]>> = { de: ["c100", "c200", "c500", "n1000", "n2000"], tr: ["c100", "c500", "n1000", "n2000"] };
const all = () => true;

export function sceneMarks(lang: Lang, spot?: NlMark["spot"]): NlMark[] {
  return [
    { id: "price", at: PRICE, kind: "pin", label: T.label.pin(PRICE), spot, pic: <Tagged pic={<GiftFor lang={lang} size={30} />} tag={money(lang, PRICE, { trWhole: true })} /> },
    { id: "note", at: NOTE, kind: "flag", label: T.label.flag(NOTE), pic: <NotePic lang={lang} value={NOTE} size={34} /> },
  ];
}

const arc = (lang: Lang, id: string, from: number, to: number, side?: "below"): NlArc => {
  const size = Math.abs(to - from);
  return { id, from, to, text: jumpText(lang, size), name: jumpName(size), side };
};

/** Opa's two jumps above the line, as step 4 ends. */
export const forward = (lang: Lang): NlArc[] => [arc(lang, "f1", PRICE, ROUND), arc(lang, "f2", ROUND, NOTE)];

/** Step 3: she lays KI-tty's 27 on the price and the arc lands at 64, past Papa's 50. */
export function TestPart({ saidNo, onNext }: { saidNo: boolean; onNext: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const [landed, setLanded] = useState(false);
  const [done, setDone] = useState(false);
  const next = useRef<HTMLDivElement>(null);
  const bundle = useRef<HTMLDivElement>(null);
  // The help names what is on screen: the bundle, then the landing, then Weiter.
  useHelp(done ? T.shared.next : landed ? T.test.land : T.test.help);
  useFocusRecovery(next, "button", done);
  // On mount the live part is KI-tty's bundle.
  useEffect(() => focusIn(bundle, ".pl-piece"), []);

  const onPlace = (piece: string, spot: string): boolean => {
    if (piece !== "bundle" || spot !== "present" || landed) return false;
    k.cut();
    sfx.place();
    setLanded(true);
    k.say(T.test.land, {
      mood: "confused",
      then: () => (saidNo ? k.say(T.shared.looked, { mood: "happy", then: () => k.say(T.test.opa) }) : k.say(T.test.opa)),
    });
    return true;
  };

  // The arc lands at 64, past the 50 note: the proof KI-tty's 27 was wrong (B18), the one reaction with its own sound.
  const landedPast = () => {
    k.react("tumble");
    setDone(true);
  };

  const marks = [
    ...sceneMarks(lang, { id: "present", accepts: !landed }),
    ...(landed ? [{ id: "kitty", at: KITTY, kind: "pin" as const, label: T.label.landedAt(KITTY), pic: <span className="ch-chip">{CARDS.landed}</span> }] : []),
  ];
  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="ch-col change-test">
            <NumberLine
              view={TEST_VIEW}
              label={T.label.line()}
              name={tickName(PRICE, NOTE)}
              format={tickText(lang, TEST_VIEW)}
              labelAt={(v) => v % 1000 === 0}
              long={(v) => v % 1000 === 0}
              marks={marks}
              arcs={landed ? [arc(lang, "kitty", PRICE, KITTY)] : []}
              draw={landed ? { key: 1, ids: ["kitty"], onDone: landedPast } : null}
            />
            <div className="ch-row" ref={bundle}>
              {!landed && (
                <Piece id="bundle" label={T.label.bundle(2700)} guide>
                  <MoneyBundle lang={lang} pieces={changePieces(2700, lang)} height={56} />
                </Piece>
              )}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions compact>
        {done ? (
          <div ref={next} style={{ display: "contents" }}>
            <NextButton onClick={onNext} />
          </div>
        ) : (
          <Hint line={T.test.hint} silent />
        )}
      </Actions>
    </>
  );
}

type CountStage = "tick40" | "lay3" | "tickNote" | "lay10" | "done";
const COUNT_HELP: Readonly<Record<CountStage, Bi | null>> = { tick40: T.count.help, lay3: T.count.help3, tickNote: T.count.helpNote, lay10: T.count.help10, done: T.shared.next };
const COUNT_HINT: Readonly<Record<CountStage, Bi>> = { tick40: T.count.hint, lay3: T.count.hint3, tickNote: T.count.hintNote, lay10: T.count.hint10, done: T.shared.next };

/** Step 4: tap the round number, lay 3, tap the note, lay 10; then the two cards. */
export function CountPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const [stage, setStage] = useState<CountStage>("tick40");
  const [reached, setReached] = useState<readonly number[]>([]);
  const [draw, setDraw] = useState<{ key: number; ids: string[]; onDone: () => void } | null>(null);
  // On mount focus goes to the price on the line, where Opa starts counting.
  const [focus, setFocus] = useLineFocusOnMount(PRICE);
  const keys = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLDivElement>(null);
  useHelp(COUNT_HELP[stage]);
  useFocusRecovery(next, "button", stage === "done");
  const toKasse = () => focusIn(box, ".ch-kasse .pl-piece");

  const tray = useTray(stage === "lay3" ? 300 : stage === "lay10" ? 1000 : null, stage === "lay10" ? 300 : 0, () => {
    if (stage === "lay3") {
      k.say(T.count.jump2);
      setStage("tickNote");
      setFocus({ key: ++keys.current, v: ROUND });
    } else {
      sfx.group();
      k.say(T.count.done, { mood: "proud", then: () => k.say(T.shared.next) });
      setStage("done");
    }
  });
  // The amounts are the same minor units in both languages; only the tray's pieces change to the other money (B2).
  useLangChange((to) => tray.relang(to));

  const jump = (v: number, line: Bi, then: CountStage) => {
    sfx.place();
    setReached((r) => [...r, v]);
    setDraw({ key: ++keys.current, ids: [v === ROUND ? "f1" : "f2"], onDone: toKasse });
    k.say(line, { mood: "happy" });
    setStage(then);
  };
  const miss = (line: Bi) => {
    k.react("wrongPick");
    k.say(line, { mood: "thinking" });
  };
  const onTick = (v: number) => {
    k.cut();
    if (stage === "tick40") {
      if (v === ROUND) jump(v, T.count.to40, "lay3");
      else if (v <= PRICE) miss(T.count.back);
      else if (v < ROUND) miss(T.count.notRound);
      else if (v < NOTE) miss(T.count.past);
      else miss(T.count.big);
    } else if (stage === "tickNote") {
      if (v === NOTE) jump(v, T.count.lay10, "lay10");
      else miss(T.count.toNote);
    }
  };

  const arcs = forward(lang).slice(0, reached.length);
  const laying = stage === "lay3" || stage === "lay10";
  return (
    <>
      <Scene>
        <PickPlace onPlace={tray.onPlace}>
          <div className="ch-col change-count" ref={box}>
            {stage === "done" ? (
              <div className="ch-row">
                <MathCard>{CARDS.upAll}</MathCard>
                <MathCard delay={0.4}>
                  {T.label.change()[lang]}: {CARDS.jumps}
                </MathCard>
              </div>
            ) : (
              <MoneySource id="kasse" className="ch-kasse" lang={lang} items={pieces(KASSE[lang])} label={T.label.kasse()} disabled={!laying} guide={stage === "lay10" ? "n1000" : "c100"} size={40} />
            )}
            <NumberLine
              view={COUNT_VIEW}
              label={T.label.line()}
              name={tickName(PRICE, NOTE)}
              format={tickText(lang, COUNT_VIEW)}
              labelAt={all}
              onTick={onTick}
              locked={stage !== "tick40" && stage !== "tickNote"}
              decision
              landed={reached}
              marks={sceneMarks(lang)}
              arcs={arcs}
              draw={draw}
              focus={focus}
            />
            <div className="ch-row">
              <MoneyTray id="tray" className="ch-tray" lang={lang} stacks={tray.tray} label={T.label.tray(tray.sum)} accepts={laying} onReturn={tray.onReturn} fly={tray.fly} size={40} />
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions compact>
        {stage === "done" ? (
          <div ref={next} style={{ display: "contents" }}>
            <NextButton onClick={onNext} />
          </div>
        ) : (
          <Hint line={COUNT_HINT[stage]} silent />
        )}
      </Actions>
    </>
  );
}

type SameStage = "tap40" | "tap37" | "ask" | "done";

/** Step 5: backwards from 50 to 37 below the line, then gleich or anders. */
export function SamePart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const [stage, setStage] = useState<SameStage>("tap40");
  const [draw, setDraw] = useState<{ key: number; ids: string[]; onDone?: () => void } | null>(null);
  const actions = useRef<HTMLDivElement>(null);
  // On mount focus goes to the note on the line, where the backward jumps start.
  const [focus] = useLineFocusOnMount(NOTE);
  useHelp(stage === "ask" ? T.same.helpAsk : stage === "done" ? T.shared.next : T.same.help);
  // "ask": focus is still on the locked line, so it moves to SameOrDifferent; "done": SameOrDifferent leaves for Weiter.
  useFocusWhen(stage === "ask", actions, "button");
  useFocusRecovery(actions, "button", stage === "done");

  const onTick = (v: number) => {
    k.cut();
    if (stage === "tap40" && v === ROUND) {
      sfx.place();
      setDraw({ key: 1, ids: ["b1"] });
      setStage("tap37");
      k.say(T.same.hint37);
    } else if (stage === "tap37" && v === PRICE) {
      sfx.place();
      setDraw({ key: 2, ids: ["b2"], onDone: () => setStage("ask") });
      k.say(T.same.ask, { mood: "curious" });
    } else {
      k.react("wrongPick");
      k.say(stage === "tap37" ? T.same.hint37 : T.same.hint, { mood: "thinking" });
    }
  };
  const pick = (choice: "same" | "different") => {
    k.cut();
    if (choice === "same") {
      celebrate(k, "task");
      k.say(T.same.right, { mood: "happy", then: () => k.say(T.shared.next) });
      setStage("done");
    } else {
      k.react("wrongPick");
      k.say(T.same.gentle, { mood: "thinking" });
    }
  };

  const back = stage === "tap40" ? [] : stage === "tap37" ? [arc(lang, "b1", NOTE, ROUND, "below")] : [arc(lang, "b1", NOTE, ROUND, "below"), arc(lang, "b2", ROUND, PRICE, "below")];
  const tapping = stage === "tap40" || stage === "tap37";
  return (
    <>
      <Scene>
        <div className="ch-col change-same">
          <NumberLine
            view={COUNT_VIEW}
            label={T.label.line()}
            name={tickName(PRICE, NOTE)}
            format={tickText(lang, COUNT_VIEW)}
            labelAt={all}
            onTick={onTick}
            locked={!tapping}
            decision
            landed={stage === "tap40" ? [] : stage === "tap37" ? [ROUND] : [ROUND, PRICE]}
            marks={sceneMarks(lang)}
            arcs={[...forward(lang), ...back]}
            draw={draw}
            focus={focus}
          />
          {/* The subtraction stands under the line from the start; the right answer puts the addition beside it. */}
          <div className="ch-row">
            <MathCard>{stage === "done" ? CARDS.minus : CARDS.minusAsk}</MathCard>
            {stage === "done" && <MathCard delay={0.4}>{CARDS.plus}</MathCard>}
          </div>
        </div>
      </Scene>
      <Actions compact>
        <div ref={actions} style={{ display: "contents" }}>
          {stage === "ask" && <SameOrDifferent onPick={pick} size="compact" />}
          {stage === "done" && <NextButton onClick={onNext} />}
        </div>
        {tapping && <Hint line={stage === "tap40" ? T.same.hint : T.same.hint37} silent />}
        {stage === "ask" && <Hint line={T.same.hintAsk} silent />}
      </Actions>
    </>
  );
}

/** Step 6's picture: both ways on the line, nothing to tap. */
export function BothWays() {
  const { lang } = useKitty();
  return (
    <NumberLine
      view={COUNT_VIEW}
      label={T.label.line()}
      name={tickName(PRICE, NOTE)}
      format={tickText(lang, COUNT_VIEW)}
      labelAt={(v) => v === PRICE || v === ROUND || v === NOTE}
      marks={inView(COUNT_VIEW, sceneMarks(lang))}
      arcs={[...forward(lang), arc(lang, "b1", NOTE, ROUND, "below"), arc(lang, "b2", ROUND, PRICE, "below")]}
    />
  );
}
