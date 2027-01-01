import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { HTML_LANG } from "../../ui/lang.ts";
import { MountainIcon } from "./art.tsx";
import { helpNow, setHintLine, showMe } from "./guide.tsx";
import { onKittyInterrupt, useKitty } from "./kitty.tsx";
import { barMisplaced } from "./limits.ts";
import type { Practice } from "./practice.ts";
import { sfx } from "./sound.ts";
import { dropOwned, holdLines, speak, speakLine, warmLines } from "./speech.ts";
import { currentStepKind } from "./steps.tsx";
import { nudgeWatch, useWatching } from "./turn.tsx";
import { KIT } from "./text.ts";
import type { Bi, Lang } from "./types.ts";
import { calmMotion } from "./motion.ts";
import { POP } from "./tuning.ts";

/** A line in the shown language. */
export function Txt({ line }: { line: Bi }) {
  const { lang } = useKitty();
  return <span lang={HTML_LANG[lang]}>{line[lang]}</span>;
}

/** The picture area of a story: fills the space and centres its content. */
export function Scene({ children }: { children: ReactNode }) {
  return <div className="pl-scene">{children}</div>;
}

/** The bar under the scene, for big buttons, hints and the practice bar. `compact`: one 72 px row (a Scene of at most 556 px fits above it). */
export function Actions({ children, compact = false }: { children?: ReactNode; compact?: boolean }) {
  return (
    <div className="pl-actions" data-compact={compact || undefined}>
      {children}
    </div>
  );
}

/**
 * A short instruction under the scene. It is read aloud once after KI-tty's current line, and again on a click.
 * Not yet said when its line or the language changes or it leaves the screen, it is dropped, never said late.
 */
export function Hint({ line, silent = false }: { line: Bi; silent?: boolean }) {
  const { lang } = useKitty();
  const said = useRef("");
  const owner = useRef<object>({});
  useEffect(() => setHintLine(line), [line]);
  useEffect(() => {
    const key = `${lang}:${line.de}`;
    if (silent || said.current === key) return;
    // After this render's own lines (a parent's effect may still speak), so the hint queues behind them.
    const t = window.setTimeout(() => {
      said.current = key;
      speakLine(line, lang, { queue: true, patient: true, owner: owner.current });
    }, 0);
    return () => window.clearTimeout(t);
  }, [line, lang, silent]);
  // Its own effect: `silent` alone changing keeps a hint that is waiting (the `said` guard would not say it again).
  useEffect(() => {
    const mine = owner.current;
    return () => dropOwned(mine);
  }, [line.de, lang]);
  return (
    <button type="button" className="pl-hint" lang={HTML_LANG[lang]} onClick={() => speakLine(line, lang, { aside: true })}>
      <span aria-hidden="true">👆 </span>
      {line[lang]}
    </button>
  );
}

/** A white panel; `active` gives it the yellow "your turn" border. */
export function Card({ active = false, className, children }: { active?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={`pl-card${className ? ` ${className}` : ""}`} data-active={active}>
      {children}
    </div>
  );
}

/** Big sum text on a white tile that pops in, for example "2 + 3 = 5". */
export function MathCard({ delay = 0, children }: { delay?: number; children: ReactNode }) {
  const { calm } = useKitty();
  return (
    <motion.div
      className="pl-math"
      initial={calm ? { opacity: 0 } : { scale: 0, rotate: -8, opacity: 0 }}
      animate={calm ? { opacity: 1 } : { scale: 1, rotate: 0, opacity: 1 }}
      transition={calmMotion(calm, { ...POP, delay })}
    >
      {children}
    </motion.div>
  );
}

