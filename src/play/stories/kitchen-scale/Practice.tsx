// Practice of kitchen-scale. Normal: weigh a Säckli (2 in 3) or judge KI-tty's "the bigger thing is heavier".
// Steep: lay a recipe's grams with the fewest weights, or add up a kilo and more (sometimes KI-tty says a sum).
// A language switch keeps the round's kind and numbers, empties the board and says its first line again.
import { Fragment, useEffect, useRef, useState } from "react";
import {
  Actions,
  BackArrow,
  Hint,
  JudgeButtons,
  KIT,
  NumberChoices,
  PracticeBar,
  Piece,
  Scene,
  claimRound,
  joined,
  kittyRight,
  randInt,
  sfx,
  tiltOf,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Band, Bi, Draw, Practice as PracticeT } from "../../kit/index.ts";
import { SaeckliSvg, ThingSvg } from "./art.tsx";
import { SACKS, THINGS, bigPair, claimSum, convertOptions, greedyIds, panGrams, relang, twoUnits, weighOptions } from "./draws.ts";
import type { KsRound, PKey, WeightId } from "./draws.ts";
import { FewestBoard } from "./Steps.tsx";
import { PanWeights, Still, Table, Zettel } from "./Table.tsx";
import { SACK_NAME, THING_NAME, T } from "./text.ts";
import { Weigh } from "./Weigh.tsx";

const FULL: readonly WeightId[] = ["w1000", "w500", "w200a", "w200b", "w100", "w50", "w20a", "w20b", "w10"];

function makeRound(n: Draw<PKey>, band: Band): KsRound {
  const base = { g: n.g * 50, t: n.t * 10, x: n.x * 50, slip: randInt(0, 1), sack: SACKS[randInt(0, SACKS.length - 1)], pan: [], placed: {} };
  if (band === "normal") {
    const big = n.kind === 2;
    const truth = kittyRight();
    return { ...base, kind: big ? "big" : "weigh", truth, claim: big, pair: big ? bigPair(truth) : null };
  }
  const convert = n.kind === 1;
  return { ...base, kind: convert ? "convert" : "fewest", truth: kittyRight(), claim: convert && claimRound(), pair: null };
}

type Phase = "start" | "ask" | "check" | "done";

/** The help (Was soll ich tun?) and the hint under the board for a round in a phase. */
export function roundLines(r: KsRound, phase: Phase): { help: Bi; hint: Bi } {
  const done = phase === "done";
  const help: Bi =
    done ? T.practice.doneHelp
    : r.kind === "weigh" ? (phase === "ask" ? T.practice.weighHelp : T.common.help)
    : r.kind === "big" ? (phase === "start" ? T.practice.bigHelp : T.practice.bigCheck)
    : r.kind === "fewest" ? T.common.help
    // A convert claim round shows only Ja / Nein; convertHelp names a number to tap,
    // so the claim keeps bigHint as its help (same as the hint) until the owner gives a line.
    : r.claim ? T.practice.bigHint
    : T.practice.convertHelp;
  const hint: Bi =
    done ? T.practice.doneHint
    : r.kind === "weigh" ? (phase === "ask" ? T.practice.weighHint : T.common.hint)
    : r.kind === "big" ? (phase === "start" ? T.practice.bigHint : T.practice.bigCheck)
    : r.kind === "fewest" ? T.practice.fewestHint
    : r.claim ? T.practice.bigHint
    : T.practice.convertHint;
  return { help, hint };
}

export function PracticeStep({ practice, onBack }: { practice: PracticeT<PKey>; onBack: () => void }) {
  if (!practice.nums) return null;
  return <Round key={practice.round} nums={practice.nums} band={practice.band} practice={practice} onBack={onBack} />;
}

