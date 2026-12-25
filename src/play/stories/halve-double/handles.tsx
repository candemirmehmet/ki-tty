import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, NumberChoices, PickPlace, Scene, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, GridFly, Pitch } from "../../kit/index.ts";
import type { Axis } from "./art.tsx";
import { Handles, HdLook, TOOL_W, Top, TrayGrid } from "./parts.tsx";
import type { Deco, Placed } from "./parts.tsx";
import { T } from "./text.ts";
import type { Kind } from "./text.ts";
import { WHOLE, chainText, cutTray, freshTray, mergeTray, staggerFor } from "./tray.ts";
import type { Tray } from "./tray.ts";

/** Where the board is in its task, for the hint and the help line. */
export interface Moment {
  readonly tray: Tray;
  readonly slides: number;
  readonly choices: boolean;
  readonly done: boolean;
}

/** What differs between the seed tray, Oma's rack and a practice round. */
export interface HandleConfig {
  readonly r: number;
  readonly L: number;
  readonly kind: Kind;
  readonly pitchOf: (t: Tray) => Pitch;
  readonly barsOf: (t: Tray, p: Pitch) => boolean;
  /** Which handles show in the whole (or split) tray. */
  readonly handles: (t: Tray, slides: number) => { readonly rows: boolean; readonly len: boolean };
  /** The show-me hand's handle; null: none. `tried`: she has tapped an odd handle. */
  readonly guide: (t: Tray, slides: number, tried: boolean) => Axis | null;
  readonly options: readonly number[];
  /** True: the numbers show from the start (no handle to cut with). */
  readonly choicesAtOnce: boolean;
  /** Space above the tray for the length handle. */
  readonly roomAbove: boolean;
  readonly practice: boolean;
  readonly oddLine: (axis: Axis, t: Tray) => Bi;
  readonly cutLine: (axis: Axis) => Bi;
  readonly slidLine: (m: Tray) => Bi;
  /** The right number: the board has played done and cheer; the config says its lines. */
  readonly onRight: (m: Tray) => void;
  readonly missLine: (x: number) => Bi;
  readonly hint: (m: Moment) => Bi | null;
  readonly help: (m: Moment) => Bi | null;
}


