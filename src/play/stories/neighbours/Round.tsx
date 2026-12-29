// Practice: plus or minus with new numbers, done by her in the houses like the worked sums. X01 adds the money
// street, "Nur im Kopf" and KI-tty's claims: Würfel, Geld and Nur im Kopf change the view of the same round; only
// + / − and the bar start a new one.
import { useEffect, useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  JudgeButtons,
  NextButton,
  PawSvg,
  PickPlace,
  PracticeBar,
  Scene,
  TapButton,
  Txt,
  claimRound,
  drawNumbers,
  focusLost,
  kittyRight,
  price,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Band, Bi, Practice } from "../../kit/index.ts";
import { pick, soundsOf } from "../../kit/index.ts";
import { LOOK, ModeIcon, MoneyAt } from "./art.tsx";
import type { StreetKind } from "./lines.ts";
import { MINUS, PLUS, digits, drawMoney, makeSum } from "./logic.ts";
import type { Op } from "./logic.ts";
import { FIXED, cardShown, slipFor } from "./money.ts";
import { Street, Written } from "./Street.tsx";
import { T, join } from "./text.ts";
import { Worker } from "./Worker.tsx";

type Fixed = keyof typeof FIXED;

/** One practice round, drawn once when it starts. */
export interface RoundCfg {
  readonly a: number;
  readonly b: number;
  readonly op: Op;
  readonly band: Band;
  readonly round: number;
  /** The first Geld minus round of a visit in each band: KI-tty's fixed claim. */
  readonly fixed: Fixed | null;
  /** The money street's first look (M2) comes before the claim. */
  readonly look: boolean;
  /** KI-tty's card, in units of 10 Rappen; null for a round without her claim. */
  readonly card: number | null;
}

export interface NbPractice {
  readonly op: Op;
  readonly street: StreetKind;
  readonly head: boolean;
  readonly cfg: RoundCfg | null;
  /** For the kit's PracticeBar: Nochmal and Steiler. */
  readonly p: Practice<"a" | "b">;
  /** A fresh practice visit: the fixed rounds and the first-exchange line come again. */
  enter(): void;
  choose(op: Op): void;
  setStreet(street: StreetKind): void;
  toggleHead(): void;
  /** True once per visit, at the first exchange in the money street. */
  firstOpen(): boolean;
  /** KI-tty's card of this round was dropped (the round was seen as blocks): a restart opens at the work, without it. */
  cardDropped(round: number): boolean;
  dropCard(round: number): void;
}

interface PState {
  readonly op: Op;
  readonly street: StreetKind;
  readonly head: boolean;
  readonly band: Band;
  readonly cfg: RoundCfg | null;
}

export function useNbPractice(): NbPractice {
  const k = useKitty();
  // Its own draws, not the kit's usePractice: the spec depends on the street, and the fixed rounds and cards are per round.
  const [st, setSt] = useState<PState>({ op: "+", street: "blocks", head: false, band: "normal", cfg: null });
  const ref = useRef(st);
  ref.current = st;
  const seen = useRef({ normal: false, steep: false, look: false, swap: false });
  const dropped = useRef<number | null>(null);

  const put = (next: PState) => {
    ref.current = next;
    setSt(next);
  };

  const start = (band: Band, over: Partial<PState> = {}) => {
    const cur = { ...ref.current, ...over, band };
    const prev = cur.cfg ? { a: cur.cfg.a, b: cur.cfg.b } : null;
    const base = { op: cur.op, band, round: (cur.cfg?.round ?? 0) + 1 };
    const money = cur.street === "money" && !cur.head;
    if (money && cur.op === "−" && !seen.current[band]) {
      const f = FIXED[band];
      seen.current[band] = true;
      const look = !seen.current.look;
      seen.current.look = true;
      put({ ...cur, cfg: { ...base, a: f.a, b: f.b, fixed: band, look, card: f.card } });
      return;
    }
    const spec = cur.op === "+" ? PLUS : MINUS;
    const n = cur.street === "money" ? drawMoney(cur.op, band, prev) : drawNumbers(spec[band], (d) => spec.where?.(d, band) ?? true, prev);
    // Minus keeps the bigger amount in the houses.
    const a = cur.op === "+" ? n.a : Math.max(n.a, n.b);
    const b = cur.op === "+" ? n.b : Math.min(n.a, n.b);
    let card: number | null = null;
    if (money && claimRound()) {
      const right = cur.op === "+" ? a + b : a - b;
      // The owner table (D-X6): right half the time.
      const c = kittyRight(0.5) ? right : slipFor(a, b, cur.op === "+" ? "+" : "-");
      card = c !== null && cardShown(c, right, false) ? c : null;
    }
    put({ ...cur, cfg: { ...base, a, b, fixed: null, look: false, card } });
  };

  const cfg = st.cfg;
  return {
    op: st.op,
    street: st.street,
    head: st.head,
    cfg,
    p: {
      nums: cfg ? { a: cfg.a, b: cfg.b } : null,
      band: st.band,
      round: cfg?.round ?? 0,
      next: (band) => start(band ?? ref.current.band),
    },
    enter() {
      seen.current = { normal: false, steep: false, look: false, swap: false };
      start(ref.current.band);
    },
    choose(op) {
      if (op === ref.current.op) return;
      // The old sum's lines and its done fallback must not play into the new one.
      k.cut();
      sfx.page();
      start(ref.current.band, { op });
    },
    setStreet(street) {
      if (street === ref.current.street) return;
      // The first Geld press of a visit starts the band's fixed minus round with the money street's look (M2), so the
      // street is introduced before she works in it. Later presses, and any in "Nur im Kopf", change the view only.
      if (street === "money" && !ref.current.head && !seen.current.look) {
        k.cut();
        start(ref.current.band, { street, op: "−" });
        return;
      }
      put({ ...ref.current, street });
    },
    toggleHead() {
      put({ ...ref.current, head: !ref.current.head });
    },
    firstOpen() {
      if (seen.current.swap) return false;
      seen.current.swap = true;
      return true;
    },
    cardDropped: (round) => dropped.current === round,
    dropCard(round) {
      dropped.current = round;
    },
  };
}

