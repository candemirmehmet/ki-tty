import { useEffect, useState } from "react";
import { Actions, BigButton, Hint, KIT, MoreExamples, PickPlace, Scene, Txt, at, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, Who } from "../../kit/index.ts";
import { BallRack, Board, IoTable, Machine, MachineLook, MaybeSlots, OutBall } from "./parts.tsx";
import type { Col } from "./parts.tsx";
import { apply, fitsAll, mal, plus } from "./rules.ts";
import type { Row, Rule } from "./rules.ts";
import { T } from "./text.ts";

/** One more worked example: two named suspects on the slots, one test ball decides. */
interface Example {
  readonly people: readonly Who[];
  readonly row: Row;
  readonly suspects: readonly [Col, Col];
  readonly rule: Rule;
  readonly rack: readonly [from: number, to: number];
  readonly scene: Bi;
  readonly named: Bi;
  readonly done: Bi;
}

export const EXAMPLES: readonly Example[] = [
  {
    people: ["babaanne", "dede"],
    row: { x: 2, y: 6 },
    suspects: [
      { rule: plus(4), who: "babaanne" },
      { rule: mal(3), who: "dede" },
    ],
    rule: mal(3),
    rack: [0, 10],
    scene: T.eggScene,
    named: T.eggSuspects,
    done: T.eggDone,
  },
  {
    people: ["papa", "mama", "dede"],
    row: { x: 3, y: 6 },
    suspects: [
      { rule: mal(2), who: "papa" },
      { rule: plus(3), who: "mama" },
    ],
    rule: plus(3),
    rack: [1, 10],
    scene: T.liftScene,
    named: T.liftSuspects,
    done: T.liftDone,
  },
];

/**
 * One extra example: feed one separating ball, crank, then drag the card with only ticks onto the plate.
 * "Zurück zum Trick" is always there; "Noch ein Beispiel" and "Jetzt üben" once it is done.
 */
export function ExampleScene({ ex, onBack, onMore, onPractice }: { ex: Example; onBack: () => void; onMore?: () => void; onPractice: () => void }) {
  const k = useKitty();
  const [rows, setRows] = useState<readonly Row[]>([ex.row]);
  const [funnel, setFunnel] = useState<number | null>(null);
  const [tested, setTested] = useState<number | null>(null);
  const [plate, setPlate] = useState<number | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const [spin, setSpin] = useState(0);
  const done = plate !== null;

  useHelp(done ? (onMore ? T.helpExDone : T.helpExDoneLast) : tested !== null ? T.helpVerdict : T.exHelp);

  useEffect(() => {
    k.setHat(null);
    k.say(ex.scene, { mood: "curious", then: () => k.say(ex.named, { then: () => k.say(T.exDo) }) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only: the example's opening lines, once (the scene is keyed per example)

  const place = (piece: string, spot: string): boolean => {
    k.cut();
    const [kind, id] = piece.split(":");
    if (kind === "ball" && tested === null) {
      const n = Number(id);
      if (funnel !== null) {
        k.say(T.funnelFull);
        return false;
      }
      if (n === ex.row.x) {
        k.say(T.exAgree);
        return false;
      }
      setFunnel(n);
      return true;
    }
    if (kind === "slot" && spot === "plate" && tested !== null && !done) {
      const i = Number(id);
      const suspect = ex.suspects[i];
      if (suspect === undefined) return false;
      const card = suspect.rule;
      if (!fitsAll(card, rows)) {
        setFlash(tested);
        k.react("wrongPick");
        k.say(T.cardCross);
        return false;
      }
      setPlate(i);
      setFlash(null);
      sfx.group();
      k.react("hop");
      k.say(ex.done, { mood: "proud", then: () => k.say(onMore ? T.hintIdea : T.exLastDo) });
      return true;
    }
    return false;
  };

  const turn = () => {
    k.cut();
    if (funnel === null) {
      k.say(T.crankEmpty);
      return;
    }
    const y = apply(ex.rule, funnel);
    setRows([...rows, { x: funnel, y }]);
    setTested(funnel);
    setFunnel(null);
    setSpin((n) => n + 1);
    sfx.clack();
    sfx.pop();
    k.say(T.outRow);
  };

  const feeding = tested === null;
  // The hand takes ball 1 (both racks have it; 0 would mean no guests), or 2 if 1 were the agreeing ball.
  const guideBall = feeding && funnel === null ? (ex.row.x === 1 ? 2 : 1) : null;
  const hint = done ? null : feeding ? T.hintFeed : T.hintVerdict;
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <Board
            people={ex.people}
            machine={
              <Machine
                plate={plate === null ? null : at(ex.suspects, plate, "suspect").rule}
                plateOpen={tested !== null && !done}
                funnel={funnel}
                funnelOpen={feeding}
                funnelGuide={guideBall !== null}
                crank={feeding ? "ready" : "notyet"}
                crankGuide={funnel !== null}
                spin={spin}
                onCrank={turn}
                tests={feeding ? 1 : 0}
                chute={tested !== null ? <OutBall key={spin} n={apply(ex.rule, tested)} /> : null}
              />
            }
            table={<IoTable rows={rows} cols={ex.suspects} flash={flash} />}
            slots={<MaybeSlots slots={ex.suspects} mode={tested !== null && !done ? "pieces" : "still"} gone={plate} />}
            bottom={<BallRack from={ex.rack[0]} to={ex.rack[1]} disabled={!feeding} guide={guideBall} />}
          />
        </PickPlace>
        {hint && <Hint line={hint} />}
      </Scene>
      <Actions>
        <BigButton tone="plain" quiet onClick={onBack}>
          ◀ <Txt line={T.toIdea} />
        </BigButton>
        {done && onMore && (
          <MoreExamples line={T.exMore} quiet guide onClick={onMore} />
        )}
        {done && (
          // Hand-made, not PractiseButton: that adds a visible arrow to "Jetzt üben" (text freeze).
          <BigButton tone="go" guide={!onMore} onClick={onPractice}>
            <Txt line={KIT.practise} />
          </BigButton>
        )}
      </Actions>
      <MachineLook />
    </>
  );
}
