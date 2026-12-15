import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, PickPlace, Scene, sfx, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { pairKey, stopOf } from "./logic.ts";
import { PlanBook, RectLook, Ruler, StoneField, TopStrip } from "./parts.tsx";
import type { PlanCardData, TickResult } from "./parts.tsx";
import { T } from "./text.ts";

/**
 * How the "Fertig" flag works on this board.
 * - none: no flag (twelve, thirteen, claim).
 * - check: thirtysix. Early, Papa tests until the next new card; at 6 to 11 he checks the rest in a show.
 * - one: practice and steep C. Early, Papa tests ONE tick and the flag comes back; the round ends only
 *   when she plants it at S or later herself.
 */
export type FlagRule = "none" | "check" | "one";

interface Show {
  readonly ticks: readonly number[];
  readonly i: number;
  /** Fitting shapes file themselves (copies in the check show, every shape in steep C). */
  readonly auto: boolean;
}

interface St {
  readonly L: number | null;
  /** The fitting layout whose flight is over: only then the frame becomes a Piece. */
  readonly readyL: number | null;
  readonly at: number | null;
  readonly tested: Readonly<Record<number, TickResult>>;
  readonly cards: readonly PlanCardData[];
  readonly seq: number;
  readonly flag: number | null;
  readonly wash: readonly [number, number] | null;
  readonly glow: number | null;
  readonly fly: number;
  readonly stagger: number | undefined;
  readonly show: Show | null;
  readonly early: boolean;
  readonly done: boolean;
}

const startOf = (n: number): St => ({
  L: null,
  readyL: null,
  at: null,
  tested: {},
  cards: [{ a: 1, b: n, rows: 1, cols: n, seq: -1 }],
  seq: 0,
  flag: null,
  wash: null,
  glow: null,
  fly: 0,
  stagger: undefined,
  show: null,
  early: false,
  done: false,
});

const cardOf = (cards: readonly PlanCardData[], r: number, c: number) => cards.findIndex((x) => pairKey(x.a, x.b) === pairKey(r, c));
const pendingOf = (s: St, n: number) => s.L !== null && n % s.L === 0 && s.tested[s.L] === undefined;
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

function fileShape(s: St, n: number, t: number): { s: St; j: number; isNew: boolean } {
  const r = n / t;
  const j = cardOf(s.cards, r, t);
  if (j < 0) {
    const card: PlanCardData = { a: Math.min(r, t), b: Math.max(r, t), rows: r, cols: t, seq: s.seq };
    return { s: { ...s, cards: [...s.cards, card], tested: { ...s.tested, [t]: "new" }, seq: s.seq + 1, glow: null }, j: s.cards.length, isNew: true };
  }
  const cards = s.cards.map((c, i) => (i === j ? { ...c, twinSeq: s.seq } : c));
  return { s: { ...s, cards, tested: { ...s.tested, [t]: "copy" }, seq: s.seq + 1, glow: null }, j, isNew: false };
}

/**
 * The marker goes to tick t: the stones reflow; stones left are noted at once, a fit waits to be filed (or files
 * itself). In Papa's show a turned copy always files itself; only a new card waits for her.
 */
function testTick(s: St, n: number, t: number, auto: boolean, stagger?: number): St {
  const moved: St = { ...s, L: t, at: t, readyL: null, fly: s.fly + 1, stagger };
  if (n % t !== 0) return { ...moved, tested: { ...s.tested, [t]: "left" } };
  if (s.tested[t] !== undefined) return moved;
  if (auto || (s.show !== null && cardOf(s.cards, n / t, t) >= 0)) return fileShape(moved, n, t).s;
  return moved;
}

export interface TerraceProps {
  readonly n: number;
  readonly flagRule: FlagRule;
  /** Steep C: shapes fly to the sack's cards by themselves, no plan book. */
  readonly autoFile?: boolean;
  /** Rows above the stone field (steep C: the sacks). */
  readonly above?: ReactNode;
  /** Shown in place of the ruler (steep C: the final question). */
  readonly ruler?: ReactNode;
  /** The middle of the top strip (the proof shelf, the row-length chips). */
  readonly mid?: ReactNode;
  /** The parent's hint and help; the board puts its own in while a terrace waits to be filed. */
  readonly hint: Bi;
  readonly hintSilent?: boolean;
  readonly help: Bi | null;
  /** Up to which tick the hand leads the marker, then the flag goes there. Default: every tick. */
  readonly stop?: (earlyShown: boolean) => number;
  /** The first turned copy of the whole story gets twinFirst. */
  readonly firstTwin?: boolean;
  /** A card the parent makes glow (lonely10). */
  readonly glow?: number | null;
  /** Return true when the parent says the line itself. */
  readonly onFiled?: (card: PlanCardData, isNew: boolean) => boolean | void;
  readonly onAllTested?: () => void;
  readonly onEarly?: () => void;
  readonly onLate?: () => void;
  readonly onFlagDone?: (cards: readonly PlanCardData[]) => void;
  readonly onCards?: (cards: readonly PlanCardData[]) => void;
  readonly actions?: ReactNode;
}

