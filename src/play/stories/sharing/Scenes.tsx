// The hands-on parts of the main scene: dealing 12 Guetzli onto 3 plates, packing them in bags of 4,
// the 13 Guetzli on 4 plates (KI-tty's claim) and the 3 rows of 4 for the idea.
import { motion } from "motion/react";
import { useState } from "react";
import {
  Actions,
  BigButton,
  CountBadge,
  FLY,
  Hint,
  NumberChoices,
  POP,
  PickPlace,
  Piece,
  SHOW_BEAT,
  Scene,
  Spot,
  TapButton,
  Txt,
  calmMotion,
  celebrate,
  sfx,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Counting } from "../../kit/index.ts";
import { BagSvg, GuetzliSvg, Look, OwnerPic, ownerName } from "./art.tsx";
import type { Owner } from "./art.tsx";
import { T } from "./text.ts";

const DEAL_WHO: readonly Owner[] = ["papa", "mama", "you"];
const COOKIES = Array.from({ length: 12 }, (_, i) => `g${i}`);
const BAG_COOKIES = Array.from({ length: 12 }, (_, i) => `b${i}`);

/**
 * 12 Guetzli dealt like cards: a plate takes its next one only when every plate has as many. KI-tty deals
 * the first round herself (from the "Zeig es mir" click), then she deals. Plates still waiting this round are yellow.
 */
export function DealScene({ onDone }: { onDone: () => void }) {
  const k = useKitty();
  const [on, setOn] = useState<Readonly<Record<string, number>>>({});
  const [demo, setDemo] = useState<"wait" | "run" | "done">("wait");
  const counts = DEAL_WHO.map((_, i) => Object.values(on).filter((p) => p === i).length);
  const low = Math.min(...counts);
  const next = counts.findIndex((c) => c === low);
  useHelp(demo === "done" ? T.helpDeal : T.helpShow);
  useWatch(demo === "run");

  const showMe = () => {
    k.cut();
    setDemo("run");
    k.say(T.dealWatch, {
      mood: "happy",
      then: () => {
        DEAL_WHO.forEach((_, i) =>
          k.later(200 + i * SHOW_BEAT.long, () => {
            sfx.place();
            setOn((o) => ({ ...o, [COOKIES[i] as string]: i }));
          }),
        );
        k.later(200 + DEAL_WHO.length * SHOW_BEAT.long, () => {
          sfx.group();
          setDemo("done");
          k.say(T.dealYou, { mood: "curious" });
        });
      },
    });
  };

  const place = (piece: string, spot: string): boolean => {
    const p = Number(spot.slice(1));
    const mine = counts[p];
    if (demo !== "done" || mine === undefined || on[piece] !== undefined) return false;
    k.cut();
    if (mine > low) {
      k.say(T.dealRule, { mood: "thinking", then: () => k.say(T.hDeal) });
      return false;
    }
    const nextOn = { ...on, [piece]: p };
    setOn(nextOn);
    const total = Object.keys(nextOn).length;
    if (total === COOKIES.length) {
      sfx.group();
      celebrate(k, "task");
      k.say(T.num(total), { mood: "proud", then: onDone });
    } else if (total % DEAL_WHO.length === 0) {
      sfx.group();
      k.react("hop");
      k.say(T.num(total), { then: () => k.say(T.roundDone, { mood: "happy" }) });
    } else k.say(T.num(total));
    return true;
  };

  const ready = demo === "done";
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="sh-row2">
            <div className="sh-tray">
              {COOKIES.filter((c) => on[c] === undefined).map((c, i) => (
                <Piece key={c} id={c} label={T.guetzli} disabled={demo === "wait"} layoutId={k.calm ? undefined : c} wiggle={ready && i === 0} className="sh-cookie">
                  <GuetzliSvg size={40} />
                </Piece>
              ))}
            </div>
            <div className="sh-plates">
              {DEAL_WHO.map((o, i) => (
                <div key={o} className="sh-seat">
                  <span className="sh-who">
                    <OwnerPic o={o} size={40} />
                    <Txt line={ownerName(o)} />
                  </span>
                  <Spot
                    id={`d${i}`}
                    label={T.plateOf(ownerName(o))}
                    accepts={ready}
                    guide={ready && i === next}
                    className={`sh-plate${ready && (counts[i] ?? 0) === low ? " sh-wait" : ""}`}
                  >
                    {COOKIES.filter((c) => on[c] === i).map((c) => (
                      <motion.span key={c} className="sh-c" layoutId={k.calm ? undefined : c} transition={calmMotion(k.calm, FLY)}>
                        <GuetzliSvg size={28} />
                      </motion.span>
                    ))}
                  </Spot>
                </div>
              ))}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {demo === "wait" && (
          <span data-guide="tap" className="sh-tap">
            <BigButton tone="sun" onClick={showMe}>
              <Txt line={T.showMeBtn} />
            </BigButton>
          </span>
        )}
        {demo !== "run" && <Hint line={ready ? T.hDeal : T.hShow} silent />}
      </Actions>
      <Look />
    </>
  );
}

