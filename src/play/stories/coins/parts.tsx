// The boards of the coins story. HomePay: the home money board (small change or bank, KI-tty's or Papa's
// purse, the exchange tray). LandPay: the Katzenland board (KI-tty's purse and hers side by side).
// Pieces lying in a purse are siblings of its Spot, layered on top: a Piece is a button and a Spot is a
// button, and a button inside a button is invalid HTML.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  Actions,
  BigButton,
  CoinSvg,
  FLY,
  Hint,
  JudgeButtons,
  MathCard,
  NoteSvg,
  POP,
  PickPlace,
  Piece,
  SHOW_BEAT,
  Scene,
  Spot,
  Txt,
  at,
  calmMotion,
  joined,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  useLangChange,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, Lang } from "../../kit/index.ts";
import { CatCoinSvg, CatMarkSvg, ClaspSvg, StampSvg } from "./art.tsx";
import { DISH, PURSE_CAP, SETS, desc, dishAfter, fewest, greedy, inSet, prefix, total } from "./money.ts";
import type { Kind, Land, Unit } from "./money.ts";
import { T, money } from "./text.ts";
import type { Owner } from "./text.ts";

const COIN: Readonly<Record<number, number>> = { 1: 50, 2: 54, 5: 60 };
const GAP = 6;

export interface Item {
  readonly uid: string;
  readonly v: number;
}

const isCoin = (v: number, lang: Lang) => (lang === "de" ? v <= 5 : v === 1);
const artW = (v: number, kind: Kind, lang: Lang) => (kind === "home" ? (isCoin(v, lang) ? (COIN[v] ?? 50) : 84) : 52);

/** One piece of money as a picture: a home coin or note, a cat or mouse coin, a stamp. `k` scales it. */
export function PieceArt({ v, kind, lang, k = 1 }: { v: number; kind: Kind; lang: Lang; k?: number }) {
  if (kind === "home") return isCoin(v, lang) ? <CoinSvg size={(COIN[v] ?? 50) * k} value={v} /> : <NoteSvg value={v} width={84 * k} />;
  if (kind === "stamp") return <StampSvg value={v} width={52 * k} />;
  return <CatCoinSvg value={v} ears={kind === "mouse" ? "mouse" : "cat"} size={52 * k} />;
}

const rowsOf = <X,>(list: readonly X[], n = 5): X[][] => {
  const out: X[][] = [];
  for (let i = 0; i < list.length; i += n) out.push(list.slice(i, i + n));
  return out;
};

export function PriceTag({ amt, pic }: { amt: Bi; pic?: ReactNode }) {
  return (
    <div className="coins-tagrow">
      {pic}
      <div className="coins-tag">
        <Txt line={T.tag(amt)} />
      </div>
    </div>
  );
}

interface BoxProps {
  readonly variant: "purse" | "tray" | "envelope";
  readonly owner?: Owner;
  readonly items: readonly Item[];
  readonly kind: Kind;
  readonly unit: Unit;
  /** A place she can drop into. Without it the box is only a picture. */
  readonly spot?: { id: string; label: Bi; accepts: boolean; guide?: boolean };
  /** Her pieces can be taken out again: Piece ids are `${drag.prefix}:${uid}`. */
  readonly drag?: { prefix: string; guide?: string | null };
  /** Read by screen readers when the box is only a picture. */
  readonly label?: Bi;
  /** The first `glow` pieces glow (counting). */
  readonly glow?: number;
  readonly closed?: boolean;
  readonly small?: boolean;
  readonly width?: number;
  readonly fly?: boolean;
  /** Pieces per row. With the tray beside it the purse takes 4 and the tray 2, so both fit the 660 px area. */
  readonly perRow?: number;
}

