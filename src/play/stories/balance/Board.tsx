// The hands-on scale: take the same away from both pans, then share fairly onto plates, until one box
// stands alone. Used by the main scene, the extra examples and practice.
import { useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, PickPlace, Piece, Pile, Scene, Spot, sfx, useKitty } from "../../kit/index.ts";
import { BasketIcon, BoxSvg, EqTrail, Fruit, LOOK, Scale, StaticPan, eqOf } from "./parts.tsx";
import type { Bi } from "../../kit/index.ts";
import type { Cfg } from "./parts.tsx";
import { T } from "./text.ts";

type Side = "L" | "R";
type Kind = "b" | "i";
type Gone = Readonly<Record<`${Side}${Kind}`, number>>;

const NONE: Gone = { Lb: 0, Li: 0, Rb: 0, Ri: 0 };
const start = (c: Cfg, s: Side, kind: Kind): number => (s === "L" ? (kind === "b" ? c.lb : c.li) : kind === "b" ? c.rb : c.ri);
const avail = (c: Cfg, g: Gone, s: Side, kind: Kind): number => start(c, s, kind) - g[`${s}${kind}`];
const pairsLeft = (c: Cfg, g: Gone): boolean =>
  (["b", "i"] as const).some((kind) => Math.min(avail(c, g, "L", kind), avail(c, g, "R", kind)) > 0);

/** Everything matched away, as at the end of the take phase. */
function allTaken(c: Cfg): Gone {
  const b = Math.min(c.lb, c.rb);
  const i = Math.min(c.li, c.ri);
  return { Lb: b, Rb: b, Li: i, Ri: i };
}

interface Props {
  readonly cfg: Cfg;
  /** Start finished (for the steps after the hands-on part). */
  readonly solved?: boolean;
  /** The box shows its number. */
  readonly reveal: boolean;
  /** Count badges on what one box balances (the right pan, or the first plate). */
  readonly shown?: number;
  /** Called once when the box stands alone; `shared` tells whether plates were used. */
  readonly onDone?: (shared: boolean) => void;
  readonly children?: ReactNode;
}

