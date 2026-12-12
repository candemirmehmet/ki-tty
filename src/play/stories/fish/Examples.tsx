// NEW: two shorter worked examples of the same idea (stairs, pocket money), no WHY round.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, CoinSvg, Hint, KIT, MathCard, PickPlace, Piece, Scene, Spot, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import { BallSvg, KiteSvg, KittyTokenSvg, PurseSvg, TillSvg } from "./art.tsx";
import { T } from "./text.ts";

export type ExampleKind = "stairs" | "money";
export const EXAMPLES: readonly ExampleKind[] = ["stairs", "money"];

/** [have, take away] per round: round a is big minus small, round b the other order. */
const NUMS = {
  stairs: { a: [5, 2], b: [2, 5] },
  money: { a: [8, 5], b: [5, 8] },
} as const;

const LINES = {
  stairs: { a: T.stairsA, b: T.stairsB, left: T.stairsLeft, end: T.stairsEnd, doIt: T.stairsDo, help: T.helpStairs },
  money: { a: T.moneyA, b: T.moneyB, left: T.moneyLeft, end: T.moneyEnd, doIt: T.moneyDo, help: T.helpMoney },
};

const TOP_STEP = 5;
const STEP_W = 76;
const STEP_GAP = 4;
const stepHeight = (i: number) => 48 + i * 30;

/** The visible way back inside an example or a practice round. Quiet: the caller plays the page sound (s.go does). */
export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <BigButton tone="plain" quiet onClick={onClick}>
      ◀ <Txt line={KIT.back} />
    </BigButton>
  );
}

/** Marks the one button to press next for the show-me hand, when a back button sits beside it. */
export function TapHere({ children }: { children: ReactNode }) {
  return (
    <span data-guide="tap" className="fi-tap">
      {children}
    </span>
  );
}

