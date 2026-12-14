import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, NumberChoices, PickPlace, Scene, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/index.ts";
import { NumberBall } from "./art.tsx";
import { BallRack, Board, CardTray, IoTable, Machine, MachineLook, MaybeSlots, OutBall, TargetBall } from "./parts.tsx";
import type { Col, Holding } from "./parts.tsx";
import { SQUARE, addRow, apply, firstMiss, fitsAll, fitsRow, mal, malplus, minus, plus, ruleKey, sameRule, trayOrder } from "./rules.ts";
import type { Row, Rule } from "./rules.ts";
import { T } from "./text.ts";

// Practice numbers. One key set for both bands (PracticeSpec needs it); a key a band does not use has one value.
// Normal: r picks plus n, mal 2, mal 3, mal 5 or minus; a picks Papa's first ball; x is the forward ball,
// y the backward one. Steep: r 0 the bakery (mal k plus b), r 1 three suspects on 2 | 4 (n picks the rule).
export type K = "r" | "n" | "a" | "k" | "b" | "x" | "y";
export const SPEC: PracticeSpec<K> = {
  normal: { r: [0, 4], n: [1, 9], a: [1, 10], k: [0, 0], b: [0, 0], x: [0, 10], y: [1, 10] },
  steep: { r: [0, 1], n: [0, 2], a: [1, 10], k: [2, 3], b: [1, 3], x: [3, 20], y: [1, 20] },
  where: (d, band) => {
    const s = setup(d, band);
    if (s.kind === "three") return d.x <= 10 && d.y >= 3 && d.y <= 10 && d.y !== d.x;
    if (s.kind === "bakery") return d.x >= 11 && d.y !== s.first.x && d.y !== d.x;
    const m = s.rule.kind === "minus" ? s.rule.n : 0;
    return d.x !== s.first.x && d.y !== s.first.x && d.y !== d.x && d.x >= m && d.y >= m && apply(s.rule, d.x) <= 50 && apply(s.rule, d.y) <= 50;
  },
};

type Kind = "normal" | "bakery" | "three";

/** The forward and backward rounds: Papa's ball and the numbers to pick from, the right ball and the number that came out. */
export interface Aim {
  readonly fx: number;
  readonly fOptions: readonly number[];
  readonly by: number;
  readonly t: number;
  readonly bOptions: readonly number[];
}

/** Everything a round needs, worked out once from the draw. */
export interface Setup extends Aim {
  readonly kind: Kind;
  readonly rule: Rule;
  /** The other card that fits Papa's row (normal band; none for minus). */
  readonly decoy: Rule | null;
  /** Papa's row. */
  readonly first: Row;
  /** Cards on offer (normal, bakery), or the three suspects on their slots. */
  readonly cards: readonly Rule[];
  readonly rack: readonly [from: number, to: number];
}

const FILL: readonly Rule[] = [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(plus), ...[1, 2, 3, 4, 5].map(minus), mal(2), mal(3), mal(5)];
const THREE: readonly Rule[] = [plus(2), mal(2), SQUARE];

/** Four different whole numbers from `want`, keeping only what `ok` allows, topped up from `more`. */
function four(want: readonly number[], more: readonly number[], ok: (n: number) => boolean): number[] {
  const out: number[] = [];
  for (const n of [...want, ...more]) {
    if (out.length === 4) break;
    if (Number.isInteger(n) && n >= 0 && ok(n) && !out.includes(n)) out.push(n);
  }
  return out;
}

/**
 * Fillers for a tray: cards that miss Papa's row, picked from index `start` on. A minus card larger than the
 * rack's smallest ball is left out, so no column in the table ever shows a number below zero.
 */
function fillers(pool: readonly Rule[], first: Row, taken: readonly Rule[], need: number, start: number, lowest: number): Rule[] {
  const free = pool.filter((r) => !fitsRow(r, first) && !taken.some((t) => sameRule(t, r)) && (r.kind !== "minus" || r.n <= lowest));
  return Array.from({ length: Math.min(need, free.length) }, (_, i) => free[(start + i) % free.length]);
}

