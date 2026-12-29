import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  GridPiece,
  GridSpot,
  GridTap,
  Hint,
  NextButton,
  NumberChoices,
  PickPlace,
  Scene,
  Txt,
  celebrate,
  poolOptions,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, GridFly } from "../../kit/index.ts";
import { ScraperSvg } from "./art.tsx";
import { HdLook, ROW_PY, RowMark, SCRAPER_RESERVE, Top, TrayGrid, barsAt, scraperPitch } from "./parts.tsx";
import type { Deco, Placed } from "./parts.tsx";
import { T } from "./text.ts";
import { WHOLE, chainText, cutTray, freshTray, mergeTray, staggerFor } from "./tray.ts";

/** Party: 4 x 25 = 100 among slips (one row, half, near, double); 96, the guest number, is no option. */
const PARTY_RIGHT = 100;
const PARTY_POOL = [25, 50, 110, 200];

export interface ScraperProps {
  /** cut: Mama's 8 x 15 (the slow way, then the scraper). party: the 4 x 25 tray for 96 guests. */
  readonly mode: "cut" | "party";
  /** The slow step starts by counting row by row; the cut and party steps start with the scraper. */
  readonly start: "count" | "cut";
  readonly scope: string;
  /** The 8th row is counted: the story moves to the cut step (s.to). */
  readonly onCounted?: () => void;
  readonly onNext: () => void;
}

/**
 * The tray with the dough scraper. Row pitch is always 48 px, so the gap Spots are 48 px tall and never overlap;
 * the column pitch follows the tray (540 / L whole, 540 / 2L while cut). Rolls below 14 px are drawn as bars.
 */