export function Example({
  kind,
  onBack,
  onMore,
  onPractice,
}: {
  kind: ExampleKind;
  onBack: () => void;
  onMore: () => void;
  onPractice: () => void;
}) {
  const k = useKitty();
  const L = LINES[kind];
  const [round, setRound] = useState<"a" | "b">("a");
  const [paid, setPaid] = useState<readonly string[]>([]);
  const paidRef = useRef(paid);
  paidRef.current = paid;
  const [over, setOver] = useState(false);
  const [done, setDone] = useState(false);
  const [have, take] = NUMS[kind][round];
  const stop = Math.min(have, take);
  const used = paid.length;

  useEffect(() => {
    k.setHat(null);
    k.say(L.a, { mood: "curious", then: () => k.say(L.doIt) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(!over ? L.help : done ? T.helpChoose : round === "a" ? T.helpNext : null);

  // The kit plays "place" on true and "look again" on false.
  const place = (pieceId: string): boolean => {
    if (over || paidRef.current.length >= stop || paidRef.current.includes(pieceId)) {
      k.say(L.doIt, { mood: "thinking" });
      return false;
    }
    const next = [...paidRef.current, kind === "stairs" ? `step-${paidRef.current.length}` : pieceId];
    paidRef.current = next;
    setPaid(next);
    k.setMood("happy");
    if (next.length < stop) {
      k.later(500, () => k.setMood("curious"));
      return true;
    }
    setOver(true);
    // At once, not in the later: a cut would drop it and leave her without the buttons onward.
    if (round === "b") setDone(true);
    if (round === "a") {
      sfx.group();
      k.later(500, () => {
        k.react("cheer");
        k.say(L.left, { mood: "happy", then: () => k.say(T.toNext) });
      });
    } else {
      k.later(500, () => {
        k.react("search");
        k.say(L.end, {
          mood: "confused",
          then: () => {
            sfx.done();
            k.say(T.sameIdea, { mood: "proud", then: () => k.say(T.choose) });
          },
        });
      });
    }
    return true;
  };

  const startRound = (r: "a" | "b") => {
    k.cut();
    sfx.page();
    paidRef.current = [];
    setPaid([]);
    setOver(false);
    setDone(false);
    setRound(r);
    k.say(r === "a" ? L.a : L.b, { mood: "curious", then: () => k.say(L.doIt) });
  };

  const [aHave, aTake] = NUMS[kind].a;
  const [bHave, bTake] = NUMS[kind].b;
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          {kind === "stairs" ? <Stairs pos={have - used} over={over} /> : <Shop have={have} price={take} paid={paid} over={over} kite={round === "b"} />}
        </PickPlace>
        <div className="fi-eq fi-ex-eq">
          {(round === "b" || over) && (
            <MathCard>
              {aHave} − {aTake} = {aHave - aTake}
            </MathCard>
          )}
          {round === "b" && over && (
            <MathCard>
              {bHave} − {bTake} = <span className="fi-q">?</span>
            </MathCard>
          )}
        </div>
      </Scene>
      <Actions>
        <BackButton onClick={round === "b" ? () => startRound("a") : onBack} />
        {!over && <Hint key={round} line={L.doIt} silent />}
        {over && round === "a" && (
          <>
            <TapHere>
              <BigButton quiet onClick={() => startRound("b")}>
                {k.t(KIT.next)} ▶
              </BigButton>
            </TapHere>
            <Hint line={T.toNext} silent />
          </>
        )}
        {done && (
          <>
            <Hint line={T.chooseHint} silent />
            <BigButton tone="plain" quiet onClick={onMore}>
              <Txt line={T.more} />
            </BigButton>
            <BigButton quiet onClick={onPractice}>
              <Txt line={T.toPractice} /> ▶
            </BigButton>
          </>
        )}
      </Actions>
      <style href="ki-tty-fish-ex" precedence="default">
        {EX_LOOK}
      </style>
    </>
  );
}

/** A staircase from the floor (0) up to step 5; she moves the KI-tty token one step down at a time. */
function Stairs({ pos, over }: { pos: number; over: boolean }) {
  const { calm } = useKitty();
  return (
    <div className="fi-stairs" style={{ width: (TOP_STEP + 1) * (STEP_W + STEP_GAP) - STEP_GAP }}>
      {Array.from({ length: TOP_STEP + 1 }, (_, i) => (
        <Spot key={i} id={`step${i}`} label={T.step(i)} accepts={!over && i === pos - 1} className="fi-step" style={{ height: stepHeight(i) }}>
          {i > 0 ? i : ""}
        </Spot>
      ))}
      <div
        className={`fi-token${calm ? "" : " fi-token-move"}`}
        style={{ left: pos * (STEP_W + STEP_GAP) + (STEP_W - 64) / 2, bottom: stepHeight(pos) }}
      >
        <Piece key={pos} id="kitty" label={T.token} disabled={over || pos === 0} wiggle={!over}>
          <KittyTokenSvg />
        </Piece>
      </div>
    </div>
  );
}

/** Coins in the purse and the till with one slot per franc (or lira) of the price. */
function Shop({ have, price, paid, over, kite }: { have: number; price: number; paid: readonly string[]; over: boolean; kite: boolean }) {
  return (
    <div className="fi-shop">
      <div className="fi-purse">
        <PurseSvg />
        <div className="fi-coins">
          {Array.from({ length: have }, (_, i) => `coin${i}`)
            .filter((id) => !paid.includes(id))
            .map((id) => (
              <Piece key={id} id={id} label={T.coin} disabled={over}>
                <CoinSvg size={48} value={1} />
              </Piece>
            ))}
        </div>
      </div>
      <Spot id="till" label={T.till} accepts={!over} className="fi-till">
        <span className="fi-till-top">
          <TillSvg />
          {kite ? <KiteSvg /> : <BallSvg />}
          <span className="fi-price">
            <Txt line={T.price(price)} />
          </span>
        </span>
        <span className="fi-slots">
          {Array.from({ length: price }, (_, i) => (
            <span key={i} className="fi-slot-coin" data-paid={i < paid.length}>
              {i < paid.length && <CoinSvg size={34} value={1} />}
            </span>
          ))}
        </span>
      </Spot>
    </div>
  );
}

const EX_LOOK = `
.fi-stairs { position: relative; align-self: center; display: flex; align-items: flex-end; gap: ${STEP_GAP}px; height: ${stepHeight(TOP_STEP) + 70}px; }
.pl-spot.fi-step { flex: none; width: ${STEP_W}px; border-radius: 12px 12px 0 0; background: #e8d3ad; box-shadow: inset 0 6px 0 #d4b98a; font-size: 24px; color: #7a5a2c; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 8px; }
.pl-spot.fi-step:first-child { background: #cfe3c4; box-shadow: none; }
.fi-token { position: absolute; z-index: 3; }
.fi-token-move { transition: left 0.4s ease, bottom 0.4s ease; }
.fi-shop { align-self: center; display: flex; align-items: center; gap: 36px; }
.fi-purse { display: flex; align-items: center; gap: 10px; min-width: 260px; min-height: 120px; padding: 10px 16px; background: #fff; border-radius: 24px; box-shadow: 0 6px 0 #0001; }
.fi-coins { display: grid; grid-template-columns: repeat(4, 52px); gap: 4px; }
.pl-spot.fi-till { display: grid; gap: 8px; padding: 12px 16px; background: #fff; border-radius: 24px; box-shadow: 0 6px 0 #0001; }
.fi-till-top { display: flex; align-items: center; gap: 10px; }
.fi-price { padding: 4px 12px; font-size: 22px; background: #fff7d1; border: 2px solid #e0a800; border-radius: 12px; }
.fi-slots { display: grid; grid-template-columns: repeat(4, 38px); gap: 4px; justify-content: center; }
.fi-slot-coin { display: grid; place-items: center; width: 38px; height: 38px; border: 2px dashed #c9b26a; border-radius: 50%; }
.fi-slot-coin[data-paid="true"] { border-color: transparent; }
.fi-ex-eq { gap: 24px; }
.fi-tap { display: inline-flex; }
`;
