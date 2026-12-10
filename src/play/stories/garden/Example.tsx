// The extra worked examples: the same cut-into-easy-pieces idea on a bathroom floor and a sticker sheet.
// Shorter than the bed: one string, two pieces, then the sum.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, Scene, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import {
  Choices,
  CutBed,
  LOOK,
  Legend,
  SeedlingSvg,
  Side,
  StickerSvg,
  TileSvg,
  askFor,
  askTotalFor,
  colSpanOf,
  fitPitch,
  goalOf,
  goodCut,
  makePatches,
  pValue,
  partialSums,
  runSums,
  upTo,
  useTalkCount,
} from "./parts.tsx";
import type { Ask, Axis, Look } from "./parts.tsx";
import { T } from "./text.ts";

export interface Example {
  readonly rows: number;
  readonly cols: number;
  /** Which string she places: across the rows, or up and down. */
  readonly axis: Axis;
  readonly look: Look;
  readonly text: typeof T.exTiles;
}

export const EXAMPLES: readonly Example[] = [
  { rows: 12, cols: 15, axis: "row", look: "tiles", text: T.exTiles },
  { rows: 16, cols: 11, axis: "col", look: "stickers", text: T.exStickers },
  { rows: 13, cols: 12, axis: "row", look: "bed", text: T.exBerries },
];

type Phase = "cut" | "pick" | "total" | "done";

export function GardenExample({ ex, nav, children }: { ex: Example; nav: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const talk = useTalkCount();
  const [phase, setPhase] = useState<Phase>("cut");
  const [cutAt, setCutAt] = useState<number | null>(null);
  const [knownList, setKnownList] = useState<readonly string[]>([]);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [glowKey, setGlowKey] = useState<string | null>(null);
  const { rows, cols, axis, look, text } = ex;

  useEffect(() => {
    k.setHat(null);
    k.say(text.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const asking = ask !== null && ask.key !== "total";
  useHelp(phase === "cut" ? text.help : phase === "done" ? T.helpNext : asking ? T.helpPick : T.helpTotal);
  const stray = () => {
    if (ask) k.say(T.strayPick, { mood: "curious" });
  };

  const known = new Set(knownList);
  const rowCut = axis === "row" ? cutAt : null;
  const colCut = axis === "col" ? cutAt : null;
  const patches = makePatches(rows, cols, rowCut, colCut, false);
  const values = patches.map(pValue);

  const cut = (a: Axis, gap: number) => {
    if (phase !== "cut" || a !== axis) return;
    talk.clear();
    if (!goodCut(axis === "row" ? rows : cols, gap)) {
      sfx.lookAgain();
      k.setMood("thinking");
      k.say(text.cutHint);
      talk.run(axis === "row" ? "rails" : "railc", upTo(10), 650, { delay: 1400 });
      return;
    }
    sfx.snip();
    setCutAt(gap);
    k.react("hop");
    const first = makePatches(rows, cols, axis === "row" ? gap : null, axis === "col" ? gap : null, false)[0];
    if (!first) return;
    const q = askFor(first);
    setAsk(q);
    setPhase("pick");
    k.say(T.exCut, { mood: "happy", then: () => k.say(T.askProduct(q.p, q.q), { mood: "curious" }) });
  };

  const pick = (n: number) => {
    if (!ask) return;
    const q = ask;
    talk.clear();
    if (q.key === "total") {
      const s = values.reduce((x, y) => x + y, 0);
      if (n !== s) {
        sfx.lookAgain();
        k.setMood("thinking");
        k.say(T.gentleTotal);
        talk.run("sum", partialSums(values), 1500, { delay: 1500 });
        return;
      }
      setTotal(s);
      setAsk(null);
      setPhase("done");
      sfx.done();
      k.react("cheer");
      k.say(text.done, { mood: "proud" });
      return;
    }
    const v = q.p * q.q;
    if (n !== v) {
      sfx.lookAgain();
      k.setMood("thinking");
      setGlowKey(q.key);
      k.say(T.gentleProduct(q.p, q.q, text.thing));
      talk.run("g", runSums(q.q, q.p), q.p > 12 ? 650 : 850, { delay: 1600 });
      return;
    }
    sfx.group();
    setGlowKey(null);
    const nextKnown = new Set(known).add(q.key);
    setKnownList([...nextKnown]);
    const right = T.rightProduct(q.p, q.q, v);
    const next = patches.find((p) => !nextKnown.has(p.key));
    if (next) {
      const nq = askFor(next);
      setAsk(nq);
      k.say(right, { mood: "happy", then: () => k.say(T.askProduct(nq.p, nq.q), { mood: "curious" }) });
      return;
    }
    setAsk(askTotalFor(values));
    setPhase("total");
    k.say(right, { mood: "happy", then: () => k.say(T.exAskTotal(values, text.thing), { mood: "curious" }) });
  };

  const glow = glowKey ? { key: glowKey, rows: talk.shown("g") } : null;

  return (
    <>
      <Scene>
        <div className="gd-board">
          <CutBed
            rows={rows}
            cols={cols}
            pitch={fitPitch(rows, cols)}
            patches={patches}
            rowCut={rowCut}
            colCut={colCut}
            colSpan={colSpanOf(rows, rowCut, false)}
            active={phase === "cut" ? axis : null}
            known={known}
            glow={glow}
            railRows={talk.shown("rails")}
            railCols={talk.shown("railc")}
            onCut={cut}
            onStray={stray}
            goal={phase === "cut" ? goalOf(axis === "row" ? rows : cols) : null}
            look={look}
            label={text.label}
          />
          <Side
            nav={nav}
            title={
              <>
                {look === "tiles" ? <TileSvg /> : look === "stickers" ? <StickerSvg /> : <SeedlingSvg size={40} />}
                <Txt line={text.name} />
              </>
            }
          >
            <Legend
              look={look}
              rows={rows}
              cols={cols}
              patches={patches}
              known={known}
              asking={ask?.key ?? null}
              glow={glow}
              sumShown={talk.shown("sum")}
              total={total}
              whole={total}
            />
          </Side>
        </div>
      </Scene>
      <Actions>
        {phase === "cut" && <Hint line={text.hint} />}
        {ask && <Hint line={asking ? T.doPick : T.doTotal} />}
        {ask && <Choices ask={ask} values={values} onPick={pick} />}
        {phase === "done" && <Hint line={T.doNext} />}
        {phase === "done" && children}
      </Actions>
      <style href="ki-tty-garden" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