/** The forward and backward rounds for the balls x (forward) and y (backward). */
function aim(kind: Kind, rule: Rule, cards: readonly Rule[], decoy: Rule | null, x: number, y: number): Aim {
  const r = (z: number) => apply(rule, z);
  const rx = r(x);
  const t = r(y);
  if (kind === "three") {
    const others = cards.filter((c) => !sameRule(c, rule));
    const fOptions = four([rx, ...others.map((o) => apply(o, x)), rx + 1], [rx + 2, rx + 3, rx + 4], () => true);
    // w: a ball another suspect would turn into t, tried as mal 2, plus 2, mal sich selbst.
    const tries: [Rule, number][] = [
      [mal(2), t / 2],
      [plus(2), t - 2],
      [SQUARE, Math.sqrt(t)],
    ];
    const w = tries.find(([o, z]) => !sameRule(o, rule) && Number.isInteger(z) && z >= 0 && z !== y && z <= 20)?.[1] ?? y + 2;
    const bOptions = four([y, w, y + 1, y - 1], [y + 2, y + 3, y + 4], () => true);
    return { fx: x, fOptions, by: y, t, bOptions };
  }
  if (kind === "bakery") {
    const k = rule.kind === "malplus" ? rule.k : 1;
    const b = rule.kind === "malplus" ? rule.b : 0;
    const fOptions = four([rx, k * x, rx + 1, rx - 1], [rx + 2, rx + 3, rx + 4], () => true);
    const bOptions = four([y, t - b, y + 1, y - 1 >= 1 ? y - 1 : y + 2], [y + 2, y + 3, y + 4], (z) => z >= 1);
    return { fx: x, fOptions, by: y, t, bOptions };
  }
  const m = rule.kind === "minus" ? rule.n : 0;
  const d1 = decoy && apply(decoy, x) !== rx ? apply(decoy, x) : x + m;
  const fOptions = four([rx, d1, rx + 1, rx - 1 >= 0 ? rx - 1 : rx + 2], [rx + 2, rx + 3, rx + 4], () => true);
  // The "rule used forwards" decoy only while its row stays small (outputs up to 50).
  const back = r(t);
  const useBack = back >= 0 && back !== y && r(back) <= 50;
  // Every option must give a number from 0 up, so a minus machine never shows a row below zero.
  const bOptions = four([y, useBack ? back : -1, y + 1, y - 1], [y + 2, y + 3, y + 4, y + 5], (z) => r(z) >= 0);
  return { fx: x, fOptions, by: y, t, bOptions };
}

export function setup(d: Draw<K>, band: Band): Setup {
  if (band === "steep" && d.r === 1) {
    const rule = THREE[d.n];
    return { kind: "three", rule, decoy: null, first: { x: 2, y: 4 }, cards: THREE, rack: [0, 10], ...aim("three", rule, THREE, null, d.x, d.y) };
  }
  if (band === "steep") {
    const rule = malplus(d.k, d.b);
    const a0 = d.a;
    const first = { x: a0, y: apply(rule, a0) };
    const decoy = plus((d.k - 1) * a0 + d.b);
    const pool = [2, 3].flatMap((k) => [1, 2, 3].map((b) => malplus(k, b)));
    const cards = [rule, decoy, ...fillers(pool, first, [rule], 2, d.x + d.y, 1)].sort(trayOrder);
    return { kind: "bakery", rule, decoy, first, cards, rack: [1, 20], ...aim("bakery", rule, cards, decoy, d.x, d.y) };
  }
  // Normal band: the rule, Papa's first ball a0 and the one other card that fits his row (none for minus).
  let rule: Rule;
  let a0: number;
  let decoy: Rule | null;
  if (d.r === 0) {
    const n = d.n;
    const c = [n, ...(n % 2 === 0 ? [n / 2] : []), ...(n % 4 === 0 ? [n / 4] : [])];
    a0 = c[d.a % c.length];
    rule = plus(n);
    decoy = a0 === n ? mal(2) : 2 * a0 === n ? mal(3) : mal(5);
  } else if (d.r === 1) {
    rule = mal(2);
    a0 = 1 + ((d.a - 1) % 9);
    decoy = plus(a0);
  } else if (d.r === 2) {
    rule = mal(3);
    a0 = 1 + ((d.a - 1) % 4);
    decoy = plus(2 * a0);
  } else if (d.r === 3) {
    rule = mal(5);
    a0 = 1 + ((d.a - 1) % 2);
    decoy = plus(4 * a0);
  } else {
    const m = 1 + ((d.n - 1) % 5);
    rule = minus(m);
    a0 = Math.max(d.a, m);
    decoy = null;
  }
  // A minus machine's rack starts at its minus amount: every ball gives 0 or more.
  const m = rule.kind === "minus" ? rule.n : 0;
  const first = { x: a0, y: apply(rule, a0) };
  const taken = decoy ? [rule, decoy] : [rule];
  const cards = [...taken, ...fillers(FILL, first, taken, 4 - taken.length, d.x + d.y, m)].sort(trayOrder);
  return { kind: "normal", rule, decoy, first, cards, rack: [m, 10], ...aim("normal", rule, cards, decoy, d.x, d.y) };
}

