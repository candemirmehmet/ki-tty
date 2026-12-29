// The hands-on scale: take the same away from both pans, then share fairly onto plates, until one box
// stands alone. Used by the main scene, the extra examples and practice.
// Only what may be taken now is a Piece; the rest lies quiet and answers a click with what to do instead.
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BalanceScale, BigButton, Hint, PickPlace, Piece, Pile, SHOW_BEAT, Scene, Spot, Txt, sfx, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import { BasketIcon, BoxSvg, EqTrail, Fruit, LOOK, StaticPan, eqOf } from "./parts.tsx";
import type { Bi, Tilt } from "../../kit/index.ts";
import type { Cfg } from "./parts.tsx";
import { T } from "./text.ts";

type Side = "L" | "R";
type Kind = "b" | "i";
type Gone = Readonly<Record<`${Side}${Kind}`, number>>;
type Took = "tipped" | "level" | "share" | "done";

const NONE: Gone = { Lb: 0, Li: 0, Rb: 0, Ri: 0 };
const KINDS = ["b", "i"] as const;
const start = (c: Cfg, s: Side, kind: Kind): number => (s === "L" ? (kind === "b" ? c.lb : c.li) : kind === "b" ? c.rb : c.ri);
const avail = (c: Cfg, g: Gone, s: Side, kind: Kind): number => start(c, s, kind) - g[`${s}${kind}`];
const pairsLeft = (c: Cfg, g: Gone): boolean => KINDS.some((kind) => Math.min(avail(c, g, "L", kind), avail(c, g, "R", kind)) > 0);

/** Everything matched away, as at the end of the take phase. */
function allTaken(c: Cfg): Gone {
  const b = Math.min(c.lb, c.rb);
  const i = Math.min(c.li, c.ri);
  return { Lb: b, Rb: b, Li: i, Ri: i };
}

/** After one side lost something, the other side must follow with the same kind: that side and kind. */
function mustFollow(g: Gone): { side: Side; kind: Kind } | null {
  for (const kind of KINDS) {
    const lead = g[`L${kind}`] - g[`R${kind}`];
    if (lead !== 0) return { side: lead > 0 ? "R" : "L", kind };
  }
  return null;
}

/** True when the scale has a take phase at all. */
export const hasTake = (c: Cfg): boolean => pairsLeft(c, NONE);

interface Props {
  readonly cfg: Cfg;
  /** Start finished (for the steps after the hands-on part). */
  readonly solved?: boolean;
  /** The box shows its number. */
  readonly reveal: boolean;
  /** Count badges on what one box balances (the right pan, or the first plate). */
  readonly shown?: number;
  /** KI-tty shows the first move before she may try (the hand points at "Zeig es mir"). */
  readonly teach?: boolean;
  /** Called once when the box stands alone; `shared` tells whether plates were used. */
  readonly onDone?: (shared: boolean) => void;
  /** One 72 px action row (a number row and its hint), so the Scene keeps 556 px. */
  readonly compact?: boolean;
  readonly children?: ReactNode;
}