/**
 * Back, plus and minus, and the kit's bar in one row. «◀ Zur Auswahl» stays a text button (task 12 Step 4, R-S2,
 * FT47: `BackArrow` would drop its visible text). With `done`, the show-me hand points at «Nochmal».
 */
export function PracticeControls({ pr, done = false, onBack }: { pr: NbPractice; done?: boolean; onBack: () => void }) {
  const k = useKitty();
  // The kit's bar starts the new round; the old round's lines and laters must stop first.
  const fresh: Practice<"a" | "b"> = {
    ...pr.p,
    next: (band) => {
      k.cut();
      pr.p.next(band);
    },
  };
  return (
    <div className="nb-row nb-prow">
      <BigButton tone="plain" onClick={onBack}>
        ◀ <Txt line={T.back} />
      </BigButton>
      <span className="nb-ops" role="group">
        <TapButton quiet className="nb-op" aria-pressed={pr.op === "+"} aria-label={k.t(T.opPlus)} onClick={() => pr.choose("+")}>
          +
        </TapButton>
        <TapButton quiet className="nb-op" aria-pressed={pr.op === "−"} aria-label={k.t(T.opMinus)} onClick={() => pr.choose("−")}>
          −
        </TapButton>
      </span>
      <PracticeBar practice={fresh} guide={done} />
    </div>
  );
}

/** Würfel and Geld (a pair) and Nur im Kopf (a toggle), above the written sum. */
function Modes({ pr }: { pr: NbPractice }) {
  const btn = (mode: "blocks" | "money" | "head", line: Bi, on: boolean, fn: () => void) => (
    <TapButton className="nb-mode" aria-pressed={on} onClick={fn}>
      <ModeIcon mode={mode} />
      <Txt line={line} />
    </TapButton>
  );
  return (
    <div className="nb-modes">
      {btn("blocks", T.money.choose.blocks, pr.street === "blocks", () => pr.setStreet("blocks"))}
      {btn("money", T.money.choose.money, pr.street === "money", () => pr.setStreet("money"))}
      {btn("head", T.money.choose.head, pr.head, pr.toggleHead)}
    </div>
  );
}

type Part = "look" | "claim" | "work";
type Verdict = "yes" | "no";

/** The claim lines of a round: the fixed normal one, the fixed steep one, or a random card. */
function claimLines(cfg: RoundCfg): { say: Bi; ask: Bi | null; hint: Bi; help: Bi } {
  if (cfg.fixed === "normal") return { say: T.money.claim.say, ask: T.claimAsk, hint: T.money.claim.hint, help: T.money.claim.help };
  if (cfg.fixed === "steep") return { say: T.money.steep.claim, ask: T.claimAsk, hint: T.money.steep.hint, help: T.money.steep.help };
  return { say: join(T.pNew, T.money.again.guess), ask: null, hint: T.money.again.hint, help: T.money.again.help };
}

