// Steps 1 to 7 of money-point. Each step builds its own screen on mount (keyed by the step's visit), so a dot jump or a
// resume opens it fresh (Review Focus 3).
import { useEffect, useRef, useState } from "react";
import {
  Actions,
  Decision,
  Hint,
  JudgeButtons,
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
  Txt,
  WhyChooser,
  at,
  celebrate,
  money,
  moneyWords,
  numberLine,
  pieceFromKey,
  pieceKey,
  sfx,
  shuffle,
  splitAmount,
  stacksOf,
  stacksTotal,
  useFocusRecovery,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { MoneyPiece } from "../../kit/index.ts";
import { GoodSvg, PlateMoney, PiggySvg, ShopSvg, StandSvg } from "./art.tsx";
import { CounterView, PriceTag, tagParts, useCounter } from "./Counter.tsx";
import { bowlNumbers, swapOnce } from "./counter.ts";
import { PLATES, PURSE, SIGN_A, TAG, TEN_COIN, plateAmount, tenOptions, tenPiece } from "./draws.ts";
import type { PlateId } from "./draws.ts";
import { DigitRow, FOCUS, STORY, SignAndCard, useFocusTo, useOnce } from "./parts.tsx";
import { T } from "./text.ts";

const both = (f: (lang: "de" | "tr") => string) => ({ de: f("de"), tr: f("tr") });

// ---------- Step 1 ----------

export function IntroStep({ onStart }: { onStart: () => void }) {
  const k = useKitty();
  useOnce(() => k.say(T.intro.intro, { mood: "curious", then: () => k.say(T.intro.wonder) }));
  return (
    <>
      <Scene>
        <div className="mp-intro">
          <ShopSvg lang={k.lang} width={300} />
          <div className="mp-intro-goods">
            <GoodSvg good={k.lang === "de" ? "gipfeli" : "water"} size={96} />
            <PriceTag lang={k.lang} amount={TAG[k.lang]} />
          </div>
        </div>
      </Scene>
      <Actions>
        <StartButton
          onClick={() => {
            sfx.meow();
            onStart();
          }}
        />
      </Actions>
    </>
  );
}

// ---------- Step 2 ----------

export function PayStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const tag = splitAmount(TAG[lang]);
  const [order] = useState(() => shuffle(PURSE[lang].map((it) => pieceKey(it.piece))));
  const [done, setDone] = useState(false);
  const over = useRef(false);
  const c = useCounter({
    lang,
    source: "purse",
    purse: stacksOf(PURSE[lang].flatMap((it) => Array.from({ length: it.n }, () => it.piece))),
    swap: false,
    onSettle: (b) => {
      const { major, minor } = bowlNumbers(b);
      if (major === tag.major && minor === tag.minor) {
        setDone(true);
        celebrate(k, "step");
        k.say(T.pay.right, { mood: "happy", then: () => k.say(T.pay.see) });
        return;
      }
      const isOver = major > tag.major || minor > tag.minor;
      if (isOver && !over.current) k.say(T.pay.over);
      over.current = isOver;
    },
  });
  useHelp(done ? T.shared.next : null);
  const items = order.map((key) => ({ piece: pieceFromKey(key) as MoneyPiece, n: c.purse?.[key] ?? 0 }));
  return (
    <>
      <Scene>
        <CounterView
          c={c}
          lang={lang}
          onPlace={c.place}
          source={{ id: "purse", label: T.label.purse, items, guide: lang === "de" ? "c10" : "c25" }}
          tag={<PriceTag lang={lang} amount={TAG[lang]} lit={done} />}
          locked={done}
          lit={done}
        />
      </Scene>
      <Actions>{done ? <NextButton quiet onClick={onNext} /> : <Hint line={T.pay.hint} />}</Actions>
    </>
  );
}

// ---------- Step 3 ----------