export function HandleBoard({
  cfg,
  scope,
  actions,
  aside,
}: {
  cfg: HandleConfig;
  scope: string;
  /** The buttons after the numbers: Weiter, Jetzt üben or the practice bar. */
  actions: (done: boolean) => ReactNode;
  /** Beside the tray (Oma's chain of sums once she has the answer). */
  aside?: (done: boolean) => ReactNode;
}) {
  const k = useKitty();
  const c = useCounting();
  const ab = cfg.r * cfg.L;
  const [tray, setTray] = useState(() => freshTray(cfg.r, cfg.L));
  const [chain, setChain] = useState<readonly (readonly [number, number])[]>([[cfg.r, cfg.L]]);
  // Slides made, counted apart from the chain, which shrinks when a slide returns to an earlier shape.
  const [slides, setSlides] = useState(0);
  const [fly, setFly] = useState<GridFly | null>(null);
  const [tried, setTried] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const flights = useRef(0);
  const barsSaid = useRef(false);

  const pitch = cfg.pitchOf(tray);
  const bars = cfg.barsOf(tray, pitch);
  const phase = tray.phase.kind;
  const choices = cfg.choicesAtOnce || slides > 0;
  const shown = !done && (phase === "whole" || phase === "split") ? cfg.handles(tray, slides) : { rows: false, len: false };
  const moment: Moment = { tray, slides, choices, done };
  useHelp(cfg.help(moment));

  /** The bars line comes first, the first time the tray turns into bars. */
  const sayWithBars = (t: Tray, line: Bi) => {
    if (cfg.barsOf(t, cfg.pitchOf(t)) && !barsSaid.current) {
      barsSaid.current = true;
      k.say(T.bars[cfg.kind], { mood: "curious" });
      k.say(line, { queue: true });
    } else k.say(line, { mood: "curious" });
  };

  const onHandle = (axis: Axis) => {
    k.cut();
    const t: Tray = phase === "split" ? { ...tray, phase: WHOLE } : tray;
    if ((axis === "rows" ? t.r : t.L) % 2 === 1) {
      sfx.lookAgain();
      setTray({ ...t, phase: { kind: "split", axis } });
      setTried(true);
      // Her pick between the handles: the one wrong-pick look, the line carries no mood of its own.
      k.react("wrongPick");
      k.say(cfg.oddLine(axis, t));
      return;
    }
    sfx.snip();
    const next = cutTray(t, axis);
    setTray(next);
    sayWithBars(next, cfg.cutLine(axis));
  };

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (piece !== "half" || (spot !== "end" && spot !== "below")) return;
    k.cut();
    const { tray: m, moved } = mergeTray(tray);
    flights.current += 1;
    setTray(m);
    setFly({ key: flights.current, order: moved, stagger: staggerFor(moved.length) });
    // Back to a shape already shown (6 × 15 to 3 × 30 to 6 × 15): the chain goes back to it, so it never outgrows the card.
    const seen = chain.findIndex(([a, b]) => a === m.r && b === m.L);
    setChain(seen >= 0 ? chain.slice(0, seen + 1) : [...chain, [m.r, m.L]]);
    setSlides(slides + 1);
    sayWithBars(m, cfg.slidLine(m));
    return true;
  };

  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === ab) {
      sfx.done();
      k.react("cheer");
      setDone(true);
      // A half still waiting to slide goes back: a slide after the answer would start new lines.
      setTray({ ...tray, phase: WHOLE });
      cfg.onRight(tray);
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    const L = tray.L;
    // The count starts when the lines are over: a line said by the count's `then` would cut them.
    k.say(cfg.missLine(n), {
      then: () =>
        k.say(T.countIn, { then: () => c.run("help", Math.min(2, tray.r - 1), { say: (i) => String(i * L), then: () => k.say(T.missCountOn) }) }),
    });
  };

  const deco = (p: Placed): Deco => (phase === "whole" || phase === "split" ? { glow: p.r < c.shown("help") } : {});
  const rowsSlide = tray.phase.kind === "slide" && tray.phase.axis === "rows";
  const hint = cfg.hint(moment);
  const board = (
    <PickPlace onPlace={onPlace}>
      <TrayGrid
        tray={tray}
        pitch={pitch}
        kind={cfg.kind}
        label={T.trayAria(tray.r, tray.L, cfg.kind)}
        bars={bars}
        scope={scope}
        fly={fly}
        reserve={{ left: TOOL_W, top: cfg.roomAbove ? 56 : 0, right: cfg.practice ? 28 : 0 }}
        decorate={deco}
        halfLabel={rowsSlide ? T.halfLower : T.halfRight}
        slotId={rowsSlide ? "end" : "below"}
        slotLabel={rowsSlide ? T.slotEnd : T.slotBelow}
      >
        <Handles rows={shown.rows} len={shown.len} guide={cfg.guide(tray, slides, tried)} onTap={onHandle} />
      </TrayGrid>
    </PickPlace>
  );
  const numbers = choices && !done && <NumberChoices options={cfg.options} picked={picked} onPick={pick} />;
  return (
    <>
      <Scene>
        <div className="hd-col">
          <Top text={chainText(chain, done ? ab : undefined)} />
          <div className="hd-board" data-size={cfg.practice ? "practice" : undefined}>
            {aside ? (
              <div className="hd-idea">
                {board}
                {aside(done)}
              </div>
            ) : (
              board
            )}
          </div>
          {cfg.practice && <div className="hd-choices">{numbers}</div>}
          <div className="hd-hint">{hint && <Hint line={hint} />}</div>
        </div>
      </Scene>
      <Actions compact={cfg.practice}>
        {!cfg.practice && numbers}
        {actions(done)}
      </Actions>
      <HdLook />
    </>
  );
}