/** What KI-tty says once the houses decided her card. */
function outcome(cfg: RoundCfg, verdict: Verdict): Bi {
  const right = cfg.op === "+" ? cfg.a + cfg.b : cfg.a - cfg.b;
  if (cfg.fixed === "normal") return join(verdict === "no" ? T.money.check.caught : T.money.check.found, T.help.practiceDone);
  if (cfg.fixed === "steep") return join(verdict === "no" ? T.money.steep.caught : T.money.steep.found, T.help.practiceDone);
  const A = T.money.again;
  if (cfg.card === right) return verdict === "yes" ? A.agree : A.surprise;
  return verdict === "no" ? A.caught : A.found;
}

/** She said no to KI-tty's card and the houses prove her right: she caught KI-tty's mistake. */
function caught(cfg: RoundCfg, verdict: Verdict): boolean {
  if (verdict !== "no") return false;
  return cfg.fixed !== null || cfg.card !== (cfg.op === "+" ? cfg.a + cfg.b : cfg.a - cfg.b);
}

/** The look's opening. The fixed normal street holds KI-tty's 30.50; before the steep round (Papa's 100.10) only the
 *  houses and the point are named, so no spoken amount contradicts the street. */
const lookLine = (cfg: RoundCfg): Bi => (cfg.fixed === "normal" ? join(T.money.look.intro, T.money.look.houses) : T.money.look.houses);

/** The practice step: one round, keyed by the round. A language switch keeps her round (B2): its numbers are the same in
 *  both languages; the houses, the card and the tag draw the new money, and KI-tty says her line again by herself. */
export function NbPracticeRound({ pr, onBack }: { pr: NbPractice; onBack: () => void }) {
  if (!pr.cfg) return null;
  return <NbRound key={pr.cfg.round} cfg={pr.cfg} pr={pr} onBack={onBack} />;
}