export function TenStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const [part, setPart] = useState<"fill" | "choice" | "done">("fill");
  const [options, setOptions] = useState<readonly number[]>([]);
  const c = useCounter({
    lang,
    source: "piggy",
    purse: { [pieceKey(TEN_COIN)]: 10 },
    swap: false,
    onSettle: (b) => {
      const total = stacksTotal(b.rappen);
      if (total < 100) {
        if (total > 0) k.say(numberLine(total));
        return;
      }
      setOptions(tenOptions());
      setPart("choice");
      k.say(numberLine(100), { then: () => k.say(T.ten.ask, { mood: "thinking" }) });
    },
  });
  useHelp(part === "choice" ? T.ten.askHelp : part === "done" ? T.shared.next : null);
  // The tenth coin empties the Kässeli and its stack leaves: focus goes to the first tag (UX C3), never to the page.
  useFocusRecovery(STORY, FOCUS.choice, part === "choice");

  const pick = (n: number) => {
    k.cut();
    if (n === 100) {
      setPart("done");
      const next = swapOnce(c.bowls, lang);
      if (next) c.show(next, undefined, "c100");
      celebrate(k, "step");
      k.say(T.ten.right, { mood: "happy", then: () => k.say(T.ten.tag) });
      return;
    }
    k.react("wrongPick");
    k.say(T.ten.gentle[n as 10 | 50 | 500 | 1000], { then: () => k.say(T.shared.again) });
  };

  const left = c.purse?.[pieceKey(TEN_COIN)] ?? 0;
  return (
    <>
      <Scene>
        <CounterView
          c={c}
          lang={lang}
          onPlace={c.place}
          top={
            <div className="mp-piggy-row">
              <PiggySvg size={80} />
            </div>
          }
          source={part === "fill" ? { id: "piggy", label: T.label.piggyBox, items: [{ piece: TEN_COIN, n: left }], guide: pieceKey(TEN_COIN) } : null}
          tag={part === "done" ? <PriceTag lang={lang} amount={100} lit /> : null}
          accepts={{ franken: false, rappen: true }}
          locked={part !== "fill"}
          lit={part === "done"}
        />
      </Scene>
      <Actions>
        {part === "fill" && <Hint line={T.ten.hint} />}
        {part === "choice" && (
          <>
            <NumberChoices
              options={options}
              onPick={pick}
              text={(n) => both((l) => moneyWords(l, n))}
              pic={(n) => <MoneyPic lang={lang} piece={tenPiece(n)} size={36} />}
              label={T.label.tags}
              size={64}
            />
            <Hint line={T.ten.choiceHint} />
          </>
        )}
        {part === "done" && <NextButton quiet onClick={onNext} />}
      </Actions>
    </>
  );
}

// ---------- Step 4 ----------

/** The tag text with its 0 marked, so the 0 of 2.05 and 2.50 can pulse in turn. */
function TagText({ text, zero }: { text: string; zero: boolean }) {
  if (!zero) return <>{text}</>;
  const at = text.lastIndexOf("0");
  return (
    <>
      {text.slice(0, at)}
      <span className="mp-zero">0</span>
      {text.slice(at + 1)}
    </>
  );
}

/** Step 4's plate and tag order, drawn once per visit: the step remounts on a language switch, and a new shuffle then
 *  would move the plates under her eyes (K1). */
export interface TagsOrder {
  readonly plates: readonly PlateId[];
  readonly tags: readonly PlateId[];
}
export const drawTagsOrder = (): TagsOrder => ({ plates: shuffle(PLATES.de.map((p) => p.id)), tags: shuffle(PLATES.de.map((p) => p.id)) });