function Round({ nums, band, practice, onBack }: { nums: Draw<PKey>; band: Band; practice: PracticeT<PKey>; onBack: () => void }) {
  const k = useKitty();
  const [r, setR] = useState<KsRound>(() => makeRound(nums, band));
  const [phase, setPhase] = useState<Phase>("start");
  const [options, setOptions] = useState<readonly number[]>(() => (r.kind === "convert" ? convertOptions(r.x) : []));
  const [tried, setTried] = useState<readonly number[]>([]);
  const [open, setOpen] = useState(false);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  // Counts language switches: the board is keyed by it, so a switch rebuilds it (pour, done and the scale's memory).
  const [gen, setGen] = useState(0);

  const opener = () => {
    if (r.kind === "weigh") k.say(T.practice.weigh);
    else if (r.kind === "big") k.say(T.practice.big, { mood: "proud" });
    else if (r.kind === "fewest") k.say(T.practice.fewest);
    else {
      k.say(T.practice.convert);
      if (r.claim) k.say(joined(T.common.iSay, claimSum(r), T.common.gram), { queue: true, mood: "proud" });
    }
  };
  const said = useRef(false);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    opener();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const lastLang = useRef(k.lang);
  useEffect(() => {
    if (lastLang.current === k.lang) return;
    lastLang.current = k.lang;
    k.cut();
    setR((x) => relang(x));
    setPhase("start");
    setTried([]);
    setOpen(false);
    setVerdict(null);
    setGen((n) => n + 1);
    opener();
  }, [k.lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = () => {
    setPhase("done");
    sfx.done();
  };
  const setPan = (pan: readonly WeightId[]) => setR((x) => ({ ...x, pan }));

  // ---- the help and hint of the moment
  const done = phase === "done";
  const { help, hint } = roundLines(r, phase);
  useHelp(help);

  // ---- weigh
  const weighLevel = (pan: readonly WeightId[]) => {
    setPhase("ask");
    setOptions(weighOptions(r.g, pan.map((id) => panGrams([id]))));
    k.say(T.practice.weighAsk, { mood: "thinking" });
  };
  const pickSum = (n: number) => {
    k.cut();
    setOpen(true);
    const right = r.kind === "weigh" ? r.g : 1000 + r.x;
    if (n === right) {
      k.react("cheer");
      k.say(r.kind === "weigh" ? T.practice.weighRight : T.practice.convertRight, { mood: "happy" });
      finish();
      return;
    }
    setTried((t) => [...t, n]);
    k.react("wrongPick");
    k.say(r.kind === "weigh" ? T.practice.weighLook : T.practice.convertLook);
    k.say(T.again, { queue: true });
  };

  // ---- KI-tty's claims (big, convert claim)
  const judge = (yes: "yes" | "no") => {
    k.cut();
    const v = yes === "yes";
    setVerdict(v);
    if (r.kind === "big") {
      setPhase("check");
      k.say(T.practice.bigCheck);
      return;
    }
    setOpen(true);
    finish();
    k.say(T.practice.convertCheck);
    k.say(r.truth ? T.practice.claimRight : T.practice.claimOops, { queue: true, mood: r.truth ? "happy" : "confused" });
    if (v === r.truth) k.say(T.praise, { queue: true });
  };
  const placeThing = (piece: string, spot: string): boolean | void => {
    if (r.kind !== "big" || phase !== "check") return;
    const which = piece === "t-left" ? "left" : piece === "t-right" ? "right" : null;
    const side = spot === "pan-L" ? "L" : spot === "pan-R" ? "R" : null;
    if (!which || !side || r.placed[which]) return;
    k.cut();
    const other = which === "left" ? "right" : "left";
    if (r.placed[other] === side) {
      k.say(T.heavy.other, { mood: "thinking" });
      return false;
    }
    const placed = { ...r.placed, [which]: side };
    setR((x) => ({ ...x, placed }));
    if (placed.left && placed.right) {
      finish();
      k.say(r.truth ? T.practice.bigRight : T.practice.bigOops, { mood: r.truth ? "happy" : "confused" });
      if (verdict === r.truth) k.say(T.praise, { queue: true });
    }
    return true;
  };

  // ---- the board
  let board;
  const data = { kind: r.kind, g: r.g, x: r.x, phase };
  if (r.kind === "weigh") {
    board = (
      <Weigh
        set={FULL}
        pan={r.pan}
        setPan={setPan}
        leftGrams={r.g}
        mode="level"
        left={
          <Still label={SACK_NAME[r.sack]}>
            <SaeckliSvg sack={r.sack} />
          </Still>
        }
        zettel={open ? "show" : "hidden"}
        zettelLit={open}
        done={phase !== "start"}
        onDone={weighLevel}
        round="weigh"
        data={data}
        layout={`ks-p${practice.round}`}
      />
    );
  } else if (r.kind === "fewest") {
    board = (
      <FewestBoard
        target={r.t}
        label={twoUnits(r.t)}
        pan={r.pan}
        setPan={setPan}
        round="fewest"
        data={data}
        layout={`ks-p${practice.round}`}
        onDone={() => {
          finish();
          k.say(T.practice.fewestDone, { mood: "happy" });
          k.say(T.ex.pour, { queue: true });
        }}
      />
    );
  } else if (r.kind === "convert") {
    const ids = greedyIds(1000 + r.x);
    board = (
      <Table
        onPlace={() => undefined}
        tilt={0}
        left={
          <Still label={T.L.pumpkinSmall}>
            <ThingSvg thing="pumpkin" small />
          </Still>
        }
        right={<PanWeights ids={ids} onBack={() => undefined} layout={null} still />}
        zettel={<Zettel grams={1000 + r.x} hidden={!open} lit={open} />}
        round="convert"
        data={{ ...data, weights: ids.length }}
      />
    );
  } else {
    const pair = r.pair ?? bigPair(true);
    const g = (side: "L" | "R") => (["left", "right"] as const).reduce((s, w) => s + (r.placed[w] === side ? THINGS[pair[w]].g : 0), 0);
    const inPan = (side: "L" | "R") =>
      (["left", "right"] as const)
        .filter((w) => r.placed[w] === side)
        .map((w) => (
          <Still key={w} label={THING_NAME[pair[w]]}>
            <ThingSvg thing={pair[w]} />
          </Still>
        ));
    const live = phase === "check";
    board = (
      <Table
        onPlace={placeThing}
        tilt={tiltOf(g("L"), g("R"))}
        left={inPan("L")}
        right={inPan("R")}
        leftSpot={live ? { accepts: r.placed.left !== "L" && r.placed.right !== "L" } : null}
        rightSpot={live ? { accepts: r.placed.left !== "R" && r.placed.right !== "R" } : null}
        side={
          <div className="ks-shelf">
            {(["left", "right"] as const).map((w) =>
              r.placed[w] ? null : (
                <Piece key={w} id={`t-${w}`} label={THING_NAME[pair[w]]} disabled={!live}>
                  <ThingSvg thing={pair[w]} />
                </Piece>
              ),
            )}
          </div>
        }
        round="big"
        data={data}
      />
    );
  }

  const asking = (r.kind === "weigh" && phase === "ask") || (r.kind === "convert" && !r.claim && !done);
  const claiming = !done && ((r.kind === "big" && phase === "start") || (r.kind === "convert" && r.claim));
  return (
    <>
      <Scene>
        <div className="ks-wrap">
          <Fragment key={gen}>{board}</Fragment>
          <div className="ks-hint-row">
            <Hint line={hint} silent={!done && phase === "start" && r.kind !== "weigh"} />
          </div>
        </div>
      </Scene>
      <Actions compact={!asking}>
        {done ? (
          <PracticeBar practice={practice} back={{ label: KIT.back, onClick: onBack }} guide />
        ) : (
          <>
            <BackArrow label={KIT.back} onClick={onBack} />
            {asking && <NumberChoices options={options} onPick={pickSum} tried={tried} text={(n) => `${n} g`} label={T.L.sums} />}
            {claiming && (
              <JudgeButtons
                size="compact"
                choices={[
                  { id: "yes", line: T.practice.yes },
                  { id: "no", line: T.practice.no },
                ]}
                onPick={judge}
              />
            )}
          </>
        )}
      </Actions>
    </>
  );
}