/** The same 12 Guetzli into bags of 4. She guesses the number of bags first, then packs to see. */
export function BagScene({ onDone }: { onDone: () => void }) {
  const k = useKitty();
  const [guess, setGuess] = useState<number | null>(null);
  const [packed, setPacked] = useState<readonly string[]>([]);
  const n = packed.length;
  const full = Math.floor(n / 4);
  useHelp(guess === null ? T.helpGuess : T.helpPack);

  const pick = (g: number) => {
    k.cut();
    sfx.pop();
    setGuess(g);
    k.say(T.packCheck, { mood: "happy", then: () => k.say(T.doPack) });
  };

  const place = (piece: string, spot: string): boolean => {
    if (spot !== "bag" || guess === null || packed.includes(piece)) return false;
    k.cut();
    const next = [...packed, piece];
    setPacked(next);
    const inBag = next.length % 4 || 4;
    if (next.length === BAG_COOKIES.length) {
      sfx.group();
      celebrate(k, "task");
      k.say(T.num(inBag), {
        then: () => k.say(guess === 3 ? T.bagsHit : T.bagsShow, { mood: "proud", then: () => k.say(T.bothWays, { mood: "happy", then: onDone }) }),
      });
    } else if (inBag === 4) {
      sfx.group();
      k.react("hop");
      k.say(T.num(inBag), { then: () => k.say(T.bagFull, { mood: "happy" }) });
    } else k.say(T.num(inBag));
    return true;
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="sh-row2">
            <div className="sh-tray">
              {BAG_COOKIES.filter((c) => !packed.includes(c)).map((c, i) => (
                <Piece key={c} id={c} label={T.guetzli} disabled={guess === null} wiggle={guess !== null && i === 0} className="sh-cookie">
                  <GuetzliSvg size={40} />
                </Piece>
              ))}
            </div>
            <div className="sh-bags">
              {Array.from({ length: full }, (_, b) => (
                <motion.span
                  key={b}
                  className="sh-bag"
                  role="img"
                  aria-label={k.t(T.bagsN(b + 1))}
                  initial={k.calm ? { opacity: 0 } : { scale: 0.8 }}
                  animate={k.calm ? { opacity: 1 } : { scale: 1 }}
                  transition={calmMotion(k.calm, POP)}
                >
                  <BagSvg size={84} closed />
                  <span className="sh-total" data-on="true" style={{ position: "absolute", bottom: 20 }}>
                    4
                  </span>
                </motion.span>
              ))}
              {guess !== null && n < BAG_COOKIES.length && (
                <Spot id="bag" label={T.openBag} className="sh-bag">
                  <BagSvg size={84} />
                  <span className="sh-bag-in">
                    {packed.slice(full * 4).map((c) => (
                      <span key={c} className="sh-c">
                        <GuetzliSvg size={24} />
                      </span>
                    ))}
                  </span>
                </Spot>
              )}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {guess === null ? (
          <div className="sh-guess">
            {/* helpGuess names this set (text.ts:152-155), so it stays 2, 3, 4 with 3 in the middle; section 11 */}
            <NumberChoices options={[2, 3, 4]} text={T.bagsN} onPick={pick} />
            <Hint line={T.bagsPick} silent />
          </div>
        ) : (
          <Hint line={T.doPack} silent />
        )}
      </Actions>
      <Look />
    </>
  );
}

export const REST_WHO: readonly Owner[] = ["papa", "mama", "dede", "you"];

/**
 * 13 Guetzli on 4 plates: 3 each, and the one left over either on Papa's plate (KI-tty's idea) or in
 * the rest box. A click on a plate counts it. Count keys: `p0..p3` per plate, `tot` running totals, `rest`.
 */
export function RestPlates({ extraOnPapa, count, onCount }: { extraOnPapa: boolean; count: Counting; onCount?: (i: number, n: number) => void }) {
  const k = useKitty();
  return (
    <div className="sh-row2">
      <div className="sh-plates">
        {REST_WHO.map((o, i) => {
          const n = 3 + (extraOnPapa && i === 0 ? 1 : 0);
          const shown = count.shown(`p${i}`);
          return (
            <div key={o} className="sh-seat">
              <span className="sh-who">
                <OwnerPic o={o} size={38} />
                <Txt line={ownerName(o)} />
              </span>
              <TapButton
                quiet
                className="sh-plate"
                data-extra={extraOnPapa && i === 0}
                aria-label={k.t(T.plateCount(ownerName(o), n))}
                disabled={!onCount}
                onClick={() => onCount?.(i, n)}
              >
                {Array.from({ length: n }, (_, j) => (
                  <span key={j} className="sh-c" data-extra={j === 3}>
                    <GuetzliSvg size={28} />
                    {shown > j && <CountBadge n={j + 1} />}
                  </span>
                ))}
              </TapButton>
              <span className="sh-total" data-on={count.shown("tot") > i}>
                {(i + 1) * 3}
              </span>
            </div>
          );
        })}
      </div>
      <div className="sh-restbox" role="img" aria-label={k.t(T.restBox)}>
        {!extraOnPapa && (
          <motion.span className="sh-c" layoutId={k.calm ? undefined : "extra"} transition={calmMotion(k.calm, FLY)}>
            <GuetzliSvg size={34} />
            {count.shown("rest") > 0 && <CountBadge n={13} />}
          </motion.span>
        )}
        <Txt line={T.rest} />
      </div>
    </div>
  );
}

/** The 12 Guetzli from the deal, plate under plate: 3 rows of 4 with running totals (count key `rows`). */
export function IdeaRows({ count }: { count: Counting }) {
  const k = useKitty();
  return (
    <div className="sh-rows" role="img" aria-label={k.t(T.rowsPic)}>
      {DEAL_WHO.map((o, r) => (
        <div key={o} className="sh-rowline">
          <span className="sh-who">
            <OwnerPic o={o} size={34} />
            <Txt line={ownerName(o)} />
          </span>
          {Array.from({ length: 4 }, (_, c) => (
            <GuetzliSvg key={c} size={40} />
          ))}
          <span className="sh-total" data-on={count.shown("rows") > r}>
            {(r + 1) * 4}
          </span>
        </div>
      ))}
    </div>
  );
}
