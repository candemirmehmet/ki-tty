// Practice: a customer pays with a note, she counts up from the price to the note on the number line, the change for
// each jump appears in the tray by itself. Some rounds carry KI-tty's slip with her quick answer for her to judge first.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Actions,
  Hint,
  JudgeButtons,
  KIT,
  MoneyTray,
  NumberChoices,
  NumberLine,
  Person,
  PracticeBar,
  Scene,
  at as atIdx,
  celebrate,
  money,
  moneyWords,
  sfx,
  stacksTotal,
  useHelp,
  useKitty,
  useLangChange,
} from "../../kit/index.ts";
import type { RefObject } from "react";
import type { Band, Bi, NlArc, NlMark, NlView, Practice } from "../../kit/index.ts";
import { BagSvg, NotePic, Slip, Tagged } from "./art.tsx";
import { atOf, drawRound, land, relang, slipOf, totalOptions } from "./draws.ts";
import type { RoundState } from "./draws.ts";
import { hintFor, jumpName, jumpText, lineFor, openers, skipsToNote, standAt, stops, viewFor } from "./jumps.ts";
import { inView, tickName, tickText } from "./look.ts";
import { focusIn, useFocusWhen } from "./parts.tsx";
import { T } from "./text.ts";
import type { Customer } from "./text.ts";

const CUSTOMERS: readonly Customer[] = ["papa", "mama", "babaanne"];

/** The practice step: owns the round's start, so a band switch starts solo; a language switch is the round's own (`relang`). */
export function ChangePractice({ band: kept, onBack }: { band: RefObject<Band>; onBack: () => void }) {
  const k = useKitty();
  const [st, setSt] = useState(() => ({ rs: drawRound(kept.current, k.lang, null, true), round: 0 }));
  const bar = useRef<HTMLDivElement>(null);
  /** A round with no image in the other money starts again there (see `relang`): it remounts and says its opener. */
  const restart = (rs: RoundState) => {
    k.cut();
    setSt((p) => ({ rs, round: p.round + 1 }));
  };
  /** The round went on in place in the other money: the bar's numbers and the next draw's `previous` follow it. */
  const relanged = (rs: RoundState) => setSt((p) => ({ ...p, rs }));

  const { round } = st.rs;
  const practice: Practice<"price" | "note"> = {
    nums: { price: round.price, note: round.note },
    band: round.band,
    round: st.round,
    next: (band) => {
      k.cut();
      if (band) kept.current = band;
      setSt((p) => {
        const b = band ?? p.rs.round.band;
        return { rs: drawRound(b, k.lang, p.rs.round, b !== p.rs.round.band), round: p.round + 1 };
      });
    },
  };
  return (
    <>
      <PracticeRound key={st.round} start={st.rs} bar={bar} onRestart={restart} onRelang={relanged} />
      <Actions compact>
        <div ref={bar} style={{ display: "contents" }}>
          <PracticeBar practice={practice} back={{ label: KIT.back, onClick: onBack }} />
        </div>
      </Actions>
    </>
  );
}

type Phase = "judge" | "count" | "total" | "done";
type Show = { key: number; ids: string[]; onDone: () => void } | null;