/** A story's opening card: pictures that bounce over a title. */
export function TitleCard({ title, children }: { title: Bi; children?: ReactNode }) {
  const { calm } = useKitty();
  const pics = Array.isArray(children) ? children : children ? [children] : [];
  return (
    <motion.div
      className="pl-title-card"
      initial={calm ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
      animate={calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
      transition={calmMotion(calm, POP)}
    >
      <div className="pl-title-pics">
        {pics.map((p, i) => (
          <motion.div
            key={i}
            animate={calm ? { y: 0 } : { y: [0, -22, 0] }}
            transition={calmMotion(calm, { repeat: Infinity, duration: 1.1, delay: i * 0.18 })}
          >
            {p}
          </motion.div>
        ))}
      </div>
      <h2>
        <Txt line={title} />
      </h2>
    </motion.div>
  );
}

export type Tone = "go" | "same" | "diff" | "sun" | "plain";

/** A tap on something not open yet: say what comes first, as a locked piece does (existing lines only). */
export function notYetTap(lang: Lang): void {
  sfx.lookAgain();
  const { help, hint } = helpNow();
  const line = help ?? hint;
  if (line) speakLine(line, lang, { aside: true });
  showMe();
}

/** True when the element shows the keyboard focus ring; false where the browser cannot tell. */
function focusVisible(el: Element): boolean {
  try {
    return el.matches(":focus-visible");
  } catch {
    return false;
  }
}

export function BigButton({
  tone = "go",
  onClick,
  disabled = false,
  label,
  quiet = false,
  pop = false,
  lock = false,
  guide = false,
  enter = "pop",
  notYet = false,
  focusLine,
  children,
}: {
  tone?: Tone;
  onClick: () => void;
  disabled?: boolean;
  /** No tap sound (the button plays its own). */
  quiet?: boolean;
  /** For a button that shows only a picture or a sign. */
  label?: Bi;
  /** Hers to press when her turn begins: it pops with the pieces, and while KI-tty shows something it is locked like a piece. */
  pop?: boolean;
  /** Locked while KI-tty shows something (a tap nudges the badge), without popping with the pieces: the way on (`NextButton`). */
  lock?: boolean;
  /** The show-me hand points here. Never on the one right answer of a decision. */
  guide?: boolean;
  /** "fade": appears in place with no pop, for navigation that can appear during a show (its box is final at once). */
  enter?: "pop" | "fade";
  /** Not yet: it stays tappable, and a tap reads the help and shows the hand, like a locked piece. Use it, not `disabled`, for a choice she may not make yet. */
  notYet?: boolean;
  /** Said as an aside when the button gets keyboard focus (`:focus-visible`), never on a tap. For a button that shows only a picture. */
  focusLine?: Bi;
  children: ReactNode;
}) {
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const locked = (pop || lock) && watching;
  const still = disabled || locked || notYet;
  return (
    <motion.button
      type="button"
      className="pl-big"
      data-tone={tone}
      data-pop={pop ? "" : undefined}
      data-guide={guide && !disabled && !notYet ? "tap" : undefined}
      disabled={disabled}
      aria-disabled={locked || notYet || undefined}
      aria-label={label?.[lang]}
      onFocus={
        focusLine
          ? (e) => {
              if (focusVisible(e.currentTarget)) speakLine(focusLine, lang, { aside: true });
            }
          : undefined
      }
      onClick={() => {
        if (locked) {
          nudgeWatch();
          return;
        }
        if (notYet) {
          notYetTap(lang);
          return;
        }
        if (!quiet) sfx.tap();
        onClick();
      }}
      initial={calm || enter === "fade" ? { opacity: 0 } : { scale: 0, opacity: 0 }}
      animate={calm || enter === "fade" ? { opacity: 1 } : { scale: 1, opacity: 1 }}
      whileHover={calm || still ? undefined : { y: -3 }}
      whileTap={calm || still ? undefined : { scale: 0.92 }}
      transition={calmMotion(calm, POP)}
    >
      {children}
    </motion.button>
  );
}

/** A number that pops onto a counted thing. */
export function CountBadge({ n }: { n: number }) {
  const { calm } = useKitty();
  return (
    <motion.span
      className="pl-badge"
      aria-hidden="true"
      initial={calm ? { opacity: 0 } : { scale: 0 }}
      animate={calm ? { opacity: 1 } : { scale: 1 }}
      transition={calmMotion(calm, POP)}
    >
      {n}
    </motion.span>
  );
}

/**
 * `n` copies of `item` in a wrapping row. The first `shown` carry count badges 1, 2, 3...;
 * the first `faded` are pale (taken away), and counting then starts after them.
 */
export function Pile({ n, item, shown = 0, faded = 0, className }: { n: number; item: ReactNode; shown?: number; faded?: number; className?: string }) {
  return (
    <div className={`pl-pile${className ? ` ${className}` : ""}`}>
      {Array.from({ length: n }, (_, i) => {
        const counted = i - faded;
        return (
          <span key={i} className="pl-pile-item" data-faded={i < faded}>
            {item}
            {counted >= 0 && counted < shown && <CountBadge n={counted + 1} />}
          </span>
        );
      })}
    </div>
  );
}

export interface Counting {
  /**
   * Count 1 to n under `key`, one number about every 0.65 s with a ding; `speak` also says the numbers.
   * `say` says something else at each count (a running total: `(i) => String(i * 5)`); null says nothing.
   * A spoken count waits for each number to be said before the next badge, and holds KI-tty's new
   * lines back until it is over (`holdLines`). Use it, not `k.later` with `k.say`, so `clear()` stops
   * the voice with the badges.
   */
  run(key: string, n: number, opts?: { speak?: boolean; say?: (i: number) => string | null; step?: number; then?: () => void }): void;
  /** How far `key` has counted (0 when not counted). Pass it to Pile's `shown`. */
  shown(key: string): number;
  clear(): void;
}

/** The visual counting help. */
export function useCounting(): Counting {
  const { lang } = useKitty();
  const [shown, setShown] = useState<Readonly<Record<string, number>>>({});
  const timers = useRef<number[]>([]);
  /** Bumped when counting stops, so a run's late beat or `then` knows it is no longer wanted. */
  const runs = useRef(0);
  /** Releases of the holds that spoken runs opened (`holdLines`); each is safe to call twice. */
  const holds = useRef<(() => void)[]>([]);
  /** Stops every run: no further beat or `then`, and the story's held lines may go on. */
  const stop = () => {
    runs.current += 1;
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    const open = holds.current;
    holds.current = [];
    open.forEach((release) => release());
  };
  // An unmount stops the run too, so a hold never outlives its counter (else every later line waits).
  useEffect(() => stop, []);
  // A step change or the home button stops the counting too.
  useEffect(
    () =>
      onKittyInterrupt(() => {
        stop();
        setShown({});
      }),
    [],
  );
  return {
    run(key, n, opts = {}) {
      const step = opts.step ?? (n > 12 ? 350 : 650);
      const run = runs.current;
      const then = opts.then;
      const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
      setShown((s) => ({ ...s, [key]: 0 }));
      if (n < 1 || (!opts.speak && !opts.say)) {
        for (let i = 1; i <= n; i++)
          later(() => {
            setShown((s) => ({ ...s, [key]: i }));
            sfx.ding(i);
          }, i * step);
        later(() => {
          if (then && runs.current === run) then();
        }, (n + 1) * step);
        return;
      }
      // A spoken count holds KI-tty's new lines back, so a story line neither cuts the numbers nor
      // slips in between them. Each badge waits for the number before it to be said: a recorded
      // number can take longer than a beat.
      const release = holdLines();
      holds.current.push(release);
      // The next few numbers' clips are fetched ahead, so a slow network does not stretch the rhythm.
      const wordOf = (i: number) => (opts.say ? opts.say(i) : String(i));
      const AHEAD = 4;
      const warm = (from: number, to: number) => {
        const words: string[] = [];
        for (let i = from; i <= Math.min(to, n); i++) {
          const w = wordOf(i);
          if (w) words.push(w);
        }
        warmLines(words, lang);
      };
      warm(1, AHEAD);
      const beat = (i: number) => {
        if (runs.current !== run) return;
        warm(i + AHEAD, i + AHEAD);
        setShown((s) => ({ ...s, [key]: i }));
        sfx.ding(i);
        let said = false;
        let waited = false;
        const next = () => {
          if (!said || !waited || runs.current !== run) return;
          if (i < n) {
            beat(i + 1);
            return;
          }
          holds.current = holds.current.filter((r) => r !== release);
          release();
          if (then) then();
        };
        later(() => {
          waited = true;
          next();
        }, step);
        const word = wordOf(i);
        if (word)
          speak(word, lang, {
            queue: true,
            count: true,
            // Not at once: `stopSpeech` ends the word before the interrupt stops this run, and
            // the next number must not be asked for in between.
            onEnd: () =>
              later(() => {
                said = true;
                next();
              }, 0),
          });
        else said = true;
      };
      later(() => beat(1), step);
    },
    shown: (key) => shown[key] ?? 0,
    clear() {
      stop();
      setShown({});
    },
  };
}

/** A round 52 px arrow back (to the idea, to the examples). Navigation: never locked by a watch. */
export function BackArrow({ label, onClick }: { label: Bi; onClick: () => void }) {
  const { lang } = useKitty();
  return (
    <button
      type="button"
      className="pl-back"
      aria-label={label[lang]}
      title={label[lang]}
      onClick={() => {
        sfx.page();
        onClick();
      }}
    >
      <span aria-hidden="true">◀</span>
    </button>
  );
}

/**
 * In development, warn when a practice part sits in the wrong kind of step (`barMisplaced`). The check waits a
 * microtask: a part that mounts with a step change runs its effect before useSteps publishes the new step's kind.
 */
function useStructureCheck(part: "practiceBar" | "practiseButton"): void {
  useEffect(() => {
    if (!import.meta.env?.DEV) return;
    let live = true;
    queueMicrotask(() => {
      const kind = currentStepKind();
      if (live && barMisplaced(part, kind)) console.warn(`[kit] ${part} in a "${kind}" step`);
    });
    return () => {
      live = false;
    };
  }, [part]);
}

/**
 * The way into practice: "Jetzt üben ▶". `guide` only where it is the one way on, never on a decision. It turns the
 * page; the step change it leads to (`s.go`) adds no second page sound (one sound per moment, `sound.ts`).
 */
export function PractiseButton({ onClick, guide = false }: { onClick: () => void; guide?: boolean }) {
  useStructureCheck("practiseButton");
  return (
    <BigButton
      tone="go"
      quiet
      guide={guide}
      onClick={() => {
        sfx.page();
        onClick();
      }}
    >
      {/* One line: wrapped, the button grows a row and a full practice step no longer fits. */}
      <span className="pl-nowrap">
        <Txt line={KIT.practise} /> ▶
      </span>
    </BigButton>
  );
}

/**
 * The start of a story: "Los geht's! ▶" in the green `go` tone. The show-me hand points at it (it is always the way
 * on). `pop`: it pops with the pieces and is locked during a show; `quiet`: no tap sound (the click plays its own).
 */
export function StartButton({ onClick, quiet = false, pop = false }: { onClick: () => void; quiet?: boolean; pop?: boolean }) {
  return (
    <BigButton tone="go" guide quiet={quiet} pop={pop} onClick={onClick}>
      <Txt line={KIT.start} /> ▶
    </BigButton>
  );
}

/**
 * "Weiter ▶", the way on from a finished part, in the green `go` tone (B3). Locked while KI-tty shows something
 * (a tap nudges the badge). The show-me hand points at it unless `guide` is false (a decision waits beside it).
 */
export function NextButton({ onClick, guide = true, quiet = false }: { onClick: () => void; guide?: boolean; quiet?: boolean }) {
  return (
    <BigButton tone="go" lock guide={guide} quiet={quiet} onClick={onClick}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );
}

/**
 * The labelled way back, "◀ Zurück" / "◀ Geri", as a white pill (B4): inside an extra example or a practice round,
 * to where she came from. The 52 px `BackArrow` stays where a story has it. Navigation: never locked by a show; it
 * turns the page (`sfx.page`), like `BackArrow`. `arrowInName` keeps "◀ " in the accessible name and the word in a
 * `Txt` lang span, for pills that read "◀ Zurück" today (apples-away, fish), so their name stays the same. `line`: a
 * pill with its own words ("Zurück zur Idee"), same look and sound (O5 ruling 6); the default is the kit's word.
 */
export function BackPill({ onClick, arrowInName = false, line = KIT.back }: { onClick: () => void; arrowInName?: boolean; line?: Bi }) {
  const k = useKitty();
  return (
    <button
      type="button"
      className="pl-back-pill"
      onClick={() => {
        sfx.page();
        onClick();
      }}
    >
      {arrowInName ? (
        <>
          ◀ <Txt line={line} />
        </>
      ) : (
        <>
          <span aria-hidden="true">◀ </span>
          {k.t(line)}
        </>
      )}
    </button>
  );
}

/**
 * One more example: the story's own `line` and "▶" in the yellow `sun` tone, the one look for it in every story (B8).
 * Locked during a show by default, like the way on (O5 ruling 4).
 * `quiet` as on BigButton; `guide` where it is the one way on.
 */
export function MoreExamples({
  line,
  onClick,
  guide = false,
  quiet = false,
  arrow = true,
  pop = false,
  lock = true,
}: {
  line: Bi;
  onClick: () => void;
  guide?: boolean;
  quiet?: boolean;
  /** false: no "▶", for a story whose label never had one (the text freeze keeps what she reads and hears). */
  arrow?: boolean;
  pop?: boolean;
  lock?: boolean;
}) {
  return (
    <BigButton tone="sun" guide={guide} quiet={quiet} pop={pop} lock={lock} onClick={onClick}>
      <Txt line={line} />
      {arrow && " ▶"}
    </BigButton>
  );
}

/**
 * "Nochmal mit neuen Zahlen" and the "Steiler" switch. Both start a new round; steep stays until she switches it off.
 * `back` puts a BackArrow first and keeps the three in one row. The show-me hand points at "Nochmal" by itself once
 * no decision on the board waits (every choice answered, `guide.tsx`); `guide` points it there in any case (set it
 * when the round is done, in a round without a decision).
 */
export function PracticeBar<K extends string>({
  practice,
  guide = false,
  back,
}: {
  practice: Practice<K>;
  guide?: boolean;
  back?: { readonly label: Bi; readonly onClick: () => void };
}) {
  useStructureCheck("practiceBar");
  // A new round must not hear the last round's pending lines and timers.
  const k = useKitty();
  const steep = practice.band === "steep";
  return (
    <div className="pl-practice" data-row={back ? "" : undefined}>
      {back && <BackArrow label={back.label} onClick={back.onClick} />}
      <BigButton
        tone="go"
        quiet
        enter="fade"
        guide={guide}
        onClick={() => {
          sfx.page();
          k.cut();
          practice.next();
        }}
      >
        <Txt line={KIT.again} />
      </BigButton>
      <button type="button" className="pl-steep" aria-pressed={steep} onClick={() => {
          sfx.page();
          k.cut();
          practice.next(steep ? "normal" : "steep");
        }}
      >
        <MountainIcon /> <Txt line={KIT.steeper} />
      </button>
    </div>
  );
}
