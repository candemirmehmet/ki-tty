// Practice: normal pay and claim rounds, steep basket, pair, piggy and fewest. A round is drawn once when it starts
// (draws.ts newRound) and kept in state; a language switch keeps its kind and draws (relang) and what she did that
// holds in either money (B2, `Kept`). Each kind's root carries `money-point-round-<kind>`.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  Hint,
  JudgeButtons,
  MoneyPic,
  SameOrDifferent,
  Scene,
  at,
  celebrate,
  fewestPieces,
  money,
  splitAmount,
  stacksTotal,
  useFocusRecovery,
  useHelp,
  useKitty,
  useLangChange,
} from "../../kit/index.ts";
import type { Band, Bi, PracticeSpec } from "../../kit/index.ts";
import { CounterView, PriceTag, useCounter } from "./Counter.tsx";
import { BIG, EMPTY_BOWLS, SMALL, bowlNumbers, bowlsFor, bowlsTotal, pieceCount } from "./counter.ts";
import type { Bowls } from "./counter.ts";
import { KASSE, TEN_COIN, claimTrue, newRound, relang, signAmount, signDecimals } from "./draws.ts";
import type { Draws, Round } from "./draws.ts";
import { usePiggyCheck, usePourCheck } from "./Examples.tsx";
import { DigitRow, FOCUS, STORY, SignAndCard, otherReading, useOnce } from "./parts.tsx";
import { T } from "./text.ts";

/** The PracticeBar's round counter: the story draws its own rounds, so this spec draws nothing it uses. */
export const ROUND_SPEC: PracticeSpec<"n"> = { normal: { n: [0, 9] }, steep: { n: [0, 9] } };

interface RoundProps {
  readonly band: Band;
  readonly bar: ReactNode;
  readonly onDone: () => void;
}

/**
 * What she did in this round that holds in either money (B2): her verdict, her right layings (the pair's slips) and a
 * finished round. They come back laid as the fewest pieces of the new money. Coins she is still laying do not: each
 * language has its own drawn amount and its own coins, so a half-laid 3.50 Franken has no meaning as lira; that laying
 * starts again, empty. A finished basket or piggy round comes back finished (its check hook starts done); one still
 * being picked starts its pick again.
 */
interface Kept {
  verdict?: string;
  slips?: number;
  done?: boolean;
}

export function PracticeRound({ band, bar, onDone }: RoundProps) {
  const k = useKitty();
  const [round, setRound] = useState<Round>(() => newRound(band, k.lang));
  const kept = useRef<Kept>({});
  useLangChange((to) => {
    // A finished round keeps KI-tty's re-said line; otherwise the old part's pending lines go.
    if (!kept.current.done) k.cut();
    setRound((r) => relang(r, to));
  });
  // Keyed by the language: the coins on the counter are the old money. The new part rebuilds from `kept`.
  return <RoundBody key={round.lang} round={round} kept={kept.current} bar={bar} onDone={onDone} />;
}

function RoundBody({ round, kept, bar, onDone }: { round: Round; kept: Kept; bar: ReactNode; onDone: () => void }) {
  const d = round.draws;
  const body =
    d.kind === "pay" || d.kind === "fewest" ? (
      <LayRound d={d} kept={kept} onDone={onDone} />
    ) : d.kind === "claim" ? (
      <ClaimRound d={d} kept={kept} onDone={onDone} />
    ) : d.kind === "pair" ? (
      <PairRound d={d} kept={kept} onDone={onDone} />
    ) : d.kind === "basket" ? (
      <BasketRound d={d} kept={kept} options={round.options ?? []} onDone={onDone} />
    ) : (
      <PiggyRound d={d} kept={kept} options={round.options ?? []} onDone={onDone} />
    );
  return <Frame kind={d.kind} bar={bar} data={d.kind === "pair" ? pairData(d, round.lang) : undefined}>{body}</Frame>;
}

/** The round's root: after a new round or a language switch, focus goes to its first live part, never the page. */
function Frame({ kind, bar, data, children }: { kind: string; bar: ReactNode; data?: Record<string, string>; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.querySelector<HTMLElement>(".pl-piece:not([aria-disabled='true']), button:not(.pl-hint)")?.focus();
  }, []);
  return (
    <>
      <Scene>
        <div ref={root} className={`mp-round money-point-round-${kind}`} {...data}>
          {children}
        </div>
      </Scene>
      <Actions compact>{bar}</Actions>
    </>
  );
}

