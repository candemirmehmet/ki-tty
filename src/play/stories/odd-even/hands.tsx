// The two hands-on parts: pairing socks from the line, and two baskets whose lonely socks meet.
import { motion } from "motion/react";
import { useState } from "react";
import { CountBadge, FLY, PickPlace, Piece, SHOW_BEAT, Spot, Txt, calmMotion, celebrate, sfx, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { LonelySock, SockPair, SockPile, SockSvg } from "./art.tsx";
import { T } from "./text.ts";

/**
 * n socks on the washing line, ceil(n / 2) pockets of two below. Any sock fits any free place, so an odd
 * n always leaves exactly one pocket half empty. `shown` puts badges on the full pockets, in order.
 * `first`: KI-tty has put the first sock into the first pocket (her demo; it flies there when it turns on).
 * It never takes a sock or a place she has used herself. `onPlace` runs on each sock she puts in.
 */
export function PairUp({ n, shown, onDone, first = false, onPlace }: { n: number; shown: number; onDone: () => void; first?: boolean; onPlace?: () => void }) {
  const k = useKitty();
  const pockets = Math.ceil(n / 2);
  const socks = Array.from({ length: n }, (_, i) => `oe-sock${i}`);
  const [own, setOwn] = useState<Readonly<Record<string, string>>>({});
  const given: Readonly<Record<string, string>> = first && !own["oe-p0a"] && !Object.values(own).includes("oe-sock0") ? { "oe-p0a": "oe-sock0" } : {};
  const placed = { ...given, ...own };
  const used = Object.values(placed);
  const spot = (p: number, side: number) => `oe-p${p}${side ? "b" : "a"}`;
  const full = (p: number, m: Readonly<Record<string, string>>) => Boolean(m[spot(p, 0)] && m[spot(p, 1)]);
  const done = used.length === n;

  const place = (piece: string, id: string): boolean => {
    const p = Array.from({ length: pockets }, (_, i) => i).find((i) => spot(i, 0) === id || spot(i, 1) === id);
    if (p === undefined || placed[id] || used.includes(piece) || !socks.includes(piece)) {
      k.say(T.taken, { mood: "thinking" });
      return false;
    }
    setOwn({ ...own, [id]: piece });
    onPlace?.();
    const next = { ...placed, [id]: piece };
    if (full(p, next)) sfx.group();
    if (Object.keys(next).length === n) {
      celebrate(k, "step");
      k.react("dance");
      k.later(SHOW_BEAT.beat, onDone);
    } else if (full(p, next)) k.react("hop");
    return true;
  };

  let pairNo = 0;
  return (
    <PickPlace onPlace={place}>
      <div className="oe-hang">
        <div className="oe-line">
          {socks
            .filter((id) => !used.includes(id))
            .map((id, i) => (
              <Piece key={id} id={id} label={T.sock} layoutId={k.calm ? undefined : id} wiggle={i === 0} className="oe-piece">
                <span className="oe-peg" />
                <SockSvg size={34} />
              </Piece>
            ))}
        </div>
        <div className="oe-pockets">
          {Array.from({ length: pockets }, (_, p) => {
            const isFull = full(p, placed);
            const no = isFull ? ++pairNo : 0;
            return (
              <div key={p} className="oe-pocket" data-full={isFull} data-lonely={done && !isFull}>
                {[0, 1].map((side) => {
                  const id = spot(p, side);
                  const sock = placed[id];
                  return (
                    <Spot key={id} id={id} label={sock ? T.sockIn(p + 1) : T.slot(p + 1)} accepts={!sock} className="oe-slot">
                      {sock ? (
                        <motion.span layoutId={k.calm ? undefined : sock} transition={calmMotion(k.calm, FLY)}>
                          <SockSvg size={34} flip={side === 1} />
                        </motion.span>
                      ) : (
                        <SockSvg size={30} ghost />
                      )}
                    </Spot>
                  );
                })}
                {isFull && shown >= no && <CountBadge n={no} />}
              </div>
            );
          })}
        </div>
      </div>
    </PickPlace>
  );
}

/**
 * Two baskets of `a` and `b` socks as pairs. The lonely sock of the first odd basket (the mover) goes to
 * the other basket. If both are odd, the two lonely socks become a fresh pair in the middle. With `drag`
 * she moves it herself (`dragOn` unlocks it); otherwise `joined` shows the result.
 */
export function Baskets({
  a,
  b,
  joined,
  shown = 0,
  drag = false,
  dragOn = true,
  onJoin,
  titles,
}: {
  a: number;
  b: number;
  joined: boolean;
  shown?: number;
  drag?: boolean;
  dragOn?: boolean;
  onJoin?: () => void;
  titles?: readonly [Bi, Bi];
}) {
  const k = useKitty();
  const odd = [a % 2 === 1, b % 2 === 1] as const;
  const mover = odd[0] ? 0 : odd[1] ? 1 : null;
  const target = mover === 0 ? 1 : 0;
  const both = odd[0] && odd[1];
  const pairs = [Math.floor(a / 2), Math.floor(b / 2)] as const;
  const fly = k.calm ? undefined : "oe-lone";

  const lone = (i: 0 | 1) => {
    const isMover = mover === i;
    const isTarget = mover !== null && target === i;
    if (joined) return !both && isTarget ? <LonelySock layoutId="oe-lone" /> : null;
    if (drag && isMover && odd[i]) {
      return (
        <Piece id="oe-lone" label={T.loneFrom(i + 1)} disabled={!dragOn} wiggle={dragOn} layoutId={fly} className="oe-lone-btn">
          <SockSvg size={28} />
        </Piece>
      );
    }
    if (drag && isTarget) {
      return (
        <Spot id="oe-target" label={odd[i] ? T.loneFrom(i + 1) : T.placeIn(i + 1)} accepts={dragOn} className="oe-lone-btn">
          {odd[i] ? <LonelySock /> : <SockSvg size={26} ghost />}
        </Spot>
      );
    }
    return odd[i] ? <LonelySock layoutId={isMover ? "oe-lone" : undefined} /> : null;
  };

  const basket = (i: 0 | 1) => (
    <div className="oe-basket">
      <h3>
        <Txt line={titles?.[i] ?? T.basketN(i === 0 ? a : b)} />
      </h3>
      <SockPile n={i === 0 ? a : b} lonely={false} offset={i === 0 ? 0 : pairs[0]} shown={shown} extra={lone(i)} />
    </div>
  );

  const fresh = joined && both;
  const view = (
    <div className="oe-baskets">
      {basket(0)}
      <div className="oe-mid">
        <span aria-hidden="true">+</span>
        {fresh && (
          <>
            <SockPair
              fresh
              n={shown > pairs[0] + pairs[1] ? pairs[0] + pairs[1] + 1 : undefined}
              lead={
                <motion.span layoutId={fly} style={{ display: "inline-flex" }}>
                  <SockSvg size={28} />
                </motion.span>
              }
            />
            <h3>
              <Txt line={T.newPair} />
            </h3>
          </>
        )}
      </div>
      {basket(1)}
    </div>
  );

  if (!drag) return view;
  return (
    <PickPlace
      onPlace={(piece, id) => {
        if (piece !== "oe-lone" || id !== "oe-target" || joined || !dragOn) return false;
        onJoin?.();
        return true;
      }}
    >
      {view}
    </PickPlace>
  );
}
