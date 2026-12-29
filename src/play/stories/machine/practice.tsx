import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, NumberChoices, PickPlace, Scene, celebrate, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Draw } from "../../kit/index.ts";
import { NumberBall } from "./art.tsx";
import { judge, optionsFor, retarget, setup } from "./draws.ts";
import type { Aim, K } from "./draws.ts";
import { BallRack, Board, CardTray, IoTable, Machine, MachineLook, MaybeSlots, OutBall, TargetBall } from "./parts.tsx";
import type { Col, Holding } from "./parts.tsx";
import { addRow, apply, ruleKey, sameRule } from "./rules.ts";
import type { Row, Rule } from "./rules.ts";
import { T } from "./text.ts";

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
  // Worked out once when the rule is found, so a re-render or a language switch keeps the numbers and their places.
  const [opts, setOpts] = useState<{ forward: readonly number[]; backward: readonly number[] }>({ forward: [], backward: [] });
  const [holding, setHolding] = useState<Holding>(null);

  useHelp(phase === "find" ? T.helpPFind : phase === "forward" ? T.helpForward : phase === "backward" ? T.helpBack : T.helpPDone);

  useEffect(() => {
    k.setHat(null);
    if (s.kind === "bakery") k.say(T.pSceneSteep, { mood: "curious", then: () => k.say(T.pHowSteep) });
    else k.say(T.pScene, { mood: "curious", then: () => k.say(three ? T.pThree : T.pHow) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only: the round's opening lines, once (the round is keyed per draw)

  const forwardAsk = s.kind === "bakery" ? T.pForwardAskSteep : T.pForwardAsk;
  const backAsk = s.kind === "bakery" ? T.pBackAskSteep : T.pBackAsk;

  /** The rule is found: the forward round opens at once, the lines only talk about it. */
  const found = (card: Rule, list: readonly Row[], queue = false) => {
    const a = retarget(s, list);
    sfx.group();
    k.react("hop");
    setGoal(a);
    setOpts(optionsFor(s, a));
    setPhase("forward");
    setFunnel(a.fx);
    setPick(null);
    setOut(null);
    setFlash(null);
    const line = card.kind === "malplus" ? T.pFoundSteep : T.pFound;
    k.say(line, { mood: "happy", queue, then: () => k.say(forwardAsk, { mood: "curious" }) });
  };

  /** The plate checks the card against every row; the line says what it found. */
  const check = (card: Rule, list: readonly Row[], queue: boolean) => {
    const v = judge(card, list, s.cards, three);
    if (v.kind === "found") return found(card, list);
    setFlash(v.kind === "miss" ? v.row.x : null);
    if (v.kind === "miss") {
      // Her card misses a row: a wrong pick, so the line carries no mood of its own.
      k.react("wrongPick");
      k.say(T.cardCross, { queue });
      return;
    }
    // A card that fits but is not alone is no wrong pick: it keeps KI-tty curious.
    k.say(v.kind === "three" ? T.pThree : T.pAlsoFits, { mood: "curious", queue });
  };

  const feed = (n: number): boolean => {
    if (funnel !== null) {
      k.say(T.funnelFull);
      return false;
    }
    if (rows.some((r) => r.x === n)) {
      k.say(T.already);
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
      k.say(T.outRow);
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
      const ask = () => k.say(backAsk, { mood: "curious" });
      if (pick === y) {
        sfx.group();
        k.say(T.forwardRight, { mood: "happy", then: ask });
      } else {
        k.react("wrongPick");
        k.say(T.pForwardMiss, { then: ask });
      }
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
        celebrate(k, "step");
        setPhase("done");
        onDone();
        k.say(T.backRight, { mood: "proud", then: () => k.say(T.pNextDo) });
      } else {
        k.react("wrongPick");
        k.say(T.backWrong);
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
  // The show-me hand: a ball not tried yet into the funnel. Once the balls are spent the kit rings the cards as
  // one decision; it never points at the rule. In the three-suspects round the hand skips 0, which only half separates.
  const balls = Array.from({ length: s.rack[1] - s.rack[0] + 1 }, (_, i) => s.rack[0] + i);
  const guideBall = feeding ? (balls.find((n) => !rows.some((r) => r.x === n) && !(three && n === 0)) ?? null) : null;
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

  const hint = finding ? (tests === 0 ? T.hintVerdict : T.hintWarmCard) : phase === "forward" ? T.hintForward : phase === "backward" ? T.hintBackDown : null;
  const options = phase === "forward" ? opts.forward : opts.backward;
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
            under={finding && !three ? <CardTray rules={s.cards} away={plate ? [plate] : []} /> : null}
            slots={finding && three ? <MaybeSlots slots={s.cards.map((rule) => ({ rule }))} mode="pieces" gone={plateSlot} narrow /> : null}
            bottom={
              finding ? (
                <BallRack from={s.rack[0]} to={s.rack[1]} two={s.rack[1] > 10} disabled={!feeding} guide={guideBall} />
              ) : phase === "done" ? null : (
                <NumberChoices key={phase} options={options} onPick={choose} picked={pick} size={72} />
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