function pairData(d: Extract<Draws, { kind: "pair" }>, lang: "de" | "tr"): Record<string, string> {
  return { "data-first": String(signAmount(d.a[lang], d.left)), "data-second": String(signAmount(d.a[lang], d.right)) };
}

/** "Over": more money than the tag, or more Franken than its Franken. Said once per overshoot. */
function useOver(): (isOver: boolean, swapped: boolean) => void {
  const k = useKitty();
  const was = useRef(false);
  return (isOver, swapped) => {
    if (isOver && !was.current) k.say(T.pay.over, { queue: swapped });
    was.current = isOver;
  };
}

/** Focus to the Kasse's first coin once the verdict buttons leave. */
function useFocusKasse(open: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) ref.current?.querySelector<HTMLElement>(".mp-source .pl-piece")?.focus();
  }, [open]);
  return ref;
}

// ---------- pay and fewest ----------

function LayRound({ d, kept, onDone }: { d: Extract<Draws, { kind: "pay" | "fewest" }>; kept: Kept; onDone: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const amount = d.amount[lang];
  const kasse = KASSE[d.kind][lang];
  const goal = splitAmount(amount);
  const [done, setDone] = useState(kept.done === true);
  const more = useRef(false);
  const over = useOver();
  useOnce(() => {
    if (!kept.done) k.say(d.kind === "pay" ? T.practice.pay : T.practice.fewest);
  });
  useHelp(done ? T.practice.doneHelp : d.kind === "pay" ? T.practice.payHelp : T.practice.fewestHelp);
  const c = useCounter({
    lang,
    source: "kasse",
    swap: true,
    start: kept.done ? bowlsFor(amount, lang) : undefined,
    onSettle: (b, swapped) => {
      const total = bowlsTotal(b);
      if (total === amount) {
        if (d.kind === "fewest" && pieceCount(b) > fewestPieces(amount, kasse).length) {
          if (!more.current) k.say(T.practice.fewestMore, { queue: swapped });
          more.current = true;
          return;
        }
        setDone(true);
        kept.done = true;
        celebrate(k, "step");
        k.say(d.kind === "pay" ? T.practice.paid : T.practice.fewestDone, { mood: "happy", queue: swapped });
        onDone();
        return;
      }
      more.current = false;
      over(total > amount || stacksTotal(b.franken) > goal.major * 100, swapped);
    },
  });
  return (
    <>
      <CounterView
        c={c}
        lang={lang}
        onPlace={c.place}
        source={{ id: "kasse", label: T.label.kasse, items: kasse.map((piece) => ({ piece })) }}
        tag={<PriceTag lang={lang} amount={amount} lit={done} />}
        locked={done}
        lit={done}
      />
      <Hint line={done ? T.practice.doneHint : T.pay.hint} silent />
    </>
  );
}

// ---------- claim ----------

function ClaimRound({ d, kept, onDone }: { d: Extract<Draws, { kind: "claim" }>; kept: Kept; onDone: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const a = d.a[lang];
  const target = signAmount(a, d.form);
  const other = otherReading(a, d.form);
  const truth = claimTrue(d.form, d.card);
  const [verdict, setVerdict] = useState<"yes" | "no" | null>(kept.verdict === "yes" || kept.verdict === "no" ? kept.verdict : null);
  const [done, setDone] = useState(kept.done === true);
  const lookSaid = useRef(false);
  const over = useOver();
  const box = useFocusKasse(verdict !== null);
  useOnce(() => {
    if (kept.verdict === undefined) k.say(T.practice.claim, { mood: "proud" });
    else if (!kept.done) k.say(T.practice.checkIt);
  });
  // After her verdict the Ja and Nein buttons are gone: the help names the laying for KI-tty's sign.
  useHelp(done ? T.practice.doneHelp : verdict === null ? T.practice.claimHelp : T.practice.checkIt);
  const c = useCounter({
    lang,
    source: "kasse",
    swap: true,
    start: kept.done ? bowlsFor(target, lang) : undefined,
    onSettle: (b, swapped) => {
      const total = bowlsTotal(b);
      if (total === target) {
        setDone(true);
        kept.done = true;
        // Her "no" caught KI-tty's wrong claim: the tumble (B18) is this moment's one sound.
        if (!truth && verdict === "no") k.react("tumble", { item: <MoneyPic lang={lang} piece={TEN_COIN} size={36} /> });
        else celebrate(k, "step");
        const praise = (verdict === "yes") === truth ? () => k.say(T.shared.praise) : undefined;
        k.say(truth ? T.practice.cardRight : T.practice.cardOops, { mood: truth ? "happy" : "confused", queue: swapped, then: praise });
        onDone();
        return;
      }
      if (total === other && !lookSaid.current) {
        lookSaid.current = true;
        k.say(T.practice.lookFive, { queue: swapped });
        return;
      }
      over(total > target || stacksTotal(b.franken) > a * 100, swapped);
    },
  });
  const judge = (id: "yes" | "no") => {
    k.cut();
    setVerdict(id);
    kept.verdict = id;
    if (d.form === "a.5") k.say(T.practice.look5, { then: () => k.say(T.practice.checkIt) });
    else k.say(T.practice.checkIt);
  };
  const shopTag = (minor: number): Bi => T.label.tag(minor, minor);
  return (
    <div ref={box} className="mp-claim-round">
      <div className="mp-claim-top">
        <SignAndCard lang={lang} a={a} form={d.form} card={d.card} />
        {verdict !== null && d.form === "a.5" && (
          // Teacher B01-S2: the sign in digit boxes beside two shop tags, for one look; nothing to tap.
          <div className="mp-look">
            <DigitRow lang={lang} minor={target} decimals={1} label={T.label.sign({ de: money("de", target, { unit: false, decimals: 1 }), tr: money("tr", target, { unit: false, decimals: 1 }) })} mark />
            <DigitRow lang={lang} minor={a * 100 + 50} label={shopTag(a * 100 + 50)} />
            <DigitRow lang={lang} minor={a * 100 + 5} label={shopTag(a * 100 + 5)} />
          </div>
        )}
      </div>
      {verdict === null ? (
        <>
          <JudgeButtons
            size="compact"
            choices={[
              { id: "yes", line: T.practice.yes },
              { id: "no", line: T.practice.no },
            ]}
            onPick={judge}
          />
          <Hint line={T.practice.claimHint} silent />
        </>
      ) : (
        <>
          <CounterView
            c={c}
            lang={lang}
            onPlace={c.place}
            source={{ id: "kasse", label: T.label.kasse, items: KASSE.claim[lang].map((piece) => ({ piece })) }}
            locked={done}
            lit={done}
          />
          <Hint line={done ? T.practice.doneHint : T.practice.checkIt} silent />
        </>
      )}
    </div>
  );
}

// ---------- pair ----------

function Slip({ b }: { b: Bowls }) {
  const { lang } = useKitty();
  const total = bowlsTotal(b);
  const n = bowlNumbers(b);
  return (
    <span className="mp-slip" role="img" aria-label={T.label.slip(total, total)[lang]}>
      {n.major} | {String(n.minor).padStart(2, "0")}
    </span>
  );
}

function PairRound({ d, kept, onDone }: { d: Extract<Draws, { kind: "pair" }>; kept: Kept; onDone: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const a = d.a[lang];
  const values = [signAmount(a, d.left), signAmount(a, d.right)] as const;
  const forms = [d.left, d.right] as const;
  const [verdict, setVerdict] = useState<"same" | "different" | null>(kept.verdict === "same" || kept.verdict === "different" ? kept.verdict : null);
  // Her right layings, laid again in this language's money.
  const [slips, setSlips] = useState<readonly Bowls[]>(() => values.slice(0, kept.slips ?? 0).map((v) => bowlsFor(v, lang)));
  const [done, setDone] = useState(kept.done === true);
  const over = useOver();
  const box = useFocusKasse(verdict !== null);
  useOnce(() => {
    if (kept.verdict === undefined) k.say(T.practice.pair, { mood: "proud" });
    else if (!kept.done) k.say(kept.slips ? T.practice.pairSecond : T.practice.pairCheck);
  });
  // After her verdict the gleich and anders buttons are gone: the help names the amount she lays now.
  useHelp(done ? T.practice.doneHelp : verdict === null ? T.practice.pairHelp : slips.length === 0 ? T.practice.pairCheck : T.practice.pairSecond);
  // At done the counter leaves with the focus in it: focus goes to Nochmal, never to the page.
  useFocusRecovery(STORY, FOCUS.again, done);
  const target = at(values, Math.min(slips.length, 1), "pair value");
  const c = useCounter({
    lang,
    source: "kasse",
    swap: true,
    onSettle: (b, swapped) => {
      const total = bowlsTotal(b);
      if (total === target) {
        // One counter used twice (UX B01-11): the bowls freeze into a slip under the tag, the counter empties.
        if (slips.length === 0) {
          setSlips([b]);
          kept.slips = 1;
          c.reset(EMPTY_BOWLS);
          k.say(T.practice.pairSecond, { queue: swapped });
          return;
        }
        setSlips([at(slips, 0, "first slip"), b]);
        c.reset(EMPTY_BOWLS);
        setDone(true);
        kept.slips = 2;
        kept.done = true;
        celebrate(k, "step");
        const praise = (verdict === "same") === d.same ? () => k.say(T.shared.praise) : undefined;
        k.say(d.same ? T.practice.pairSame : T.practice.pairDiff, { mood: d.same ? "happy" : "confused", queue: swapped, then: praise });
        onDone();
        return;
      }
      over(total > target || stacksTotal(b.franken) > a * 100, swapped);
    },
  });
  const pick = (choice: "same" | "different") => {
    k.cut();
    setVerdict(choice);
    kept.verdict = choice;
    k.say(T.practice.pairCheck);
  };
  return (
    <div ref={box} className="mp-pair-round">
      <div className="mp-pair-tags">
        {values.map((v, i) => (
          <span key={i} className="mp-pair-tag">
            <span className="mp-tag-chip" role="img" aria-label={T.label.tag(v, v)[lang]}>
              {money(lang, v, { decimals: signDecimals(at(forms, i, "pair form")) })}
            </span>
            {slips[i] && <Slip b={slips[i]} />}
          </span>
        ))}
      </div>
      {verdict === null ? (
        <SameOrDifferent onPick={pick} size="compact" />
      ) : (
        !done && (
          <>
            <CounterView c={c} lang={lang} onPlace={c.place} source={{ id: "kasse", label: T.label.kasse, items: KASSE.pair[lang].map((piece) => ({ piece })) }} />
            <Hint line={T.pay.hint} silent />
          </>
        )
      )}
      {done && <Hint line={T.practice.doneHint} silent />}
    </div>
  );
}

// ---------- basket and piggy ----------

const ALL = { de: [...BIG.de, ...SMALL.de], tr: [...BIG.tr, ...SMALL.tr] } as const;

function BasketRound({ d, kept, options, onDone }: { d: Extract<Draws, { kind: "basket" }>; kept: Kept; options: readonly number[]; onDone: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const x = d.x[lang];
  const y = d.y[lang];
  useOnce(() => {
    if (!kept.done) k.say(T.practice.basket);
  });
  const check = usePourCheck({
    plates: [
      { id: "x", pieces: fewestPieces(x, ALL[lang]) },
      { id: "y", pieces: fewestPieces(y, ALL[lang]) },
    ],
    total: x + y,
    options,
    help: T.examples.ex1Help,
    right: T.examples.ex1Right,
    done: kept.done === true,
    onDone: () => {
      kept.done = true;
      onDone();
    },
  });
  // A right pick takes the tag row away with the pressed tag: focus goes to Nochmal.
  useFocusRecovery(STORY, FOCUS.again, check.done);
  return (
    <>
      {check.scene}
      <div className="mp-round-choices">{check.done ? <Hint line={T.practice.doneHint} silent /> : check.actions}</div>
    </>
  );
}

function PiggyRound({ d, kept, options, onDone }: { d: Extract<Draws, { kind: "piggy" }>; kept: Kept; options: readonly number[]; onDone: () => void }) {
  const k = useKitty();
  useOnce(() => {
    if (!kept.done) k.say(T.examples.ex2Scene);
  });
  const check = usePiggyCheck({
    amount: d.amount[k.lang],
    options,
    help: T.examples.ex2Help,
    right: T.practice.piggyRight,
    done: kept.done === true,
    onDone: () => {
      kept.done = true;
      onDone();
    },
  });
  useFocusRecovery(STORY, FOCUS.again, check.done);
  return (
    <>
      {check.scene}
      <div className="mp-round-choices">{check.done ? <Hint line={T.practice.doneHint} silent /> : check.actions}</div>
    </>
  );
}