function PracticeRound({
  start,
  bar,
  onRestart,
  onRelang,
}: {
  start: RoundState;
  bar: RefObject<HTMLDivElement | null>;
  onRestart: (rs: RoundState) => void;
  onRelang: (rs: RoundState) => void;
}) {
  const k = useKitty();
  const [s, setS] = useState(start);
  // The round in play, read by a landing's end when a language switch came during its arc.
  const now = useRef(s);
  now.current = s;
  const { round } = s;
  const { price, note, band, lang, claim } = round;
  const answer = note - price;
  const op = openers(price, lang);
  const [phase, setPhase] = useState<Phase>(claim ? "judge" : "count");
  const [view, setView] = useState<NlView>(() => viewFor(price, atIdx(stops(price, note, band, lang), 0, "first stop"), band, lang));
  const [zoom, setZoom] = useState<{ key: number; from: NlView; onDone: () => void } | null>(null);
  const [draw, setDraw] = useState<Show>(null);
  const [focus, setFocus] = useState<{ key: number; v: number } | null>(null);
  const [fly, setFly] = useState<{ key: number } | null>(null);
  const [options, setOptions] = useState<readonly number[]>([]);
  const verdict = useRef<"yes" | "no" | null>(null);
  const keys = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const at = atOf(s);

  // One line at the start (the walk's leave check counts it), and focus into the round, never left on the bar.
  useEffect(() => {
    if (claim) {
      k.say(T.practice.claim, { mood: "proud" });
      focusIn(box, ".pl-decision button");
    } else {
      k.say(T.practice[op.scene], { mood: "curious" });
      setFocus({ key: ++keys.current, v: view.from });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opener and first focus

  const help: Bi = phase === "judge" ? T.practice.helpJudge : phase === "count" ? T.practice[op.help] : phase === "total" ? T.practice.helpTotal : T.practice.done;
  useHelp(help);
  useFocusWhen(phase === "total", box, ".ch-answer button");
  // A finished round: the options (plain) or the line (claim) are no longer live, so focus goes to Nochmal.
  useLayoutEffect(() => {
    if (phase === "done") bar.current?.querySelector<HTMLElement>(".pl-practice .pl-big")?.focus();
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps -- `bar` is a ref: only the phase decides
  const hint: Bi =
    phase === "judge"
      ? T.practice.hintJudge
      : phase === "count"
        ? T.practice[at === price ? op.hint : hintFor(standAt(at, note, band, lang), lang)]
        : phase === "total"
          ? T.practice.hintTotal
          : T.practice.done;

  const judge = (id: "yes" | "no") => {
    k.cut();
    verdict.current = id;
    setPhase("count");
    k.say(T.practice[op.check]);
    setFocus({ key: ++keys.current, v: view.from });
  };

  // A language switch keeps her round (B2): the same jumps in the other money, her phase, verdict and options.
  useLangChange((to) => {
    const ns = relang(s, to);
    const f = (v: number) => (to === "tr" ? v * 10 : v / 10);
    // Not the times-ten image (a new draw, or the kept round that is not its image): the round starts again.
    if (ns.round.price !== f(s.round.price) || ns.round.note !== f(s.round.note) || ns.reached.length !== s.reached.length) {
      onRestart(ns);
      return;
    }
    const r = ns.round;
    const stand = [...ns.reached].reverse().find((v) => v < r.note) ?? r.price;
    setS(ns);
    onRelang(ns);
    setOptions((o) => o.map(f));
    setView(viewFor(r.band === "normal" ? r.price : stand, stops(stand, r.note, r.band, to)[0] ?? r.note, r.band, to));
  });

  const atNote = () => {
    const rs = now.current;
    if (rs.round.claim === null) {
      sfx.group();
      setOptions(totalOptions(rs.round));
      setPhase("total");
      k.say(T.practice.total, { mood: "curious" });
      return;
    }
    setPhase("done");
    const matched = (verdict.current === "yes") === rs.right;
    const result = rs.right ? T.practice.claimRight : T.practice.claimWrong;
    const done = () => k.say(T.practice.done);
    const tell = () => k.say(result, { mood: rs.right ? "proud" : "confused", then: done });
    // The jumps show KI-tty's slip was wrong (B18): the tumble, with its own sound, and no task chord beside it.
    if (!rs.right) k.react("tumble");
    if (matched) {
      if (rs.right) celebrate(k, "task");
      k.say(T.shared.looked, { mood: "happy", then: tell });
    } else tell();
  };

  const onTick = (v: number) => {
    k.cut();
    if (phase !== "count") return;
    if (v <= at) {
      k.react("wrongPick");
      k.say(T.practice.back, { mood: "thinking" });
      return;
    }
    if (skipsToNote(s.reached.length, v, note)) {
      // One jump to the note would carry the whole change on its arc: a stop short of it comes first.
      k.react("wrongPick");
      k.say(T.practice[op.big], { mood: "thinking" });
      return;
    }
    sfx.place();
    const ns = land(s, v);
    setS(ns);
    setFly({ key: ++keys.current });
    const from = view;
    const after = () => {
      if (v === note) return atNote();
      if (band === "steep") {
        const nv = viewFor(v, atIdx(stops(v, note, band, lang), 0, "next stop"), band, lang);
        setView(nv);
        setZoom({ key: ++keys.current, from, onDone: () => setFocus({ key: ++keys.current, v: nv.from }) });
      }
    };
    setDraw({ key: ++keys.current, ids: [`j${ns.reached.length}`], onDone: after });
    if (v !== note) k.say(T.practice[lineFor(standAt(v, note, band, lang), lang)], { mood: "happy" });
  };

  const pick = (n: number) => {
    k.cut();
    if (n === answer) {
      celebrate(k, "task");
      setPhase("done");
      k.say(T.practice.right, { mood: "proud", then: () => k.say(T.practice.done) });
    } else {
      k.react("wrongPick");
      k.say(T.practice.gentle, { mood: "thinking" });
    }
  };

  // Every jump so far; the ones of earlier views (steep) sit in the trail above the line.
  const jumps: NlArc[] = s.reached.map((to, i) => {
    const from = i === 0 ? price : atIdx(s.reached, i - 1, "reached");
    return { id: `j${i + 1}`, from, to, text: jumpText(lang, to - from), name: jumpName(to - from) };
  });
  const shown = jumps.filter((a) => a.from >= view.from && a.to <= view.to);
  const trail = jumps.filter((a) => !shown.includes(a));
  const marks: NlMark[] = [
    { id: "price", at: price, kind: "pin", label: T.label.pin(price), pic: <Tagged pic={<BagSvg size={30} />} tag={money(lang, price, { trWhole: true })} /> },
    { id: "note", at: note, kind: "flag", label: T.label.flag(note), pic: <NotePic lang={lang} value={note} size={34} /> },
  ];
  const who = atIdx(CUSTOMERS, Math.floor(price / 5) % CUSTOMERS.length, "customer");
  const slip = claim === null ? null : s.right ? answer : slipOf(round, claim);
  const sum = stacksTotal(s.tray);
  return (
    <Scene>
      <div ref={box} className={`ch-col change-round change-round-${band} change-round-${claim ? "claim" : "plain"}`}>
        <div className="ch-row" data-nowrap>
          <span role="img" aria-label={T.label.bag(who)[lang]}>
            <Person who={who} size={44} />
          </span>
          {slip !== null && (
            <span role="img" aria-label={T.label.slip(slip)[lang]}>
              <Slip text={money(lang, slip, { trWhole: true })} />
            </span>
          )}
          <MoneyTray id="ptray" className="ch-tray" lang={lang} stacks={s.tray} label={T.label.tray(sum)} still fly={fly} size={36} />
          {phase === "done" && (
            <span className="ch-card">
              {T.label.change()[lang]}: {money(lang, answer, { trWhole: true })}
            </span>
          )}
        </div>
        <NumberLine
          view={view}
          label={T.label.line()}
          name={tickName(price, note)}
          format={tickText(lang, view)}
          labelAt={() => true}
          onTick={onTick}
          locked={phase !== "count"}
          decision
          landed={s.reached}
          marks={inView(view, marks)}
          arcs={shown}
          trail={trail}
          draw={draw}
          zoom={zoom}
          focus={focus}
        />
        <div className="ch-row ch-answer">
          {phase === "judge" && (
            <JudgeButtons
              choices={[
                { id: "yes", line: T.practice.yes },
                { id: "no", line: T.practice.no },
              ]}
              onPick={judge}
              size="compact"
            />
          )}
          {phase === "total" && (
            <NumberChoices
              options={options}
              onPick={pick}
              text={(n) => money(lang, n, { trWhole: true })}
              say={(n) => ({ de: moneyWords("de", n), tr: moneyWords("tr", n) })}
              label={T.label.change()}
              size={56}
            />
          )}
          <Hint line={hint} silent />
        </div>
      </div>
    </Scene>
  );
}
