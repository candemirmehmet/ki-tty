import { useEffect, useId, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BasketSvg, Hint, PickPlace, Piece, Scene, Spot, Txt, celebrate, pick, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { isPrime } from "./logic.ts";
import { RectLook, Ruler, StoneField, TopStrip } from "./parts.tsx";
import type { TickResult } from "./parts.tsx";
import { T } from "./text.ts";

const ONLY: readonly number[] = [2, 3, 4, 5];
const numBi = (v: number): Bi => ({ de: String(v), tr: String(v) });
type Basket = "rect" | "single";

/** Steep B: five number cards from 20 to 30; test only 2, 3, 4 and 5, then sort each card into a basket. */
export function HuntRound({ cards, onDone, actions }: { cards: readonly number[]; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  const uid = useId();
  const [sorted, setSorted] = useState<Readonly<Record<number, Basket>>>({});
  const [cur, setCur] = useState<number | null>(null);
  const [tested, setTested] = useState<Readonly<Record<number, TickResult>>>({});
  const [L, setL] = useState<number | null>(null);
  const [fly, setFly] = useState(0);
  const done = cards.every((v) => sorted[v] !== undefined);
  useHelp(done ? T.helpPDone : T.helpHunt);
  useEffect(() => {
    k.setHat(null);
    k.say(T.huntIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; each practice round is keyed

  const fit = Object.values(tested).includes("new");
  const ready = cur !== null && (fit || ONLY.every((t) => tested[t] !== undefined));

  const tick = (t: number): boolean | void => {
    k.cut();
    if (cur === null) return false;
    const again = tested[t] !== undefined;
    const next = { ...tested, [t]: cur % t === 0 ? ("new" as const) : ("left" as const) };
    setL(t);
    setFly(fly + 1);
    setTested(next);
    if (again) {
      sfx.place();
      k.say(T.tested);
      return;
    }
    if (cur % t === 0) {
      sfx.place();
      k.say(T.huntDecide, { mood: "happy" });
      return;
    }
    // A row length that leaves a rest is a test result, not her mistake: the marker just lands.
    sfx.place();
    k.say(T.left, { mood: "thinking" });
    if (ONLY.every((x) => next[x] !== undefined)) k.say(T.huntDecide, { queue: true });
  };

  const basket = (v: number, which: Basket): boolean | void => {
    k.cut();
    if (cur !== v || !ready) {
      k.say(T.huntTestFirst, { mood: "thinking" });
      return false;
    }
    if (which !== (fit ? "rect" : "single")) {
      k.say(T.huntLook, { mood: "thinking" });
      return false;
    }
    const next = { ...sorted, [v]: which };
    setSorted(next);
    setCur(null);
    setTested({});
    setL(null);
    sfx.group();
    if (cards.every((x) => next[x] !== undefined)) {
      celebrate(k, "task");
      k.say(pick(T.huntDone, cards.find(isPrime) ?? 0), { mood: "proud" });
      k.say(T.pNextDo, { queue: true });
      onDone();
    }
  };

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (piece === "marker") {
      if (spot.startsWith("tick-")) return tick(Number(spot.slice(5)));
      k.cut();
      k.say(T.hintTest);
      return false;
    }
    const v = Number(piece.slice(4));
    if (spot === "path") {
      k.cut();
      if (cur !== null) {
        k.say(ready ? T.huntDecide : T.huntTestFirst, { mood: "thinking" });
        return false;
      }
      setCur(v);
      setTested({});
      setL(null);
      return true;
    }
    if (spot === "basket-rect" || spot === "basket-single") return basket(v, spot === "basket-rect" ? "rect" : "single");
    k.cut();
    k.say(T.hintHunt);
    return false;
  };

  const open = cards.filter((v) => sorted[v] === undefined);
  const first = open[0];
  const lowest = cur === null || ready ? undefined : ONLY.find((t) => tested[t] === undefined);

  const pile = (which: Basket) => (
    <span className="rect-basket-in">
      {cards
        .filter((v) => sorted[v] === which)
        .map((v) => (
          <span key={v}>{v}</span>
        ))}
    </span>
  );

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="rect-board" data-hunt="">
            <TopStrip
              n={cur}
              marker={{ guide: lowest !== undefined, disabled: cur === null || done }}
              mid={
                <div className="rect-cards">
                  {open.map((v) => (
                    <Piece
                      key={v}
                      id={`num-${v}`}
                      label={numBi(v)}
                      className={`rect-numcard${v === cur ? " is-on" : ""}`}
                      disabled={cur !== null && v !== cur}
                      guide={cur === null ? v === first : v === cur && ready}
                    >
                      {v}
                    </Piece>
                  ))}
                </div>
              }
            />
            <Spot id="path" label={T.pathLabel} accepts={cur === null && !done} guide={cur === null && !done} className="rect-path">
              {cur !== null ? (
                <StoneField key={cur} n={cur} L={L} box={{ w: 640, h: 212 }} scope={`rect-h-${uid}-${cur}`} flyKey={fly} waiting={false} />
              ) : (
                <span className="rect-empty-field" />
              )}
            </Spot>
            <Ruler n={cur ?? 0} tested={tested} at={L} flag={null} wash={null} active={cur !== null} marked={!ready} guide={lowest ?? null} only={ONLY} />
            {/* Both baskets take a drop but show no ring: the hand never points at the right one. */}
            <div className="rect-baskets">
              <Spot id="basket-rect" label={T.basketRect} unmarked className="rect-basket">
                {pile("rect")}
                <BasketSvg />
                <Txt line={T.basketRect} />
              </Spot>
              <Spot id="basket-single" label={T.basketSingle} unmarked className="rect-basket">
                {pile("single")}
                <BasketSvg />
                <Txt line={T.basketSingle} />
              </Spot>
            </div>
            <div className="rect-hint">
              <Hint line={done ? T.pNextDo : T.hintHunt} silent={done} />
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions compact>{actions}</Actions>
      <RectLook />
    </>
  );
}
