// Practice: a new random set of things each round. Normal: guess all, then test. Steep: order three
// things from "floats high" to "sinks", test, then pick the rule that fits all three.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, PickPlace, Piece, Scene, Spot, Txt, WhyChooser, sfx, shuffle, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Draw, PracticeSpec } from "../../kit/index.ts";
import { LevelIcon, ThingPic } from "./art.tsx";
import type { ThingId } from "./art.tsx";
import { Lab, labHint } from "./Lab.tsx";
import type { LabPhase } from "./Lab.tsx";
import { LEVEL_WORD, LOOK, Outcome, POOL, ResultTable, TubView, floats } from "./parts.tsx";
import type { Level, Thing } from "./parts.tsx";
import { NAMES, T } from "./text.ts";

type K = "a" | "b" | "c" | "d";
const LAST = POOL.length - 1;
const at = (i: number): Thing => POOL[i] ?? POOL[0]!;
const bigFail = (t: Thing): boolean => t.big === floats(t);
const heavyFail = (t: Thing): boolean => t.heavy === floats(t);

function setOf(n: Draw<K>, band: Band): Thing[] {
  return (band === "steep" ? [n.a, n.b, n.c] : [n.a, n.b, n.c, n.d]).map(at);
}

// Indices kept in increasing order, so a new round is always a new set of things.
export const PRACTICE: PracticeSpec<K> = {
  normal: { a: [0, LAST], b: [0, LAST], c: [0, LAST], d: [0, LAST] },
  steep: { a: [0, LAST], b: [0, LAST], c: [0, LAST], d: [0, 0] },
  where: (n, band) => {
    const ids = band === "steep" ? [n.a, n.b, n.c] : [n.a, n.b, n.c, n.d];
    if (!ids.every((x, i) => i === 0 || x > (ids[i - 1] ?? -1))) return false;
    const set = setOf(n, band);
    if (band === "normal") return set.some(floats) && set.some((t) => !floats(t));
    return new Set(set.map((t) => t.level)).size === 3 && (set.some(bigFail) || set.some(heavyFail));
  },
};

export function FsRound({ nums, band, children }: { nums: Draw<K>; band: Band; children: ReactNode }) {
  const [things] = useState(() => shuffle(setOf(nums, band)));
  return band === "steep" ? <SteepRound things={things}>{children}</SteepRound> : <NormalRound things={things}>{children}</NormalRound>;
}