export function ScraperBoard({ mode, start, scope, onCounted, onNext }: ScraperProps) {
  const k = useKitty();
  const c = useCounting();
  const r0 = mode === "cut" ? 8 : 4;
  const L0 = mode === "cut" ? 15 : 25;
  const [tray, setTray] = useState(() => freshTray(r0, L0));
  // The prop turns to "cut" when the 8th row moves the story on; the board keeps how it began.
  const [slowWay] = useState(start === "count");
  const [counted, setCounted] = useState(slowWay ? 0 : r0);
  const [chain, setChain] = useState<readonly (readonly [number, number])[]>([[r0, L0]]);
  const [fly, setFly] = useState<GridFly | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  // Drawn once per board, by the kit, so the answer is not always in one place (B15).
  const [partyOptions] = useState(() => poolOptions(PARTY_RIGHT, PARTY_POOL, { key: "halve-double:party" }));
  const [done, setDone] = useState(false);
  // The middle gap is the answer of the first cut: the hand shows it only after a ragged try. Party's help and the
  // lines after a slide name the middle themselves.
  const [raggedTried, setRaggedTried] = useState(false);
  const flights = useRef(0);
  const barsSaid = useRef(false);

  const pitch = scraperPitch(tray);
  const bars = barsAt(pitch);
  const phase = tray.phase.kind;
  const counting = counted < r0;
  const slides = chain.length - 1;
  const total = r0 * L0;
  // Party: with two rows left the scraper goes away and the last doubling is hers.
  const picking = mode === "party" && slides > 0 && tray.r <= 2 && phase === "whole";
  const scraper = !counting && phase === "whole" && tray.r >= 2 && !picking;

  const tapRow = (i: number) => {
    k.cut();
    if (i !== counted) {
      sfx.lookAgain();
      k.say(T.slowOrder, { mood: "thinking" });
      return;
    }
    const n = counted + 1;
    setCounted(n);
    c.run("slow", L0, {
      step: 40,
      say: (j) => (j === L0 ? String(L0 * n) : null),
      then: () => {
        if (n === r0 / 2) k.say(T.slowHalf, { mood: "happy" });
        if (n === r0) {
          k.say(T.slowDone, { mood: "proud" });
          k.say(T.cutDo, { queue: true });
        }
      },
    });
    if (n === r0) {
      sfx.group();
      onCounted?.();
    }
  };

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (piece === "scraper" && spot.startsWith("gap-")) {
      k.cut();
      const g = Number(spot.slice(4));
      if (g * 2 !== tray.r) {
        setTray({ ...tray, phase: { kind: "ragged", g } });
        setRaggedTried(true);
        k.say(T.ragged, { mood: "thinking" });
        return false;
      }
      sfx.snip();
      const next = cutTray(tray, "rows");
      setTray(next);
      if (barsAt(scraperPitch(next)) && !barsSaid.current) {
        barsSaid.current = true;
        k.say(T.bars.bread, { mood: "curious" });
        k.say(T.halves, { queue: true });
      } else k.say(T.halves, { mood: "happy" });
      return true;
    }
    if (piece === "half" && spot === "end") {
      k.cut();
      const { tray: m, moved } = mergeTray(tray);
      flights.current += 1;
      setTray(m);
      setFly({ key: flights.current, order: moved, stagger: staggerFor(moved.length) });
      setChain([...chain, [m.r, m.L]]);
      if (mode === "party") {
        k.say(m.r % 2 === 0 && m.r >= 4 ? T.afterSlide.more : T.afterSlide.last, { mood: "curious" });
      } else if (m.r === 1) {
        k.say(T.oneRow, { mood: "proud" });
      } else {
        // The count starts when the line is over: a line said by the count's `then` would cut it.
        k.say(T.slid, {
          mood: "curious",
          then: () =>
            c.run("rows", m.r, {
              step: 700,
              say: (i) => String(i * m.L),
              then: () => {
                k.say(T.slidSaved, { mood: "proud" });
                k.say(T.cutMore, { queue: true });
              },
            }),
        });
      }
      return true;
    }
  };

  const recut = () => {
    k.cut();
    setTray({ ...tray, phase: WHOLE });
  };

  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === total) {
      celebrate(k, "task");
      setDone(true);
      k.say(T.partyRight, { mood: "proud" });
      k.say(T.goOn, { queue: true });
      return;
    }
    k.react("wrongPick");
    const L = tray.L;
    k.say(n === 2 * total ? T.missDouble : T.missNear, {
      then: () =>
        k.say(T.countIn, { then: () => c.run("help", Math.min(2, tray.r - 1), { say: (i) => String(i * L), then: () => k.say(T.missCountOn) }) }),
    });
  };

  // What to do now: the hint under the board and the help button's line.
  let hint: Bi;
  let help: Bi | null;
  if (counting) [hint, help] = [T.hintSlow, null];
  else if (phase === "ragged") [hint, help] = [T.hintRecut, T.helpRagged];
  else if (phase === "slide") [hint, help] = [T.hintSlide, T.helpSlide];
  else if (done) [hint, help] = [T.goOn, T.goOn];
  else if (picking) [hint, help] = [T.hintPickOnly, T.helpPickOnly];
  else if (mode === "party") [hint, help] = [T.hintParty, T.helpParty];
  else if (slides === 0) [hint, help] = [T.hintCut, T.helpCut];
  else if (tray.r === 1) [hint, help] = [T.goOn, T.goOn];
  else [hint, help] = [T.hintCutMore, T.helpCutMore];
  useHelp(help);

  const deco = (p: Placed): Deco => {
    if (phase !== "whole") return {};
    const lit = p.r < c.shown("rows") || p.r < c.shown("help");
    const deep = slowWay && slides === 0 && (p.r < counted - 1 || (p.r === counted - 1 && p.c < c.shown("slow")));
    return { glow: lit, deep };
  };

  const mid = tray.r / 2;
  const top = chainText(chain, mode === "cut" ? (counting ? undefined : total) : done ? total : undefined);
  return (
    <>
      <Scene>
        <div className="hd-col">
          <Top text={top}>
            {slowWay && slides === 0 && phase === "whole" && (
              <span className="hd-counter">
                <Txt line={T.totalLabel} /> {L0 * counted}
              </span>
            )}
          </Top>
          <div className="hd-board">
            <PickPlace onPlace={onPlace}>
              <TrayGrid
                tray={tray}
                pitch={pitch}
                kind="bread"
                label={T.trayAria(tray.r, tray.L, "bread")}
                bars={bars}
                scope={scope}
                fly={fly}
                reserve={SCRAPER_RESERVE}
                decorate={deco}
                halfLabel={T.halfLower}
                slotId="end"
                slotLabel={T.slotEnd}
              >
                {counting &&
                  Array.from({ length: r0 }, (_, i) => (
                    <GridTap key={`row${i}`} at={{ r: i, c: 0, cols: L0 }} label={T.rowAria(i + 1, i < counted)} guide={i === counted} onTap={() => tapRow(i)} />
                  ))}
                {slowWay && slides === 0 && phase === "whole" && (
                  <>
                    {counting && <RowMark r={counted} c={-1} mark="arrow" />}
                    {Array.from({ length: counted }, (_, i) => (
                      <RowMark key={`ok${i}`} r={i} c={tray.L} mark="check" />
                    ))}
                  </>
                )}
                {scraper && (
                  <>
                    <GridPiece
                      at={{ r: 0, c: -68 / pitch.x, rows: 64 / ROW_PY, cols: 64 / pitch.x }}
                      id="scraper"
                      label={T.scraper}
                      guide={slides === 0 || mode === "party"}
                    >
                      <ScraperSvg size={60} />
                    </GridPiece>
                    {Array.from({ length: tray.r - 1 }, (_, i) => i + 1).map((g) => (
                      <GridSpot key={`gap${g}`} at={{ r: g - 0.5, c: 0, rows: 1, cols: tray.L }} id={`gap-${g}`} label={T.gapAria(g)} guide={g === mid && (mode === "party" || slides > 0 || raggedTried)} />
                    ))}
                  </>
                )}
              </TrayGrid>
            </PickPlace>
          </div>
          <div className="hd-hint">
            <Hint line={hint} />
          </div>
        </div>
      </Scene>
      <Actions>
        {phase === "ragged" && (
          <BigButton tone="sun" pop guide onClick={recut}>
            <Txt line={T.btnRecut} />
          </BigButton>
        )}
        {mode === "cut" && phase === "whole" && slides > 0 && (
          <NextButton onClick={onNext} />
        )}
        {picking && !done && <NumberChoices options={partyOptions} picked={picked} onPick={pick} />}
        {done && (
          <NextButton onClick={onNext} />
        )}
      </Actions>
      <HdLook />
    </>
  );
}