/** A purse, an envelope or the exchange tray: its pieces side by side in rows, its amount on a tag. */
export function Box({ variant, owner = "kitty", items, kind, unit, spot, drag, label, glow = 0, closed = false, small = false, width, fly = false, perRow = 5 }: BoxProps) {
  const { lang, calm } = useKitty();
  const k = small ? 0.55 : 1;
  const pad = small ? 0 : 4;
  const rows = rowsOf(items, perRow);
  const widest = Math.max(0, ...rows.map((r) => r.reduce((s, it) => s + (artW(it.v, kind, lang) * k + pad), 0) + GAP * (r.length - 1)));
  const w = width ?? (variant === "tray" ? Math.max(180, widest + 28) : small ? Math.max(120, widest + 24) : Math.min(490, Math.max(320, widest + 36)));
  const sum = total(items.map((i) => i.v));
  const piece = (it: Item, i: number) => {
    const art = (
      <span className="coins-it" data-glow={i < glow}>
        <PieceArt v={it.v} kind={kind} lang={lang} k={k} />
      </span>
    );
    const layoutId = fly ? `coins-${it.uid}` : undefined;
    if (drag)
      return (
        <Piece key={it.uid} id={`${drag.prefix}:${it.uid}`} label={T.piece(it.v, kind, unit)} layoutId={layoutId} guide={drag.guide === it.uid}>
          {art}
        </Piece>
      );
    return (
      <motion.span
        key={it.uid}
        className="coins-still"
        layoutId={layoutId}
        initial={calm ? { opacity: 0 } : layoutId ? false : { scale: 0 }}
        animate={calm ? { opacity: 1 } : { scale: 1 }}
        transition={calmMotion(calm, { ...POP, layout: FLY })}
      >
        {art}
      </motion.span>
    );
  };
  return (
    // Its width follows its pieces at once (no width animation, P9); the pieces themselves fly with FLY.
    <div
      className="coins-box"
      data-variant={variant}
      data-owner={owner}
      data-small={small}
      style={{ width: w } as CSSProperties}
      role={spot ? undefined : "group"}
      aria-label={spot ? undefined : label?.[lang]}
    >
      {spot ? (
        <Spot id={spot.id} label={spot.label} accepts={spot.accepts} guide={spot.guide} className="coins-hit" />
      ) : (
        <div className="coins-hit" />
      )}
      {variant === "purse" && (
        <span className="coins-clasp">
          <motion.span key={String(closed)} initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={calmMotion(calm, POP)} style={{ display: "inline-flex" }}>
            <ClaspSvg closed={closed} />
          </motion.span>
        </span>
      )}
      {owner === "kitty" && variant !== "tray" && !small && (
        <span className="coins-catmark">
          <CatMarkSvg />
        </span>
      )}
      {sum > 0 && !small && (
        <span className="coins-vtag">
          <Txt line={money(sum, unit)} />
        </span>
      )}
      <div className="coins-layer">
        {rows.map((r, ri) => (
          <div key={ri} className="coins-row">
            {r.map((it, j) => piece(it, ri * perRow + j))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** "4 + 1 + 1 = 6" under a full purse. */
export function Sum({ list, small = false }: { list: readonly number[]; small?: boolean }) {
  if (list.length === 0) return null;
  return (
    <div className="coins-sum" data-small={small}>
      <MathCard>
        {list.join(" + ")} = {total(list)}
      </MathCard>
    </div>
  );
}

/**
 * The source of pieces on top. A bank stack hands out as many as she wants: its top piece has a serial that
 * goes up after each place, so a new one is always waiting. The dish (step pay) is a fixed set of coins.
 */
function Source({
  items,
  kind,
  unit,
  label,
  disabled,
  guide,
  stacked,
}: {
  items: readonly Item[];
  kind: Kind;
  unit: Unit;
  label: Bi;
  disabled: boolean;
  guide: string | null;
  stacked: boolean;
}) {
  const { lang, calm } = useKitty();
  const rows = stacked ? [items] : items.length > 6 && lang === "tr" ? rowsOf(items) : splitDish(items);
  return (
    <div className="coins-strip" role="group" aria-label={label[lang]} data-stacked={stacked}>
      {rows.map((r, ri) => (
        <div key={ri} className="coins-row">
          {r.map((it) => {
            const art = <PieceArt v={it.v} kind={kind} lang={lang} />;
            const p = (
              <Piece
                id={`src:${it.uid}`}
                label={T.piece(it.v, kind, unit)}
                disabled={disabled}
                guide={guide === it.uid}
                layoutId={calm ? undefined : `coins-${it.uid}`}
              >
                {art}
              </Piece>
            );
            if (!stacked) return <span key={it.uid}>{p}</span>;
            return (
              <span key={it.v} className="coins-stack">
                <span className="coins-under" aria-hidden="true">
                  {art}
                </span>
                <motion.span
                  key={it.uid}
                  className="coins-top"
                  initial={calm ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                  animate={calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                  transition={calmMotion(calm, POP)}
                >
                  {p}
                </motion.span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** German small change: the 1s in the first row, the 2s in the second. */
function splitDish(items: readonly Item[]): Item[][] {
  const ones = items.filter((i) => i.v === 1);
  const rest = items.filter((i) => i.v !== 1);
  return [ones, rest].filter((r) => r.length > 0);
}

/** The bank's top pieces: one per value, with that value's serial. */
function useBank(values: readonly number[], tag: string) {
  const [serials, setSerials] = useState<Readonly<Record<number, number>>>({});
  const items: Item[] = values.map((v) => ({ uid: `${tag}${v}-${serials[v] ?? 0}`, v }));
  return { items, taken: (v: number) => setSerials((s) => ({ ...s, [v]: (s[v] ?? 0) + 1 })) };
}

export interface HomeDone {
  /** Biggest first, for the line. */
  readonly list: number[];
  /** Reached through a Tauschen: the swapped line is still being said, so queue behind it. */
  readonly swapped: boolean;
  /** Her first piece was the biggest that fits. */
  readonly startBig: boolean;
}

export interface HomePayProps {
  readonly amount: number;
  readonly owner: "kitty" | "papa";
  readonly source: "dish" | "bank" | "none";
  /** The exchange tray from the start (step swap); otherwise it comes after extra pieces or a full purse. */
  readonly tray?: boolean;
  /** "Zeig es mir" after extra pieces or two overshoots (step notes). */
  readonly showHow?: boolean;
  /** The hand rings the biggest piece that fits. False before she has found the recipe (step notes). */
  readonly guideBiggest?: boolean;
  /** She has the recipe (practice, the market example): the hand rings the biggest piece after one try, not two
   *  too-big pieces, so the help never drags the smallest coin as the way to pay. */
  readonly afterRecipe?: boolean;
  readonly pic?: ReactNode;
  readonly help: Bi;
  readonly hint?: Bi;
  readonly doneHelp?: Bi | null;
  /** The exact amount with extra pieces: return true when the story says its own lines (step pay). */
  readonly onExact?: (list: number[], countPurse: (then: () => void) => void) => boolean;
  /** The purse holds the amount with the fewest pieces. The story says its line and plays its sound. */
  readonly onDone: (d: HomeDone) => void;
  readonly actions?: ReactNode;
}

/** The home money board: pay `amount` into the purse; the exchange tray swaps small pieces for big ones. */
export function HomePay(p: HomePayProps) {
  const k = useKitty();
  const c = useCounting();
  const set = SETS[k.lang];
  const uidN = useRef(0);
  const mk = (v: number): Item => ({ uid: `h${uidN.current++}`, v });
  const [purse, setPurse] = useState<readonly Item[]>([]);
  const [tray, setTray] = useState<readonly Item[]>([]);
  const [dish, setDish] = useState<readonly Item[]>(() => DISH[k.lang].map((v, i) => ({ uid: `d${i}`, v })));
  const bank = useBank(set, "b");
  const [offered, setOffered] = useState(false);
  const [done, setDone] = useState(false);
  const [overs, setOvers] = useState(0);
  const [how, setHow] = useState(false);
  const [demo, setDemo] = useState(false);
  const first = useRef<number | null>(null);
  useWatch(demo);

  // A language switch keeps her round (B2): the amount, her pieces, the tray, the phase. Pieces the other money
  // lacks (the Franken 2) become its pieces of the same value; a finished purse shows the fewest in the new money,
  // so it stays closed; the dish is the new money's dish less what she already took.
  useLangChange((to) => {
    const set2 = SETS[to];
    const conv = (list: readonly Item[]) => list.flatMap((it) => {
      const parts = at(inSet([it.v], set2), 0, "converted piece");
      return parts.length === 1 ? [it] : parts.map(mk);
    });
    if (done) setPurse(greedy(sum, set2).map(mk));
    else setPurse(conv(purse));
    setTray(conv(tray));
    setDish(dishAfter(to, held).map(mk));
  });

  const vals = purse.map((i) => i.v);
  const sum = total(vals);
  const best = fewest(p.amount, set);
  const trayShown = (p.tray === true || offered) && !done;
  const trayVals = tray.map((i) => i.v);
  // Her money is the purse plus the tray: moving a piece into the tray keeps her in the swap.
  const held = sum + total(trayVals);
  const needSwap = trayShown && (purse.length + tray.length >= PURSE_CAP || held === p.amount);
  // While swapping the bank is locked, purse pieces can be taken out and the tray takes them.
  const swapping = needSwap || tray.length > 0;
  const trayGain = tray.length > 1 && greedy(total(trayVals), set).length < tray.length;
  const src = p.source === "dish" ? dish : p.source === "bank" ? bank.items : [];

  const finish = (list: readonly number[], swapped: boolean) => {
    setDone(true);
    c.clear();
    p.onDone({ list: desc(list), swapped, startBig: !swapped && !offered && first.current === greedy(p.amount, set)[0] });
  };

  const exact = (next: readonly Item[]): boolean | void => {
    const list = next.map((i) => i.v);
    if (list.length === best) {
      finish(list, false);
      return;
    }
    setOffered(true);
    const countPurse = (then: () => void) => {
      const run = prefix(list);
      c.run("purse", list.length, { say: (i) => String(run[i - 1]), then });
    };
    if (p.onExact?.(list, countPurse)) return;
    k.react("wrongPick");
    k.say(T.notMinimal);
    if (p.showHow) setHow(true);
  };

  const place = (piece: string, spot: string): boolean | void => {
    if (done || demo) return false;
    const [where, uid] = piece.split(":");
    if (where === "src") {
      const it = src.find((x) => x.uid === uid);
      if (!it || spot !== "purse") return false;
      k.cut();
      if (swapping) {
        k.say(T.hintSwap);
        return false;
      }
      if (sum + it.v > p.amount) {
        const n = overs + 1;
        setOvers(n);
        if (p.showHow && n >= 2) setHow(true);
        k.say(joined(T.tooBig, p.amount - sum, T.unit.fr));
        return false;
      }
      if (purse.length >= PURSE_CAP) {
        setOffered(true);
        k.say(p.owner === "papa" ? T.purseFullPapa : T.purseFullKitty);
        return false;
      }
      if (p.source === "dish") setDish((d) => d.filter((x) => x.uid !== uid));
      else bank.taken(it.v);
      if (first.current === null) first.current = it.v;
      const next = [...purse, it];
      setPurse(next);
      const s2 = sum + it.v;
      if (s2 < p.amount) {
        c.run("tot", 1, { say: () => String(s2) });
        return true;
      }
      return exact(next);
    }
    if (where === "purse" && spot === "tray") {
      const it = purse.find((x) => x.uid === uid);
      if (!it) return false;
      setPurse(purse.filter((x) => x.uid !== uid));
      setTray([...tray, it]);
      return true;
    }
    if (where === "tray" && spot === "purse") {
      const it = tray.find((x) => x.uid === uid);
      if (!it) return false;
      const next = [...purse, it];
      setTray(tray.filter((x) => x.uid !== uid));
      setPurse(next);
      const list = next.map((i) => i.v);
      if (total(list) === p.amount && list.length === best) finish(list, false);
      return true;
    }
    return undefined;
  };

  const swap = () => {
    k.cut();
    if (tray.length === 0) {
      sfx.lookAgain();
      k.say(T.swapEmpty);
      return;
    }
    const g = greedy(total(trayVals), set);
    if (g.length >= tray.length) {
      sfx.lookAgain();
      setPurse([...purse, ...tray]);
      setTray([]);
      k.say(tray.length === 1 ? T.swapOne : T.swapSame);
      return;
    }
    sfx.group();
    const next = [...purse, ...g.map(mk)].sort((a, b) => b.v - a.v);
    setPurse(next);
    setTray([]);
    k.say(T.swapped);
    const list = next.map((i) => i.v);
    if (total(list) === p.amount && list.length === best) finish(list, true);
  };

  /** KI-tty pays 16 biggest first while she watches, then empties the purse: her round starts again from empty. */
  const showHow = () => {
    k.cut();
    setPurse([]);
    setTray([]);
    setOffered(false);
    setHow(false);
    setOvers(0);
    first.current = null;
    setDemo(true);
    const add = (v: number) => {
      sfx.place();
      setPurse((x) => [...x, mk(v)]);
    };
    k.say(T.watch16, {
      mood: "proud",
      then: () =>
        k.later(SHOW_BEAT.short, () => {
          add(10);
          k.say(T.demo10, {
            then: () =>
              k.later(SHOW_BEAT.short, () => {
                add(5);
                k.say(T.demo5, {
                  then: () =>
                    k.later(SHOW_BEAT.short, () => {
                      add(1);
                      k.say(T.demo1, {
                        mood: "happy",
                        then: () =>
                          // 800 ms: the whole 16 stays in view a moment before the purse empties.
                          k.later(800, () => {
                            sfx.whoosh();
                            setPurse([]);
                            setDemo(false);
                          }),
                      });
                    }),
                });
              }),
          });
        }),
    });
  };

  const hint = done || demo ? null : swapping ? T.hintSwap : (p.hint ?? T.hintFill);
  useHelp(done ? (p.doneHelp ?? null) : swapping ? (p.showHow && how ? T.helpNotMinimal : T.helpSwap) : p.help);

  // The hand: while filling, the kit's first free piece (the smallest) until her second too-big piece, then the
  // biggest piece that fits; ringing it from the start would hand her the recipe before a try (K4). After the
  // recipe (afterRecipe) one try is enough: a placed piece or one too-big piece. Never before the recipe
  // (guideBiggest false). While swapping, the smallest purse piece into the tray, and Tauschen once the tray
  // would give fewer pieces.
  const rest = p.amount - sum;
  const tried = p.afterRecipe === true ? overs > 0 || purse.length > 0 : overs >= 2;
  const srcGuide =
    swapping || p.guideBiggest === false || !tried
      ? null
      : (src.filter((x) => x.v <= rest).sort((a, b) => b.v - a.v)[0]?.uid ?? null);
  const purseGuide = swapping && !trayGain ? ([...purse].sort((a, b) => a.v - b.v)[0]?.uid ?? null) : null;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          {p.source !== "none" && (
            <Source
              items={src}
              kind="home"
              unit="fr"
              label={p.source === "dish" ? T.dish : T.bank}
              disabled={done || swapping}
              guide={srcGuide}
              stacked={p.source === "bank"}
            />
          )}
          <PriceTag amt={money(demo ? 16 : p.amount)} pic={p.pic} />
          <div className="coins-mid">
            <Box
              variant="purse"
              owner={p.owner}
              items={purse}
              kind="home"
              unit="fr"
              fly
              spot={{ id: "purse", label: T.purse(p.owner, sum, "fr"), accepts: !done && !demo, guide: !swapping }}
              drag={swapping && !demo ? { prefix: "purse", guide: purseGuide } : undefined}
              glow={c.shown("purse")}
              closed={sum === p.amount && purse.length === best}
              perRow={trayShown ? 4 : 5}
            />
            {trayShown && (
              <div className="coins-traycol">
                <Box
                  variant="tray"
                  owner={p.owner}
                  items={tray}
                  kind="home"
                  unit="fr"
                  fly
                  spot={{ id: "tray", label: T.exchange, accepts: swapping && !demo, guide: swapping && !trayGain }}
                  drag={{ prefix: "tray" }}
                  perRow={2}
                />
                <BigButton tone="sun" pop quiet guide={swapping && trayGain} onClick={swap}>
                  <Txt line={T.swapBtn} />
                </BigButton>
              </div>
            )}
          </div>
        </PickPlace>
        <CoinsLook />
      </Scene>
      <Actions>
        {hint && <Hint line={hint} />}
        {p.showHow && how && !done && !demo && (
          <BigButton tone="sun" pop quiet onClick={showHow}>
            <Txt line={T.showBtn} />
          </BigButton>
        )}
        {p.actions}
      </Actions>
    </>
  );
}

export type Rel = "lighter" | "same" | "heavier";

export interface LandPayProps {
  readonly land: Land;
  /** Null: no amount chosen yet (step hunt). */
  readonly amount: number | null;
  /** KI-tty's purse, biggest first. */
  readonly kitty: readonly number[];
  readonly kittyShown?: number;
  /** Whose second purse; null hides it (step katzen before the answer). "oma" is Oma's envelope. */
  readonly her: "mine" | "dede" | "oma" | null;
  /** Her purse takes coins now. */
  readonly open: boolean;
  /** She reached the amount: return true when that ends the round (the purse then stays as it is). */
  readonly onExact?: (list: number[], rel: Rel) => boolean;
  readonly above?: ReactNode;
  readonly side?: ReactNode;
  readonly pic?: ReactNode;
  readonly hint: Bi | null;
  readonly help: Bi | null;
  /** The hand rings this coin (the middle one, after two tries that were not lighter). */
  readonly guideValue?: number;
  readonly actions?: ReactNode;
}

/** The Katzenland board: the land's coins on top, KI-tty's purse on the left, hers on the right. */
export function LandPay(p: LandPayProps) {
  const k = useKitty();
  const c = useCounting();
  const { land } = p;
  const bank = useBank(land.values, "c");
  const [mine, setMine] = useState<readonly Item[]>([]);
  // Her exact purse that did not end the round: the coins lock until she empties it.
  const [last, setLast] = useState<Rel | null>(null);
  const stuck = last !== null;
  const [done, setDone] = useState(false);
  const vals = mine.map((i) => i.v);
  const sum = total(vals);
  const open = p.open && !done && p.amount !== null && p.her !== null;
  const letter = p.her === "oma";
  useHelp(p.help);

  const place = (piece: string, spot: string): boolean | void => {
    const [where, uid] = piece.split(":");
    const it = bank.items.find((x) => x.uid === uid);
    if (!open || where !== "src" || spot !== "her" || !it || p.amount === null) return false;
    k.cut();
    if (stuck) {
      k.say(last === "heavier" ? T.heavier : T.same);
      return false;
    }
    if (sum + it.v > p.amount) {
      k.say(joined(T.tooBig, p.amount - sum, T.unit[land.unit]));
      return false;
    }
    if (mine.length >= PURSE_CAP) {
      k.say(T.purseFullLand);
      return false;
    }
    bank.taken(it.v);
    const next = [...mine, it];
    setMine(next);
    const s2 = sum + it.v;
    if (s2 < p.amount) {
      c.run("tot", 1, { say: () => String(s2) });
      return true;
    }
    const list = next.map((i) => i.v);
    const n = p.kitty.length;
    const rel: Rel = list.length < n ? "lighter" : list.length === n ? "same" : "heavier";
    if (p.onExact?.(list, rel)) {
      setDone(true);
      return;
    }
    setLast(rel);
    return true;
  };

  const empty = () => {
    k.cut();
    sfx.page();
    setMine([]);
    setLast(null);
  };
  const guide = p.guideValue === undefined || stuck ? null : (bank.items.find((i) => i.v === p.guideValue)?.uid ?? null);

  const kittyItems = p.kitty.map((v, i) => ({ uid: `k${i}`, v }));
  const kittySum = total(p.kitty);
  return (
    <>
      <Scene>
        <div className="coins-sky">
          <PickPlace onPlace={place}>
            <Source items={bank.items} kind={land.kind} unit={land.unit} label={T.bank} disabled={!open || stuck} guide={guide} stacked />
            {p.above}
            <div className="coins-landtag">
              {p.amount !== null && <PriceTag amt={money(p.amount, land.unit)} pic={p.pic} />}
              {p.side}
            </div>
            <div className="coins-pair">
              <div className="coins-col">
                <Box
                  variant={letter ? "envelope" : "purse"}
                  owner="kitty"
                  items={kittyItems}
                  kind={land.kind}
                  unit={land.unit}
                  width={310}
                  label={letter ? T.envelope("kitty", kittySum) : T.purse("kitty", kittySum, land.unit)}
                  glow={p.kittyShown ?? 0}
                />
                <Sum list={p.kitty} />
              </div>
              {p.her !== null && (
                <div className="coins-col">
                  <Box
                    variant={letter ? "envelope" : "purse"}
                    owner={p.her === "dede" ? "dede" : "mine"}
                    items={mine}
                    kind={land.kind}
                    unit={land.unit}
                    width={310}
                    fly
                    spot={{
                      id: "her",
                      label: letter ? T.envelope("oma", sum) : T.purse(p.her === "dede" ? "dede" : "mine", sum, land.unit),
                      accepts: open,
                      guide: open,
                    }}
                  />
                  {p.amount !== null && sum === p.amount && <Sum list={vals} />}
                </div>
              )}
            </div>
          </PickPlace>
        </div>
        <CoinsLook />
      </Scene>
      <Actions>
        {p.hint && <Hint line={p.hint} />}
        {mine.length > 0 && !done && (
          <BigButton tone="plain" pop quiet guide={stuck} onClick={empty}>
            <Txt line={T.emptyBtn} />
          </BigButton>
        )}
        {p.actions}
      </Actions>
    </>
  );
}

/**
 * The two answers to "is KI-tty's purse the lightest?": the kit's verdict, one order per mount, one tone (K1).
 * No line names these buttons' colour. Keep it mounted for the whole question, or the order reshuffles.
 */
export function YesNo({ onPick }: { onPick: (a: "yes" | "no") => void }) {
  return (
    <JudgeButtons
      choices={[
        { id: "yes", line: T.yesLightest },
        { id: "no", line: T.noLighter },
      ]}
      onPick={onPick}
    />
  );
}

/** The story's CSS, once per screen. */
export function CoinsLook() {
  return (
    <style href="ki-tty-coins" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.coins-strip { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.coins-strip .coins-row { gap: 6px; }
.coins-strip[data-stacked="true"] .coins-row { gap: 16px; }
.coins-stack { position: relative; display: inline-grid; place-items: center; }
.coins-under { position: absolute; top: 6px; left: 6px; display: inline-grid; place-items: center; padding: 2px; opacity: 0.45; pointer-events: none; }
.coins-top { position: relative; display: inline-grid; }
.coins-tagrow { display: flex; justify-content: center; align-items: center; gap: 12px; min-height: 40px; }
.coins-tag { padding: 4px 18px; font-size: 22px; font-weight: 700; background: #fff8dd; border: 3px dashed #e0a800; border-radius: 12px; }
.coins-mid { display: flex; flex-wrap: nowrap; justify-content: center; align-items: flex-start; gap: 24px; }
.coins-traycol { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.coins-traycol .pl-big, .pl-story:has(.coins-box) .pl-actions .pl-big { min-height: 56px; padding: 8px 24px; font-size: 22px; }
.pl-story:has(.coins-box) .pl-actions { gap: 14px; }
.coins-box { position: relative; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 160px; padding: 32px 14px 14px; --coins-rim: #E4572E; --coins-in: #fde4da; }
.coins-box[data-owner="mine"], .coins-box[data-owner="dede"] { --coins-rim: var(--violet); --coins-in: #e6e9ff; }
.coins-box[data-owner="papa"] { --coins-rim: var(--teal); --coins-in: #dcf6f3; }
.coins-box[data-variant="tray"] { min-height: 130px; --coins-rim: #b9824a; --coins-in: #f6e6cc; }
.coins-box[data-variant="envelope"] { --coins-rim: #c9a77a; --coins-in: #fffaf0; }
.coins-box[data-small="true"] { min-height: 0; padding: 10px 8px; }
.coins-hit, .pl-spot.coins-hit, .pl-spot.coins-hit.is-ready { position: absolute; inset: 0; box-sizing: border-box; background: var(--coins-in); border: 6px solid var(--coins-rim); border-radius: 22px 22px 40px 40px; }
@media (hover: hover) { .pl-spot.coins-hit:hover { background: var(--coins-in); } }
.coins-box[data-variant="tray"] .coins-hit { border-radius: 18px; border-style: double; border-width: 8px; }
.coins-box[data-variant="envelope"] .coins-hit { border-radius: 8px; border-width: 4px; }
.coins-box[data-small="true"] .coins-hit { border-width: 4px; border-radius: 14px 14px 22px 22px; }
.coins-clasp { position: absolute; top: -20px; left: 50%; transform: translateX(-50%); z-index: 1; pointer-events: none; }
.coins-catmark { position: absolute; top: 6px; left: 14px; z-index: 1; pointer-events: none; }
.coins-vtag { position: absolute; top: 6px; left: 50%; transform: translateX(-50%); z-index: 1; padding: 0 12px; font-size: 17px; font-weight: 700; white-space: nowrap; background: #fff; border-radius: 999px; pointer-events: none; }
.coins-layer { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; pointer-events: none; }
.coins-layer .pl-piece { pointer-events: auto; }
.coins-row { display: flex; justify-content: center; align-items: center; gap: 6px; }
.coins-box[data-small="true"] .coins-row, .coins-box[data-small="true"] .coins-layer { gap: 3px; }
.coins-still { display: inline-grid; place-items: center; min-width: 52px; min-height: 52px; padding: 2px; box-sizing: border-box; }
.coins-box[data-small="true"] .coins-still { min-width: 0; min-height: 0; padding: 0; }
.coins-it { display: inline-grid; place-items: center; border-radius: 50%; }
.coins-it[data-glow="true"] { filter: drop-shadow(0 0 5px #ffc93c) drop-shadow(0 0 3px #ffb000); }
.coins-sum { display: flex; justify-content: center; margin-top: 6px; }
.coins-sum .pl-math { padding: 2px 16px; font-size: 26px; }
.coins-sum[data-small="true"] .pl-math { font-size: 18px; padding: 2px 10px; }
.coins-sky { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 12px 8px 14px; background: linear-gradient(#e6d9ff, #f7f1ff); border-radius: 28px; }
.coins-sky::before, .coins-sky::after { content: ""; position: absolute; top: 14px; width: 70px; height: 26px; background: #fff; border-radius: 999px; opacity: 0.8; pointer-events: none; }
.coins-sky::before { left: 18px; }
.coins-sky::after { right: 22px; top: 22px; }
.coins-sky > * { position: relative; }
.coins-sky .coins-box[data-small="false"] .coins-row { gap: 4px; }
.coins-sky .coins-box[data-small="false"] { padding-inline: 7px; }
.coins-landtag { display: flex; justify-content: center; align-items: center; gap: 16px; flex-wrap: wrap; }
.coins-pair { display: flex; justify-content: center; align-items: flex-start; gap: 24px; }
.coins-col { display: flex; flex-direction: column; align-items: center; }
.coins-acts { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 14px; }
.coins-chips { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 14px; }
.coins-chip { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.coins-people { display: inline-flex; gap: 4px; }
`;