/**
 * The forward and backward balls once the rule is found: a ball she already tested would put the answer in
 * the table, so it moves to the next free ball of its range.
 */
function retarget(s: Setup, rows: readonly Row[]): Aim {
  const used = (n: number) => rows.some((r) => r.x === n);
  if (!used(s.fx) && !used(s.by)) return s;
  const m = s.rule.kind === "minus" ? s.rule.n : 0;
  const [xLo, xHi, yLo, yHi] = s.kind === "three" ? [3, 10, 3, 10] : s.kind === "bakery" ? [11, 20, 1, 20] : [m, 10, Math.max(1, m), 10];
  const next = (from: number, lo: number, hi: number, skip: number) => {
    for (let i = 0; i <= hi - lo; i++) {
      const n = lo + ((from - lo + i) % (hi - lo + 1));
      if (!used(n) && n !== skip) return n;
    }
    return from;
  };
  const x = used(s.fx) ? next(s.fx, xLo, xHi, s.by) : s.fx;
  const y = used(s.by) ? next(s.by, yLo, yHi, x) : s.by;
  return aim(s.kind, s.rule, s.cards, s.decoy, x, y);
}

type Verdict = { kind: "miss"; row: Row } | { kind: "three" } | { kind: "also"; other: Rule } | { kind: "found" };

/** What the plate says about `card` with these rows, next to the other cards on the board. */
function judge(card: Rule, rows: readonly Row[], cards: readonly Rule[], three: boolean): Verdict {
  const miss = firstMiss(card, rows);
  if (miss) return { kind: "miss", row: miss };
  const others = cards.filter((c) => !sameRule(c, card) && fitsAll(c, rows));
  if (three && others.length >= 2) return { kind: "three" };
  if (others.length > 0) return { kind: "also", other: others[0] };
  return { kind: "found" };
}

type Phase = "find" | "forward" | "backward" | "done";

/**
 * One practice round: find the rule with up to three test balls and the plate, then one forward
 * prediction and one backward round. The story passes its buttons (`actions`); `onDone` shows the PracticeBar.
 */