function NbRound({ cfg, pr, onBack }: { cfg: RoundCfg; pr: NbPractice; onBack: () => void }) {
  const k = useKitty();
  const count = useCounting();
  // A card speaks Franken: once the round was seen as blocks it has none, and a restart opens at the work.
  const [dropped, setDropped] = useState(() => cfg.card !== null && (pr.street === "blocks" || pr.cardDropped(cfg.round)));
  const [part, setPart] = useState<Part>(() =>
    pr.street === "blocks" || (cfg.card !== null && pr.cardDropped(cfg.round)) ? "work" : cfg.look ? "look" : cfg.card !== null ? "claim" : "work",
  );
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [done, setDone] = useState(false);
  const [pointLit, setPointLit] = useState(false);
  const [lit, setLit] = useState<number | null>(null);
  const litMs = useRef(2000);
  const wrap = useRef<HTMLDivElement>(null);

  // Nochmal or Weiter leaves the screen with the pressed button: focus goes to the live part, never to the page.
  // Focus she placed somewhere that is still there stays (B14).
  useEffect(() => {
    if (part === "work" || !focusLost()) return;
    const story = wrap.current?.closest(".pl-story");
    story?.querySelector<HTMLElement>(part === "claim" ? ".pl-decision button" : ".nb-next button")?.focus();
  }, [part]);
  const claim = claimLines(cfg);
  const hasCard = cfg.card !== null && !dropped;

  // A card speaks Franken: seen as blocks, the round goes on without it and without its outcome line.
  useEffect(() => {
    if (pr.street === "blocks" && cfg.card !== null && part === "work") {
      setDropped(true);
      pr.dropCard(cfg.round);
    }
  }, [pr.street, cfg.card, part]); // eslint-disable-line react-hooks/exhaustive-deps -- pr is a fresh object each render; its street is listed, cfg.round is fixed for this round

  // The marks column stays lit while the outcome line points at it, in calm mode too (only without a fade). The
  // line's end clears it; this timer is the fallback when another line cuts it.
  useEffect(() => {
    if (lit === null) return;
    const t = window.setTimeout(() => setLit(null), litMs.current);
    return () => window.clearTimeout(t);
  }, [lit]);

  const sayClaim = () => k.say(claim.say, { mood: "proud", then: claim.ask ? () => k.say(claim.ask as Bi, { mood: "thinking" }) : undefined });

  useEffect(() => {
    if (part === "work") return;
    if (part === "look") {
      k.say(lookLine(cfg), {
        mood: "curious",
        then: () => {
          setPointLit(true);
          k.say(T.money.look.point, { then: () => setPointLit(false) });
        },
      });
    } else sayClaim();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening, said once

  useHelp(part === "look" ? T.money.look.help : part === "claim" ? claim.help : null);

  const toClaim = () => {
    k.cut();
    sfx.page();
    setPointLit(false);
    setPart("claim");
    sayClaim();
  };

  const judge = (v: Verdict) => {
    k.cut();
    setVerdict(v);
    setPart("work");
  };

  const finish = () => {
    setDone(true);
    if (verdict && hasCard && pr.street === "money") {
      const line = outcome(cfg, verdict);
      if (caught(cfg, verdict)) k.react("tumble", { item: <MoneyAt lang={k.lang} place={1} /> });
      const light = cfg.fixed === "steep" && verdict === "yes";
      if (light) {
        litMs.current = 3000 + 80 * line[k.lang].length;
        setLit(2);
      }
      k.say(line, { mood: "happy", then: light ? () => setLit(null) : undefined });
    } else k.say(T.help.practiceDone, { mood: "happy" });
  };

  const bar = <PracticeControls pr={pr} done={done} onBack={onBack} />;
  const cardBox = (n: number) => (
    <span className="nb-kcard" role="img" aria-label={k.t(T.money.label.card(n))}>
      <PawSvg size={24} /> {k.t(price(n * 10))}
    </span>
  );

  if (part !== "work") {
    const h = digits(cfg.a);
    const sum = makeSum(cfg.a, cfg.b, cfg.op, 2);
    const tag = k.t(price(cfg.a * 10));
    // The decimal point or comma: "Fr. 30.50" has a point after "Fr" too.
    const sep = Math.max(tag.lastIndexOf("."), tag.lastIndexOf(","));
    const hint = part === "look" ? T.money.look.hint : claim.hint;
    const opening = part === "look" ? lookLine(cfg) : claim.say;
    return (
      <>
        <Scene>
          <PickPlace onPlace={() => undefined}>
            <div className="nb-fit">
              {/* data-says is read only by the walk driver (tests/play-e2e/mid/neighbours.ts); nothing in the app uses it. */}
              <div ref={wrap} className={`nb-wrap neighbours-round-${part}`} data-calm={k.calm} data-says={soundsOf(opening, k.lang) + soundsOf(hint, k.lang)}>
                <Street
                  h={h}
                  street="money"
                  onHouse={(p) => {
                    k.cut();
                    setPointLit(false);
                    count.clear();
                    const n = h[p] ?? 0;
                    count.run(`h${p}`, n, { speak: true, then: () => k.say(pick(T.counted, n), { mood: "curious" }) });
                  }}
                  shown={(p) => count.shown(`h${p}`)}
                />
                <div className="nb-right">
                  {part === "look" ? (
                    <>
                      <span className="nb-tag" role="img" aria-label={k.t(T.money.label.price(cfg.a))}>
                        {tag.slice(0, sep)}
                        <span data-lit={pointLit && !k.calm ? true : undefined} style={pointLit && k.calm ? { color: "#c9483a" } : undefined}>
                          {tag.charAt(sep)}
                        </span>
                        {tag.slice(sep + 1)}
                      </span>
                      <span className="nb-next">
                        <NextButton onClick={toClaim} />
                      </span>
                    </>
                  ) : (
                    <>
                      <Written sum={sum} res={[null, null, null, null]} money />
                      {cfg.card !== null && cardBox(cfg.card)}
                    </>
                  )}
                  <div className="nb-hintbox">
                    <Hint key={part} line={hint} />
                  </div>
                </div>
              </div>
            </div>
          </PickPlace>
        </Scene>
        <Actions>
          {part === "claim" ? (
            <JudgeButtons
              size="compact"
              choices={[
                { id: "yes", line: T.yes },
                { id: "no", line: T.money.claim.noBtn },
              ]}
              onPick={judge}
            />
          ) : (
            <div className="nb-row">{bar}</div>
          )}
        </Actions>
        <style href="ki-tty-neighbours" precedence="default">
          {LOOK}
        </style>
      </>
    );
  }

  const intro = verdict ? (cfg.fixed ? (verdict === "yes" ? T.money.claim.yes : T.money.claim.no) : T.money.again.picked) : T.pNew;
  const money = pr.street === "money";
  return (
    <Worker
      a={cfg.a}
      b={cfg.b}
      op={cfg.op}
      intro={intro}
      street={pr.street}
      head={pr.head}
      modes={<Modes pr={pr} />}
      side={hasCard && money && cfg.card !== null ? cardBox(cfg.card) : undefined}
      chain={cfg.fixed === "steep" && money && !pr.head}
      grab
      modesHelp={T.money.choose.help}
      lit={lit}
      marker={`neighbours-round-${pr.head ? "head" : pr.street}`}
      firstOpen={pr.firstOpen}
      doneHelp={T.help.practiceDone}
      onDone={finish}
    >
      {bar}
    </Worker>
  );
}