/** Papa's stones, the row-length ruler and the plan book: the board of the story and of normal practice. */
export function TerraceBoard(p: TerraceProps) {
  const k = useKitty();
  const { n } = p;
  const uid = useId();
  const E = Math.min(12, n);
  const S = stopOf(n);
  const showStagger = Math.min(60, Math.floor(900 / Math.max(1, n - 1)));
  const [st, setSt] = useState(() => startOf(n));
  const ref = useRef(st);
  const endRef = useRef<() => void>(() => {});
  const allSaid = useRef(false);
  useWatch(st.show !== null);

  const set = (next: St) => {
    const before = ref.current.cards;
    ref.current = next;
    setSt(next);
    if (next.cards !== before) p.onCards?.(next.cards);
  };
  const settle = (next: St) => {
    set(next);
    if (p.onAllTested && !allSaid.current && !pendingOf(next, n) && range(1, E).every((t) => next.tested[t] !== undefined)) {
      allSaid.current = true;
      p.onAllTested();
    }
  };

  const marker = (t: number): boolean | void => {
    const s = ref.current;
    k.cut();
    if (pendingOf(s, n)) {
      k.say(T.fileFirst, { mood: "thinking" });
      return false;
    }
    const again = s.tested[t] !== undefined;
    const fits = n % t === 0;
    if (p.autoFile && fits && !again) {
      const f = fileShape(testTick(s, n, t, false), n, t);
      const c = f.s.cards[f.j];
      if (f.isNew) sfx.group();
      else sfx.place();
      k.say(f.isNew ? T.newCard(c.a, c.b) : T.twinSack(c.a, c.b));
      settle(f.s);
      return;
    }
    const line = again ? T.tested : fits ? T.fits(n / t, t) : T.left(n % t);
    if (!again && !fits) sfx.lookAgain();
    else sfx.place();
    k.say(line, { mood: !again && !fits ? "thinking" : "curious" });
    settle(testTick(s, n, t, false));
  };

  const file = (spot: string): boolean | void => {
    const s = ref.current;
    k.cut();
    if (!pendingOf(s, n) || s.L === null) return false;
    const t = s.L;
    const j = cardOf(s.cards, n / t, t);
    if (j < 0 && spot !== "page") {
      k.say(T.toCardButNew, { mood: "thinking" });
      return false;
    }
    if (j >= 0 && spot !== `card-${j}`) {
      const c = s.cards[j];
      set({ ...s, glow: j });
      k.say(spot === "page" ? T.toNewButTwin(c.a, c.b) : T.toWrongTwin(c.a, c.b), { mood: "thinking" });
      return false;
    }
    const f = fileShape(s, n, t);
    const c = f.s.cards[f.j];
    const first = !f.isNew && p.firstTwin === true && !s.cards.some((x) => x.twinSeq !== undefined);
    if (f.isNew) sfx.group();
    else sfx.place();
    const handled = p.onFiled?.(c, f.isNew) === true;
    if (!handled) k.say(f.isNew ? T.newCard(c.a, c.b) : first ? T.twinFirst : T.twinKnown(c.a, c.b), { mood: "happy" });
    settle(f.s);
  };

  const startShow = (s0: St, ticks: readonly number[], auto: boolean, end: () => void) => {
    endRef.current = end;
    set(testTick({ ...s0, show: { ticks, i: 0, auto } }, n, ticks[0], auto, showStagger));
  };

  // Papa's show moves on from the end of each flight, never from a line's `then`.
  const flown = (key: number) => {
    const s = ref.current;
    if (s.fly !== key) return;
    if (s.show) {
      const i = s.show.i + 1;
      if (i < s.show.ticks.length) {
        set(testTick({ ...s, show: { ...s.show, i } }, n, s.show.ticks[i], s.show.auto, showStagger));
        return;
      }
      set({ ...s, show: null });
      endRef.current();
      return;
    }
    if (s.L !== null && s.readyL !== s.L) set({ ...s, readyL: s.L });
  };

  const flagTo = (L: number): boolean | void => {
    const s = ref.current;
    k.cut();
    if (pendingOf(s, n)) {
      k.say(T.fileFirst, { mood: "thinking" });
      return false;
    }
    const gap = range(1, L).find((t) => s.tested[t] === undefined);
    if (gap !== undefined) {
      k.say(T.flagGap(gap), { mood: "thinking" });
      return false;
    }
    sfx.place();
    if (L < S) {
      p.onEarly?.();
      let last = L + 1;
      // thirtysix: on to the next new card, at most to S (after S only copies come).
      if (p.flagRule === "check") while (last < S && !(n % last === 0 && cardOf(s.cards, n / last, last) < 0)) last++;
      const ticks = range(L + 1, last);
      if (last === S && ticks.every((t) => s.tested[t] !== undefined)) {
        // She already tested up to S herself: no show, the flag comes back with the reason to plant it on S.
        settle({ ...s, early: true });
        k.say(T.flagReady(n, S), { mood: "thinking" });
        return;
      }
      const isNew = n % last === 0 && cardOf(s.cards, n / last, last) < 0;
      const a = Math.min(last, n / last);
      const b = Math.max(last, n / last);
      k.say(T.flagEarly(L), { mood: "curious" });
      startShow({ ...s, flag: L, early: true }, ticks, p.autoFile === true, () => {
        const e = ref.current;
        settle({ ...e, flag: null, readyL: e.L });
        if (isNew && !p.autoFile) {
          k.say(T.flagNew(a, b), { mood: "happy", queue: true });
          return;
        }
        if (isNew) k.say(T.newCard(a, b), { mood: "happy", queue: true });
        k.say(last < S ? T.flagMore(last) : T.flagSafe(n, S), { mood: "thinking", queue: true });
      });
      return;
    }
    const open = range(L + 1, E).filter((t) => s.tested[t] === undefined);
    if (p.flagRule === "check" && open.length > 0) {
      // Papa tests only the ticks she left open; "half the work" only when that is all of S + 1 to E.
      const wash: readonly [number, number] | null = L > S ? [S + 1, L] : null;
      const saved = L === S && open.length === E - S;
      k.say(T.flagOk(L, true), { mood: "proud" });
      startShow({ ...s, flag: L }, open, true, () => {
        const e = ref.current;
        settle({ ...e, wash, done: true });
        k.say(T.papaDone(n, S, open, saved), { mood: "happy", queue: true });
        p.onFlagDone?.(e.cards);
      });
      return;
    }
    // check with nothing open: she tested up to E herself, so S + 1 to E were skippable.
    const to = p.flagRule === "check" ? E : L;
    const wash: readonly [number, number] | null = to > S ? [S + 1, to] : null;
    settle({ ...s, flag: L, done: true, wash });
    if (wash) p.onLate?.();
    k.say(wash ? T.flagLate(n, S) : p.autoFile ? T.flagOkSack(L) : T.flagOk(L, false), { mood: "proud" });
    p.onFlagDone?.(s.cards);
  };

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (piece === "rect") {
      if (spot === "page" || spot.startsWith("card-")) return file(spot);
      k.cut();
      k.say(T.fileFirst, { mood: "thinking" });
      return false;
    }
    if (!spot.startsWith("tick-")) {
      k.cut();
      k.say(T.fileFirst, { mood: "thinking" });
      return false;
    }
    const t = Number(spot.slice(5));
    return piece === "flag" ? flagTo(t) : marker(t);
  };

  const pending = pendingOf(st, n);
  const waiting = pending && st.readyL === st.L && st.show === null;
  const j = waiting && st.L !== null ? cardOf(st.cards, n / st.L, st.L) : -2;
  const right: "page" | number | null = !waiting ? null : j < 0 ? "page" : j;

  // The show-me hand: the waiting terrace first; then the marker to the lowest untested tick up to the stop;
  // then the flag onto the stop.
  const stop = p.stop ? p.stop(st.early) : E;
  const free = !pending && !st.done && st.show === null;
  const m = free ? range(1, Math.min(stop, E)).find((t) => st.tested[t] === undefined) : undefined;
  const flagGuide = free && m === undefined && p.flagRule !== "none" && st.flag === null;
  const tickGuide = m ?? (flagGuide ? stop : null);

  useHelp(pending ? T.helpFile : p.help);
  const hint = pending ? T.hintFile : p.hint;
  const book = !p.autoFile;
  const flyKey = st.fly;

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="rect-board" data-c={book ? undefined : ""}>
            <TopStrip
              n={n}
              mid={p.mid}
              marker={{ guide: m !== undefined, disabled: st.done }}
              flag={p.flagRule !== "none" && st.flag === null && !st.done ? { guide: flagGuide, disabled: false } : null}
            />
            {p.above}
            <StoneField
              n={n}
              L={st.L}
              box={book ? { w: 660, h: 288 } : { w: 660, h: 216 }}
              scope={`rect-${uid}`}
              flyKey={flyKey}
              stagger={st.stagger}
              onFlown={() => flown(flyKey)}
              waiting={waiting}
              pieceGuide={waiting}
              pieceId={`${uid}-file-${st.seq}`}
            />
            {p.ruler ?? (
              <Ruler n={n} tested={st.tested} at={st.at} flag={st.flag} wash={st.wash} active={!st.done} marked={!pending} guide={tickGuide} />
            )}
            {book && <PlanBook cards={st.cards} waiting={waiting} right={right} glow={st.glow ?? p.glow ?? null} flown={`${uid}-file`} />}
            <div className="rect-hint">
              {/* hintFile stays quiet: the fits line just said the same. */}
              <Hint line={hint} silent={pending || p.hintSilent === true} />
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions compact>{p.actions}</Actions>
      <RectLook />
    </>
  );
}