export function BalanceBoard({ cfg, solved = false, reveal, shown = 0, teach = false, onDone, compact = false, children }: Props) {
  const k = useKitty();
  const [gone, setGone] = useState<Gone>(() => (solved ? allTaken(cfg) : NONE));
  const [plates, setPlates] = useState<readonly number[] | null>(() => {
    const g = solved ? allTaken(cfg) : NONE;
    const nb = cfg.lb - g.Lb;
    if (nb < 2 || pairsLeft(cfg, g)) return null;
    return Array.from({ length: nb }, () => (solved ? cfg.h : 0));
  });
  const [done, setDone] = useState(solved);
  const [running, setRunning] = useState(false);
  const [shownTake, setShownTake] = useState(false);
  const [shownShare, setShownShare] = useState(false);
  // KI-tty's own moves run in k.later chains: they read the newest state from here.
  const goneRef = useRef(gone);
  const platesRef = useRef(plates);
  const setG = (g: Gone) => {
    goneRef.current = g;
    setGone(g);
  };
  const setP = (p: readonly number[]) => {
    platesRef.current = p;
    setPlates(p);
  };

  const aLb = avail(cfg, gone, "L", "b");
  const aLi = avail(cfg, gone, "L", "i");
  const aRb = avail(cfg, gone, "R", "b");
  const aRi = avail(cfg, gone, "R", "i");
  const onPlates = plates ? plates.reduce((x, y) => x + y, 0) : 0;
  const tilt = (plates ? 0 : Math.sign(aLb * cfg.h + aLi - (aRb * cfg.h + aRi))) as Tilt;
  const taking = !done && !plates;
  const sharing = !done && plates !== null;
  const follow = mustFollow(gone);
  const offerTake = taking && !running && !shownTake && gone === NONE;
  const offerShare = sharing && !running && !shownShare && onPlates === 0;
  const offer = offerTake || offerShare;
  // Not yet: in a teaching round her pieces rest until she has asked for "Zeig es mir".
  const notYet = teach && offer;
  // During KI-tty's own show (running) the kit locks the pieces; the board only drops its own marks.
  const waiting = running || notYet;
  useWatch(running);

  const canTake = (s: Side, kind: Kind): boolean => {
    if (follow) return follow.side === s && follow.kind === kind;
    return Math.min(avail(cfg, gone, "L", kind), avail(cfg, gone, "R", kind)) > 0;
  };

  const finish = (shared: boolean) => {
    k.cut();
    setDone(true);
    sfx.group();
    onDone?.(shared);
  };

  const doTake = (s: Side, kind: Kind): Took => {
    const g = goneRef.current;
    const key = `${s}${kind}` as const;
    const next: Gone = { ...g, [key]: g[key] + 1 };
    setG(next);
    if (mustFollow(next)) return "tipped";
    if (pairsLeft(cfg, next)) return "level";
    const nb = cfg.lb - next.Lb;
    if (nb > 1) {
      setP(Array.from({ length: nb }, () => 0));
      return "share";
    }
    return "done";
  };

  const tookLine = (t: Took, s: Side) => {
    if (t === "tipped") {
      sfx.boing();
      k.say(s === "L" ? T.tippedL : T.tippedR, { mood: "confused" });
    } else if (t === "level") {
      sfx.group();
      k.react("hop");
      k.say(T.level, { mood: "happy" });
    } else if (t === "share") {
      sfx.group();
      k.say(T.share, { mood: "curious" });
    } else finish(false);
  };

  const take = (piece: string): boolean => {
    const s = piece[0] as Side;
    const kind = piece[2] as Kind;
    if (!canTake(s, kind)) return false;
    k.cut();
    tookLine(doTake(s, kind), s);
    return true;
  };

  /** Puts one fruit on plate j; true when all fruit is shared. */
  const addTo = (j: number): boolean => {
    const p = platesRef.current;
    if (!p) return false;
    const next = p.map((n, i) => (i === j ? n + 1 : n));
    setP(next);
    if (next.reduce((x, y) => x + y, 0) === avail(cfg, goneRef.current, "R", "i")) {
      finish(true);
      return true;
    }
    return false;
  };

  const share = (spot: string): boolean => {
    if (!plates) return false;
    const j = Number(spot.slice(1));
    if ((plates[j] ?? 0) > Math.min(...plates)) {
      k.cut();
      k.react("wrongPick");
      k.say(T.fair);
      return false;
    }
    addTo(j);
    return true;
  };

  const place = (piece: string, spot: string): boolean => {
    if (waiting) return false;
    if (taking && spot === "away") return take(piece);
    if (sharing && spot.startsWith("p") && piece.startsWith("R-i")) return share(spot);
    return false;
  };

  // "Schau zu, ich zeige es dir": one pair taken away, or one round of sharing, then "Jetzt du".
  const showTake = () => {
    const kind: Kind = Math.min(aLi, aRi) > 0 ? "i" : "b";
    k.cut();
    setRunning(true);
    setShownTake(true);
    // A show under the badge: everything is locked, and the kit always ends a `then` (B5).
    k.say(T.demoTake1, {
      mood: "curious",
      then: () =>
        k.later(SHOW_BEAT.short, () => {
          doTake("L", kind);
          sfx.boing();
          k.say(T.demoTake2, {
            mood: "thinking",
            then: () =>
              k.later(SHOW_BEAT.short, () => {
                sfx.place();
                const t = doTake("R", kind);
                setRunning(false);
                if (t === "level") k.say(T.demoTakeNow, { mood: "happy" });
                else tookLine(t, "R");
              }),
          });
        }),
    });
  };
  const showShare = () => {
    k.cut();
    setRunning(true);
    setShownShare(true);
    const n = platesRef.current?.length ?? 0;
    const put = (j: number) =>
      k.later(SHOW_BEAT.beat, () => {
        sfx.place();
        if (addTo(j)) {
          setRunning(false);
          return;
        }
        if (j + 1 < n) put(j + 1);
        else {
          setRunning(false);
          k.say(T.demoShareNow, { mood: "happy" });
        }
      });
    k.say(T.demoShare1, { mood: "curious", then: () => put(0) });
  };

  const quiet = () => {
    if (!taking || waiting) return;
    if (follow) k.say(follow.side === "R" ? T.waitRight : T.waitLeft, { mood: "thinking" });
    else k.say(T.noMatch, { mood: "thinking" });
  };

  // What to do now: the hint under the scene and KI-tty's help button follow the current action.
  const now: { hint: Bi; help: Bi; silent: boolean } | null = running
    ? null
    : notYet
      ? { hint: T.hintShow, help: T.helpShow, silent: true }
      : taking && follow
        ? { hint: follow.side === "R" ? T.hintRight : T.hintLeft, help: follow.side === "R" ? T.helpRight : T.helpLeft, silent: true }
        : taking
          ? { hint: T.hintTake, help: T.helpTake, silent: gone !== NONE }
          : sharing
            ? { hint: T.hintShare, help: T.helpShare, silent: onPlates > 0 }
            : null;
  useHelp(now?.help ?? null);

  // The show-me hand: the first piece that may go now, and the plate with the fewest.
  let guideId = "";
  if (taking && !waiting) {
    outer: for (const s of ["L", "R"] as const) {
      for (const kind of KINDS) {
        if (canTake(s, kind) && avail(cfg, gone, s, kind) > 0) {
          guideId = `${s}-${kind}-0`;
          break outer;
        }
      }
    }
  }
  const low = plates ? plates.indexOf(Math.min(...plates)) : -1;

  const value = reveal ? cfg.h : null;
  const still = (id: string, pic: ReactNode) => (
    <span key={id} className={`bl-cell${taking ? " bl-quiet" : ""}`} onClick={quiet}>
      {pic}
    </span>
  );
  const cell = (id: string, label: Bi, pic: ReactNode) => (
    <Piece key={id} id={id} label={label} wiggle={id === guideId} guide={id === guideId} disabled={notYet} className="bl-piece">
      {pic}
    </Piece>
  );
  // `copied`: fruit already shared out. It stays in the pan, pale, so the pan never empties and the level scale stays true.
  const pan = (s: Side, nb: number, ni: number, copied = 0) => {
    const left = s === "L";
    const live = taking || (sharing && !left);
    if (!live) {
      const counted = !plates && !left ? shown : 0;
      return <StaticPan boxes={nb} items={ni} fruit={cfg.fruit} value={value} shown={counted} faded={copied} />;
    }
    const takeB = taking && canTake(s, "b");
    const takeI = !taking || canTake(s, "i");
    const boxes = Array.from({ length: nb }, (_, i) =>
      takeB ? cell(`${s}-b-${i}`, T.box(left), <BoxSvg value={value} />) : still(`${s}-b-${i}`, <BoxSvg value={value} />),
    );
    const items = Array.from({ length: ni - copied }, (_, i) =>
      takeI ? cell(`${s}-i-${i}`, T.piece(cfg.fruit, left), <Fruit kind={cfg.fruit} />) : still(`${s}-i-${i}`, <Fruit kind={cfg.fruit} />),
    );
    const copies = Array.from({ length: copied }, (_, i) => (
      <span key={`${s}-c-${i}`} className="bl-cell bl-copied" aria-hidden="true">
        <Fruit kind={cfg.fruit} />
      </span>
    ));
    return (
      <>
        {boxes}
        {items}
        {copies}
      </>
    );
  };

  // The written trail: the start, where the taking led, and in the end "? = h".
  const first = eqOf(cfg.lb, cfg.li, cfg.rb, cfg.ri);
  const eqs = [first];
  if (plates) {
    const mid = eqOf(aLb, aLi, aRb, aRi);
    if (mid !== first) eqs.push(mid);
    // "? = h" with plates is the answer itself: it waits for her number.
    if (done && reveal) eqs.push(eqOf(1, 0, 0, cfg.h));
  } else {
    const nowEq = eqOf(aLb, aLi, aRb, aRi, tilt);
    if (nowEq !== first) eqs.push(nowEq);
  }
  const current = eqs[eqs.length - 1] ?? first;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="bl-wrap">
            <div className="bl-main">
              <BalanceScale className="bl-scale" left={pan("L", aLb, aLi)} right={pan("R", aRb, aRi, onPlates)} tilt={tilt} label={T.scaleLabel(current)} />
              {plates && (
                <div className="bl-plates">
                  {plates.map((n, j) => (
                    <Spot key={j} id={`p${j}`} label={T.plate(j + 1)} accepts={sharing && !waiting} guide={sharing && !waiting && j === low} className="bl-plate">
                      {n > 0 && <Pile n={n} item={<span className="bl-cell"><Fruit kind={cfg.fruit} size={20} /></span>} shown={j === 0 ? shown : 0} className="bl-pile" />}
                    </Spot>
                  ))}
                </div>
              )}
            </div>
            <div className="bl-side">
              <EqTrail eqs={eqs} />
              {taking && (
                <Spot id="away" label={T.basket} accepts={!waiting} className="bl-basket">
                  <BasketIcon />
                </Spot>
              )}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions compact={compact}>
        {now && <Hint line={now.hint} silent={now.silent} />}
        {offer && (
          <span className="bl-show" data-guide={teach ? "tap" : undefined}>
            <BigButton tone="sun" onClick={offerTake ? showTake : showShare}>
              <Txt line={T.showBtn} />
            </BigButton>
          </span>
        )}
        {children}
      </Actions>
      <style href="ki-tty-balance" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