export function BalanceBoard({ cfg, solved = false, reveal, shown = 0, onDone, children }: Props) {
  const k = useKitty();
  const [gone, setGone] = useState<Gone>(() => (solved ? allTaken(cfg) : NONE));
  const [plates, setPlates] = useState<readonly number[] | null>(() => {
    const g = solved ? allTaken(cfg) : NONE;
    const nb = cfg.lb - g.Lb;
    if (nb < 2 || pairsLeft(cfg, g)) return null;
    return Array.from({ length: nb }, () => (solved ? cfg.h : 0));
  });
  const [done, setDone] = useState(solved);

  const aLb = avail(cfg, gone, "L", "b");
  const aLi = avail(cfg, gone, "L", "i");
  const aRb = avail(cfg, gone, "R", "b");
  const aRi = avail(cfg, gone, "R", "i");
  const onPlates = plates ? plates.reduce((x, y) => x + y, 0) : 0;
  const tilt = plates ? 0 : Math.sign(aLb * cfg.h + aLi - (aRb * cfg.h + aRi));
  const taking = !done && !plates;
  const sharing = !done && plates !== null;

  const finish = (shared: boolean) => {
    setDone(true);
    sfx.group();
    onDone?.(shared);
  };

  const take = (piece: string): boolean => {
    const s = piece[0] as Side;
    const kind = piece[2] as Kind;
    const o: Side = s === "L" ? "R" : "L";
    const mine = gone[`${s}${kind}`];
    const theirs = gone[`${o}${kind}`];
    if (mine > theirs) {
      k.say(T.otherFirst, { mood: "thinking" });
      return false;
    }
    if (mine === theirs && avail(cfg, gone, o, kind) === 0) {
      k.say(T.noMatch, { mood: "thinking" });
      return false;
    }
    const next: Gone = { ...gone, [`${s}${kind}`]: mine + 1 };
    setGone(next);
    if (mine + 1 > theirs) {
      sfx.boing();
      k.react("tumble", { item: kind === "b" ? <BoxSvg size={36} /> : <Fruit kind={cfg.fruit} size={36} /> });
      k.say(T.tipped, { mood: "confused" });
      return true;
    }
    if (pairsLeft(cfg, next)) {
      sfx.group();
      k.react("hop");
      k.say(T.level, { mood: "happy" });
      return true;
    }
    const nb = cfg.lb - next.Lb;
    if (nb > 1) {
      sfx.group();
      setPlates(Array.from({ length: nb }, () => 0));
      k.say(T.share(nb), { mood: "curious" });
    } else finish(false);
    return true;
  };

  const share = (spot: string): boolean => {
    if (!plates) return false;
    const j = Number(spot.slice(1));
    const have = plates[j] ?? 0;
    if (have > Math.min(...plates)) {
      k.say(T.fair, { mood: "thinking" });
      return false;
    }
    const next = plates.map((n, i) => (i === j ? n + 1 : n));
    setPlates(next);
    if (next.reduce((x, y) => x + y, 0) === aRi) finish(true);
    return true;
  };

  const place = (piece: string, spot: string): boolean => {
    if (taking && spot === "away") return take(piece);
    if (sharing && spot.startsWith("p") && piece.startsWith("R-i")) return share(spot);
    return false;
  };

  const value = reveal ? cfg.h : null;
  const cell = (id: string, label: Bi, pic: ReactNode, i: number) => (
    <Piece key={id} id={id} label={label} wiggle={i === 0} className="bl-piece">
      {pic}
    </Piece>
  );
  const pan = (s: Side, nb: number, ni: number) => {
    const left = s === "L";
    const live = taking || (sharing && !left);
    if (!live) {
      const counted = !plates && !left ? shown : 0;
      return <StaticPan boxes={nb} items={ni} fruit={cfg.fruit} value={value} shown={counted} />;
    }
    const boxes = Array.from({ length: nb }, (_, i) =>
      taking ? cell(`${s}-b-${i}`, T.box(left), <BoxSvg value={value} />, i) : (
        <span key={`${s}-b-${i}`} className="bl-cell">
          <BoxSvg value={value} />
        </span>
      ),
    );
    const items = Array.from({ length: ni }, (_, i) => cell(`${s}-i-${i}`, T.piece(cfg.fruit, left), <Fruit kind={cfg.fruit} />, nb + i));
    return (
      <>
        {boxes}
        {items}
      </>
    );
  };

  // The written trail: the start, where the taking led, and in the end "? = h".
  const first = eqOf(cfg.lb, cfg.li, cfg.rb, cfg.ri);
  const eqs = [first];
  if (plates) {
    const mid = eqOf(aLb, aLi, aRb, aRi);
    if (mid !== first) eqs.push(mid);
    if (done) eqs.push(eqOf(1, 0, 0, cfg.h));
  } else {
    const now = eqOf(aLb, aLi, aRb, aRi, tilt);
    if (now !== first) eqs.push(now);
  }
  const current = eqs[eqs.length - 1] ?? first;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="bl-wrap">
            <div className="bl-main">
              <Scale left={pan("L", aLb, aLi)} right={pan("R", aRb, aRi - onPlates)} tilt={tilt} label={k.t(T.scaleLabel(current))} />
              {plates && (
                <div className="bl-plates">
                  {plates.map((n, j) => (
                    <Spot key={j} id={`p${j}`} label={T.plate(j + 1)} accepts={sharing} className="bl-plate">
                      {n > 0 && <Pile n={n} item={<span className="bl-cell"><Fruit kind={cfg.fruit} size={20} /></span>} shown={j === 0 ? shown : 0} className="bl-pile" />}
                    </Spot>
                  ))}
                </div>
              )}
            </div>
            <div className="bl-side">
              <EqTrail eqs={eqs} />
              {taking && (
                <Spot id="away" label={T.basket} className="bl-basket">
                  <BasketIcon />
                </Spot>
              )}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {taking && <Hint key="take" line={T.doTake} />}
        {sharing && <Hint key="share" line={T.doShare} />}
        {children}
      </Actions>
      <style href="ki-tty-balance" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