function NormalRound({ things, children }: { things: readonly Thing[]; children: ReactNode }) {
  const k = useKitty();
  const [phase, setPhase] = useState<LabPhase>("guess");
  const hint = labHint(phase, "allFirst");
  useEffect(() => {
    k.setHat(null);
    k.say(T.pIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Scene>
        <Lab
          things={things}
          mode="allFirst"
          onPhase={setPhase}
          onDone={(g) => {
            sfx.done();
            k.react("cheer");
            const surprise = things.find((t) => g[t.id] && (g[t.id] === "float") !== floats(t));
            k.say(surprise ? T.pSurprise(surprise.id) : T.pSame, { mood: "proud", then: () => k.say(T.pMore, { mood: "curious" }) });
          }}
        />
      </Scene>
      <Actions>
        {hint && <Hint line={hint} silent />}
        {children}
      </Actions>
      <style href="ki-tty-float-sink" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

const LEVELS: readonly Level[] = [0, 1, 2];
type Phase = "order" | "tested" | "rule" | "done";

function SteepRound({ things, children }: { things: readonly Thing[]; children: ReactNode }) {
  const k = useKitty();
  const [slots, setSlots] = useState<Readonly<Partial<Record<Level, ThingId>>>>({});
  const [phase, setPhase] = useState<Phase>("order");
  const [hi, setHi] = useState<ThingId | null>(null);
  const other = things.some(bigFail) ? "big" : "heavy";

  useEffect(() => {
    k.setHat(null);
    k.say(T.sIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const placedAt = (id: ThingId): Level | undefined => LEVELS.find((l) => slots[l] === id);
  const full = LEVELS.every((l) => slots[l]);
  const todo = phase === "order" ? (full ? "test" : "order") : phase === "rule" ? "rule" : null;
  useHelp(todo === "order" ? T.helpOrder : todo === "test" ? T.helpTest : todo === "rule" ? T.helpRule : null);

  const place = (piece: string, spot: string): boolean => {
    const level = LEVELS.find((l) => `lv${l}` === spot);
    const t = things.find((x) => x.id === piece);
    k.cut();
    if (phase !== "order" || level === undefined || !t || slots[level]) {
      k.say(T.taken, { mood: "thinking" });
      return false;
    }
    const next = { ...slots, [level]: t.id };
    setSlots(next);
    if (LEVELS.every((l) => next[l])) k.say(T.sReady, { mood: "curious" });
    return true;
  };

  const takeBack = (l: Level) => {
    if (phase !== "order" || !slots[l]) return;
    k.cut();
    sfx.tap();
    setSlots({ ...slots, [l]: undefined });
  };

  const test = () => {
    k.cut();
    sfx.whoosh();
    setPhase("tested");
    const same = things.every((t) => placedAt(t.id) === t.level);
    k.say(same ? T.sSameOrder : T.sOtherOrder, {
      mood: same ? "happy" : "thinking",
      then: () => {
        setPhase("rule");
        k.say(T.sRuleQ, { mood: "curious" });
      },
    });
  };

  const rule = (id: string) => {
    k.cut();
    setHi(null);
    if (id === "size") {
      setPhase("done");
      sfx.done();
      k.react("cheer");
      k.say(T.sRuleRight, { mood: "proud", then: () => k.say(T.pMore, { mood: "curious" }) });
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
    const t = things.find(other === "big" ? bigFail : heavyFail) ?? things[0]!;
    setHi(t.id);
    const line: Bi =
      other === "big" ? (t.big ? T.bigFloats(t.id) : T.smallSinks(t.id)) : t.heavy ? T.heavyFloats(t.id) : T.lightSinks(t.id);
    k.say(line, { then: () => k.say(T.ruleNotAll, { mood: "curious" }) });
  };

  const tested = phase !== "order";
  const rows = things.map((t) => {
    const mine = placedAt(t.id);
    return {
      t,
      pic: <ThingPic id={t.id} size={38} />,
      tip: mine === undefined ? null : <Outcome level={mine} two={false} />,
      got: <Outcome level={t.level} two={false} />,
      hi: hi === t.id,
    };
  });

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="fs-lab">
            <TubView order={things} inTub={tested ? things.map((t) => t.id) : []} accepts={false} highlight={hi} />
            {tested ? (
              <ResultTable rows={rows} tipHead={T.yourPlace} />
            ) : (
              <div className="fs-col">
                <div className="fs-pile" data-guide={full ? undefined : "tap"}>
                  {things
                    .filter((t) => placedAt(t.id) === undefined)
                    .map((t, i) => (
                      <Piece key={t.id} id={t.id} label={NAMES[t.id]} wiggle={i === 0} className="fs-piece">
                        <ThingPic id={t.id} size={44} />
                      </Piece>
                    ))}
                </div>
                <div className="fs-order">
                  {LEVELS.map((l) => {
                    const id = slots[l];
                    const word = LEVEL_WORD[l] ?? T.sink;
                    return (
                      <Spot
                        key={l}
                        id={`lv${l}`}
                        label={id ? T.slotWith(id, word) : T.slot(word)}
                        accepts={!id}
                        onClick={() => takeBack(l)}
                        className="fs-slot"
                      >
                        <span>{id ? <ThingPic id={id} size={44} /> : <LevelIcon level={l} size={34} />}</span>
                        <Txt line={word} />
                      </Spot>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {todo === "order" && <Hint line={T.hintOrder} silent />}
        {todo === "test" && (
          <>
            <span data-guide="tap">
              <BigButton tone="sun" onClick={test}>
                <Txt line={T.testBtn} />
              </BigButton>
            </span>
            <Hint line={T.hintTest} silent />
          </>
        )}
        {todo === "rule" && <Hint line={T.hintRule} silent />}
        {phase === "rule" && (
          <WhyChooser
            prompt={null}
            reasons={[
              { id: "size", text: T.ruleSize },
              { id: other, text: other === "big" ? T.ruleBig : T.ruleHeavy },
            ]}
            onPick={rule}
          />
        )}
        {(phase === "done" || phase === "order") && children}
      </Actions>
      <style href="ki-tty-float-sink" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