export function Round({ draw, band, onDone, actions }: { draw: Draw<K>; band: Band; onDone: () => void; actions?: ReactNode }) {
  const k = useKitty();
  const [s] = useState(() => setup(draw, band));
  const three = s.kind === "three";
  const [rows, setRows] = useState<readonly Row[]>([s.first]);
  const [funnel, setFunnel] = useState<number | null>(null);
  const [plate, setPlate] = useState<Rule | null>(null);
  const [tests, setTests] = useState(3);
  const [phase, setPhase] = useState<Phase>("find");
  const [pick, setPick] = useState<number | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const [spin, setSpin] = useState(0);
  const [out, setOut] = useState<number | null>(null);
  const [goal, setGoal] = useState<Aim>(s);
  const [holding, setHolding] = useState<Holding>(null);

  useHelp(phase === "find" ? T.helpPFind : phase === "forward" ? T.helpForward : phase === "backward" ? T.helpBack : T.helpPDone);

  useEffect(() => {
    k.setHat(null);
    if (s.kind === "bakery") k.say(T.pSceneSteep(s.first.x, s.first.y), { mood: "curious", then: () => k.say(T.pHowSteep) });
    else k.say(T.pScene(s.first.x, s.first.y), { mood: "curious", then: () => k.say(three ? T.pThree : T.pHow) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const forwardAsk = (a: Aim) => (s.kind === "bakery" ? T.pForwardAskSteep(a.fx) : T.pForwardAsk(a.fx));
  const backAsk = (a: Aim) => (s.kind === "bakery" ? T.pBackAskSteep(a.t) : T.pBackAsk(a.t));

  /** The rule is found: the forward round opens at once, the lines only talk about it. */
  const found = (card: Rule, list: readonly Row[], queue = false) => {
    const a = retarget(s, list);
    sfx.group();
    k.react("hop");
    setGoal(a);
    setPhase("forward");
    setFunnel(a.fx);
    setPick(null);
    setOut(null);
    setFlash(null);
    const line = card.kind === "malplus" ? T.pFoundSteep(card.k, card.b) : T.pFound(card);
    k.say(line, { mood: "happy", queue, then: () => k.say(forwardAsk(a), { mood: "curious" }) });
  };

  /** The plate checks the card against every row; the line says what it found. */
  const check = (card: Rule, list: readonly Row[], queue: boolean) => {
    const v = judge(card, list, s.cards, three);
    if (v.kind === "found") return found(card, list);
    setFlash(v.kind === "miss" ? v.row.x : null);
    const line =
      v.kind === "miss"
        ? T.cardCross(card, v.row.x, apply(card, v.row.x), v.row.y)
        : v.kind === "three"
          ? T.pThree
          : T.pAlsoFits(card, v.other);
    k.say(line, { mood: v.kind === "miss" ? "thinking" : "curious", queue });
  };

  const feed = (n: number): boolean => {
    if (funnel !== null) {
      k.say(T.funnelFull);
      return false;
    }
    if (rows.some((r) => r.x === n)) {
      k.say(T.already(n));
      return false;
    }
    setFlash(null);
    setFunnel(n);
    return true;
  };

  const toPlate = (card: Rule): boolean => {
    setPlate(card);
    check(card, rows, false);
    return true;
  };

  const place = (piece: string, spot: string): boolean => {
    k.cut();
    setHolding(null);
    if (phase !== "find") return false;
    const [kind, id] = piece.split(":");
    if (kind === "ball") {
      if (spot === "funnel" || funnel !== null) return feed(Number(id));
      k.say(T.hintFeed);
      return false;
    }
    const card = kind === "card" ? s.cards.find((c) => ruleKey(c) === id) : kind === "slot" ? s.cards[Number(id)] : undefined;
    if (!card) return false;
    if (spot === "plate") return toPlate(card);
    k.say(T.hintWarmCard);
    return false;
  };

  const turn = () => {
    k.cut();
    if (phase === "find") {
      if (funnel === null) {
        k.say(T.crankEmpty);
        return;
      }
      const row = { x: funnel, y: apply(s.rule, funnel) };
      const next = addRow(rows, row);
      const left = tests - 1;
      setRows(next);
      setTests(left);
      setFunnel(null);
      setSpin((n) => n + 1);
      setOut(row.y);
      sfx.clack();
      sfx.pop();
      k.say(T.outRow(row.x, row.y));
      if (plate) {
        const v = judge(plate, next, s.cards, three);
        if (v.kind === "found") return found(plate, next, true);
        if (v.kind === "miss" && v.row.x === row.x) check(plate, next, true);
      }
      if (left === 0) k.say(T.pBallsUsed, { queue: true });
      return;
    }
    if (phase === "forward") {
      if (pick === null) return;
      const y = apply(s.rule, goal.fx);
      setRows(addRow(rows, { x: goal.fx, y }));
      setSpin((n) => n + 1);
      setFunnel(null);
      sfx.clack();
      sfx.pop();
      // The round moves on at once; the lines only talk about it.
      setPhase("backward");
      setPick(null);
      setOut(null);
      if (pick === y) sfx.group();
      k.say(pick === y ? T.forwardRight(y) : T.pForwardMiss(pick, y), { mood: pick === y ? "happy" : "thinking", then: () => k.say(backAsk(goal), { mood: "curious" }) });
      return;
    }
    if (phase === "backward" && funnel !== null) {
      const z = funnel;
      const y = apply(s.rule, z);
      setRows(addRow(rows, { x: z, y }));
      setSpin((n) => n + 1);
      setOut(y);
      setFunnel(null);
      setPick(null);
      sfx.clack();
      if (y === goal.t) {
        sfx.done();
        setPhase("done");
        onDone();
        k.say(T.backRight(z, goal.t), { mood: "proud", then: () => k.say(T.pNextDo) });
      } else {
        sfx.lookAgain();
        k.say(T.backWrong(z, y, goal.t), { mood: "thinking" });
      }
    }
  };

  const choose = (n: number) => {
    k.cut();
    setPick(n);
    if (phase === "backward") {
      setFunnel(n);
      setOut(null);
    }
    k.say(T.forwardCrank);
  };

  const finding = phase === "find";
  const feeding = finding && tests > 0;
  // The show-me hand: a ball not tried yet into the funnel; once the balls are spent, the rule onto the plate.
  // In the three-suspects round the hand skips 0, the ball that only half separates.
  const balls = Array.from({ length: s.rack[1] - s.rack[0] + 1 }, (_, i) => s.rack[0] + i);
  const guideBall = feeding ? (balls.find((n) => !rows.some((r) => r.x === n) && !(three && n === 0)) ?? null) : null;
  const guideCard = finding && !feeding ? s.rule : null;
  const plateCols: readonly Col[] = three ? s.cards.map((rule) => ({ rule })) : plate ? [{ rule: plate }] : [];
  const cols = phase === "find" ? plateCols : [{ rule: s.rule }];
  const ready = finding ? feeding || funnel !== null : phase === "forward" ? pick !== null : phase === "backward" && funnel !== null;
  const chuteNode =
    phase === "forward" ? (
      <NumberBall text={pick === null ? "?" : `${pick}?`} size={44} />
    ) : phase === "backward" || phase === "done" ? (
      <>
        <TargetBall n={goal.t} />
        {out !== null && <OutBall key={spin} n={out} glow={out === goal.t} />}
      </>
    ) : out !== null ? (
      <OutBall key={spin} n={out} />
    ) : null;

  const hint = finding ? (tests === 0 ? T.hintVerdict : T.hintWarmCard) : phase === "forward" ? T.hintForward : phase === "backward" ? T.hintBackAt(goal.t) : null;
  const options = phase === "forward" ? goal.fOptions : goal.bOptions;
  const plateSlot = three && plate ? s.cards.findIndex((c) => sameRule(c, plate)) : null;
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <Board
            onHold={setHolding}
            machine={
              <Machine
                plate={phase === "find" ? plate : s.rule}
                plateOpen={finding}
                plateUnmarked={holding === "ball"}
                plateGuide={guideCard !== null}
                funnel={funnel}
                funnelOpen={feeding}
                funnelUnmarked={holding === "card"}
                funnelGuide={guideBall !== null && funnel === null}
                crank={ready ? "ready" : "notyet"}
                crankGuide={funnel !== null || (phase === "forward" && pick !== null)}
                spin={spin}
                onCrank={turn}
                tests={finding ? tests : null}
                chute={chuteNode}
              />
            }
            table={<IoTable rows={rows} cols={cols} flash={flash} />}
            under={finding && !three ? <CardTray rules={s.cards} away={plate ? [plate] : []} guide={guideCard} /> : null}
            slots={finding && three ? <MaybeSlots slots={s.cards.map((rule) => ({ rule }))} mode="pieces" gone={plateSlot} narrow guide={guideCard ? s.cards.findIndex((c) => sameRule(c, guideCard)) : null} /> : null}
            bottom={
              finding ? (
                <BallRack from={s.rack[0]} to={s.rack[1]} two={s.rack[1] > 10} disabled={!feeding} guide={guideBall} />
              ) : phase === "done" ? null : (
                <NumberChoices key={phase} options={options} onPick={choose} picked={pick} size={72} guide={pick === null} />
              )
            }
          />
        </PickPlace>
      </Scene>
      <Actions>
        {actions}
        {hint && <Hint key={`${phase}:${tests === 0}`} line={hint} />}
      </Actions>
      <MachineLook />
    </>
  );
}