export function TagsStep({ order, onNext }: { order: TagsOrder; onNext: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const plates = order.plates.map((id) => PLATES[lang].find((p) => p.id === id)!);
  const tags = order.tags;
  const [placed, setPlaced] = useState<readonly PlateId[]>([]);
  const done = placed.length === 3;
  useHelp(done ? T.shared.next : null);
  const focusTo = useFocusTo();
  const amountOf = (id: PlateId) => plateAmount(PLATES[lang].find((p) => p.id === id)!);

  const onPlace = (pieceId: string, spotId: string): boolean | void => {
    const tag = pieceId.replace("tag:", "") as PlateId;
    const plate = spotId.replace("plate:", "") as PlateId;
    if (!spotId.startsWith("plate:") || placed.includes(plate)) return undefined;
    k.cut();
    if (tag !== plate) {
      k.say(T.tags.gentle);
      return false;
    }
    const next = [...placed, plate];
    setPlaced(next);
    // The placed tag leaves the row: focus goes to the next loose tag, at the end to Weiter.
    focusTo(next.length === 3 ? FOCUS.big : ".mp-loose .pl-piece");
    if (next.length === 3) {
      celebrate(k, "step");
      k.say(T.tags.right, { mood: "happy", then: () => k.say(T.tags.zero, { then: () => k.say(T.tags.two) }) });
    }
    return true;
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <Decision className="pl-decision mp-plates">
            {plates.map((p) => {
              const amount = plateAmount(p);
              const has = placed.includes(p.id);
              return (
                <Spot key={p.id} id={`plate:${p.id}`} label={T.label.plate(amount, amount)} accepts={!has} unmarked className="mp-plate-spot">
                  <PlateMoney lang={lang} pieces={p.pieces} />
                  {has && (
                    <span className="mp-tag-chip" data-pulse={done && p.id !== "c" ? (k.calm ? "calm" : p.id) : undefined}>
                      <TagText text={money(lang, amount)} zero={done && p.id !== "c"} />
                    </span>
                  )}
                </Spot>
              );
            })}
          </Decision>
          <div className="mp-loose">
            {tags
              .filter((id) => !placed.includes(id))
              .map((id) => (
                <Piece key={id} id={`tag:${id}`} label={T.label.tag(amountOf(id), amountOf(id))}>
                  <span className="mp-tag-chip">{money(lang, amountOf(id))}</span>
                </Piece>
              ))}
          </div>
        </PickPlace>
      </Scene>
      <Actions>{done ? <NextButton quiet onClick={onNext} /> : <Hint line={T.tags.hint} />}</Actions>
    </>
  );
}

// ---------- Step 5 ----------

/** Step 5's verdict order, drawn once per visit: the step remounts on a language switch, and a new draw then would
 *  swap the two buttons under her eyes (K1). */
export const drawClaimOrder = (): readonly number[] => shuffle([0, 1]);

export function ClaimStep({ order: judgeOrder, onNext }: { order: readonly number[]; onNext: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const a = SIGN_A[lang];
  const [verdict, setVerdict] = useState<"yes" | "no" | null>(null);
  const [found, setFound] = useState(false);
  const [order] = useState(() => shuffle([50, 5] as const));
  const checks = useRef<HTMLDivElement>(null);
  const signLabel = (decimals: 1 | 2) =>
    T.label.sign({
      de: money("de", SIGN_A.de * 100 + 50, { unit: false, decimals }),
      tr: money("tr", SIGN_A.tr * 100 + 50, { unit: false, decimals }),
    });
  useHelp(verdict === null ? null : found ? T.shared.next : T.claim.checkHelp);
  // The verdict buttons leave: focus goes to the first check tag (UX C3), never to the page.
  useEffect(() => {
    if (verdict !== null) checks.current?.querySelector<HTMLElement>("button")?.focus();
  }, [verdict === null]); // eslint-disable-line react-hooks/exhaustive-deps -- runs when the verdict buttons leave, not on each verdict value

  const judge = (id: "yes" | "no") => {
    k.cut();
    setVerdict(id);
    k.say(T.claim.check);
  };
  const check = (rp: 5 | 50) => {
    k.cut();
    if (found) return;
    sfx.tap();
    if (rp === 5) {
      k.react("wrongPick");
      k.say(T.claim.checkGentle);
      return;
    }
    setFound(true);
    // Her "no" caught KI-tty's claim: the tumble (B18) is this moment's one sound; otherwise her find celebrates.
    if (verdict === "no") k.react("tumble", { item: <MoneyPic lang={lang} piece={TEN_COIN} size={36} /> });
    else celebrate(k, "step");
    k.say(T.claim.oops, {
      mood: "confused",
      then: () => k.say(T.claim.thanks, { then: () => k.say(verdict === "no" ? T.shared.praise : T.claim.together, { then: () => k.say(T.claim.fix) }) }),
    });
  };

  return (
    <>
      <Scene>
        <div className="mp-claim">
          {verdict === null ? (
            <StandSvg>
              <SignAndCard lang={lang} a={a} form="a.5" card={5} />
            </StandSvg>
          ) : (
            <>
              <div className="mp-check-sign">
                {found ? (
                  <DigitRow lang={lang} minor={a * 100 + 50} label={signLabel(2)} />
                ) : (
                  <DigitRow lang={lang} minor={a * 100 + 50} decimals={1} label={signLabel(1)} />
                )}
                <SignAndCard lang={lang} a={a} form="a.5" card={found ? 50 : 5} fixed={found} noSign />
              </div>
              <Decision className="pl-decision mp-checks">
                <div ref={checks} className="mp-checks-in">
                  {order.map((rp) => {
                    const amount = a * 100 + rp;
                    return (
                      <TapButton
                        key={rp}
                        quiet
                        className="mp-check"
                        data-glow={found && rp === 50 ? "" : undefined}
                        aria-label={T.label.tag(amount, amount)[lang]}
                        onClick={() => check(rp)}
                      >
                        <DigitRow lang={lang} minor={amount} label={T.label.tag(amount, amount)} />
                        <PlateMoney lang={lang} pieces={PLATE5[lang](rp)} size={30} />
                      </TapButton>
                    );
                  })}
                </div>
              </Decision>
            </>
          )}
        </div>
      </Scene>
      <Actions>
        {verdict === null && (
          <>
            <JudgeButtons
              size="compact"
              order={judgeOrder}
              choices={[
                { id: "yes", line: T.claim.yes },
                { id: "no", line: T.claim.no },
              ]}
              onPick={judge}
            />
            <Hint line={T.claim.hint} />
          </>
        )}
        {verdict !== null && !found && <Hint line={T.claim.checkHint} />}
        {found && <NextButton quiet onClick={onNext} />}
      </Actions>
    </>
  );
}

const P = (key: string) => pieceFromKey(key) as MoneyPiece;
/** The plate under a check tag: 3 Franken (13 lira) and 50 or 5 Rappen. */
const PLATE5 = {
  de: (rp: 5 | 50) => [P("c200"), P("c100"), P(`c${rp}`)],
  tr: (rp: 5 | 50) => [P("n1000"), P("c100"), P("c100"), P("c100"), P(`c${rp}`)],
} as const;

// ---------- Step 6 ----------

const REASONS = [
  { id: "a", text: T.whyA },
  { id: "b", text: T.whyB },
  { id: "c", text: T.whyC },
];

export function WhyStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const a = SIGN_A[lang];
  const [done, setDone] = useState(false);
  const [showC, setShowC] = useState(false);
  useHelp(done ? T.shared.next : null);
  // The reason cards leave with the right one: focus goes to Weiter.
  useFocusRecovery(STORY, FOCUS.big, done);
  const why = (id: string) => {
    k.cut();
    setShowC(false);
    if (id === "a") {
      setDone(true);
      k.react("cheer");
      k.say(T.why.right, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    if (id === "c") setShowC(true);
    k.say(id === "b" ? T.why.gentleB : T.why.gentleC, { then: () => k.say(T.why.whyOnce) });
  };
  return (
    <>
      <Scene>
        <div className="mp-why">
          <SignAndCard lang={lang} a={a} form="a.50" />
          <PlateMoney lang={lang} pieces={PLATE5[lang](50)} size={32} />
          {showC && (
            <span className="mp-small-tags">
              <span className="mp-tag-chip">{money(lang, plateAmount(at(PLATES[lang], 1, "plate")))}</span>
              <span className="mp-tag-chip">{money(lang, plateAmount(at(PLATES[lang], 0, "plate")))}</span>
            </span>
          )}
        </div>
      </Scene>
      <Actions>
        {done ? (
          <NextButton quiet onClick={onNext} />
        ) : (
          <>
            <WhyChooser reasons={REASONS} onPick={why} right="a" />
            <Hint line={T.why.hint} />
          </>
        )}
      </Actions>
    </>
  );
}

// ---------- Step 7 ----------

export function IdeaStep({ onMore, onPractise }: { onMore: () => void; onPractise: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const amount = SIGN_A[lang] * 100 + 50;
  // Turkish keeps "TL" after both halves, so "kuruş" stands under ",50" alone.
  const t = tagParts(lang, amount);
  return (
    <>
      <Scene>
        <div className="mp-idea">
          <div className="mp-idea-tag" role="img" aria-label={T.label.tag(amount, amount)[lang]}>
            <span className="mp-idea-part">
              <b>{t.major}</b>
              <small>
                <Txt line={T.label.franken} />
              </small>
            </span>
            <span className="mp-idea-part">
              <b>{t.minor}</b>
              <small>
                <Txt line={T.label.rappen} />
              </small>
            </span>
            {t.unit && (
              <span className="mp-idea-part mp-idea-unit">
                <b>{t.unit}</b>
                <small>&nbsp;</small>
              </span>
            )}
          </div>
          <div className="mp-idea-ten" aria-hidden="true">
            <span className="mp-idea-coins">
              {Array.from({ length: 10 }, (_, i) => (
                <MoneyPic key={i} lang={lang} piece={TEN_COIN} size={26} />
              ))}
            </span>
            <b>=</b>
            <MoneyPic lang={lang} piece={P("c100")} size={44} caption />
          </div>
        </div>
      </Scene>
      <Actions>
        <MoreExamples line={T.idea.more} onClick={onMore} guide />
        <PractiseButton onClick={onPractise} />
        <Hint line={T.idea.hint} />
      </Actions>
    </>
  );
}
