import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { HTML_LANG } from "../../ui/lang.ts";
import { MountainIcon, SpeakerIcon } from "./art.tsx";
import { DECISION_ATTR, helpNow, setHintLine, showMe } from "./guide.tsx";
import { onKittyInterrupt, useKitty } from "./kitty.tsx";
import { barMisplaced } from "./limits.ts";
import { mountOrder } from "./practice.ts";
import type { Practice } from "./practice.ts";
import { sfx } from "./sound.ts";
import { dropOwned, holdLines, speak, speakLine } from "./speech.ts";
import { currentStepKind } from "./steps.tsx";
import { nudgeWatch, useWatching } from "./turn.tsx";
import { KIT } from "./text.ts";
import type { Bi, Lang } from "./types.ts";
import { whyGiveaway } from "./why-check.ts";

const POP = { type: "spring", stiffness: 320, damping: 14 } as const;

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
      transition={calm ? undefined : { ...POP, delay }}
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
      transition={calm ? undefined : POP}
    >
      <div className="pl-title-pics">
        {pics.map((p, i) => (
          <motion.div
            key={i}
            animate={calm ? { y: 0 } : { y: [0, -22, 0] }}
            transition={calm ? { duration: 0 } : { repeat: Infinity, duration: 1.1, delay: i * 0.18 }}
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
function notYetTap(lang: Lang): void {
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
  guide = false,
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
  /** The show-me hand points here. Never on the one right answer of a decision. */
  guide?: boolean;
  /** Not yet: it stays tappable, and a tap reads the help and shows the hand, like a locked piece. Use it, not `disabled`, for a choice she may not make yet. */
  notYet?: boolean;
  /** Said as an aside when the button gets keyboard focus (`:focus-visible`), never on a tap. For a button that shows only a picture. */
  focusLine?: Bi;
  children: ReactNode;
}) {
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const locked = pop && watching;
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
      initial={calm ? { opacity: 0 } : { scale: 0, opacity: 0 }}
      animate={calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
      whileHover={calm || still ? undefined : { y: -3 }}
      whileTap={calm || still ? undefined : { scale: 0.92 }}
      transition={calm ? undefined : POP}
    >
      {children}
    </motion.button>
  );
}

/**
 * One choice of a verdict: `line` is its label, `sign` a picture or sign before it, `tone` only where an existing line
 * names its colour. With `picture` the button shows only the picture: `line` is then its accessible name, said as an
 * aside when the button gets keyboard focus (`:focus-visible`), never on a tap; `sign` is left out.
 */
export interface JudgeChoice<I extends string> {
  readonly id: I;
  readonly line: Bi;
  readonly sign?: ReactNode;
  readonly tone?: Tone;
  readonly picture?: ReactNode;
}

/** How big verdict buttons are. "compact": 22 px text, 20 px side padding, 64 px high, so two labels of about 23 characters fit one row (UX C1). */
export type JudgeSize = "big" | "compact";

/**
 * One random order of n indices per mount. It holds indices, not objects, so a re-render with new choice
 * objects (a language switch, a Hint change, KI-tty's turn) keeps the order; a remount draws anew.
 */
export function useMountOrder(n: number): readonly number[] {
  return useState(() => mountOrder())[0](n);
}

/**
 * Her verdict on a claim: 2 or 3 big buttons, shuffled once per mount, in one neutral tone, locked while KI-tty
 * shows something. `disabled`: not yet, a tap reads the help and shows the hand. `size="compact"`: smaller buttons
 * whenever asked (see `JudgeSize`). Start `onPick` with `k.cut()`. `order`: indices into `choices` kept by the caller
 * (for an order that must hold across remounts); one of the wrong length is ignored and the mount order is used.
 */
export function JudgeButtons<I extends string>({
  choices,
  onPick,
  label,
  disabled = false,
  size = "big",
  order: kept,
}: {
  choices: readonly [JudgeChoice<I>, JudgeChoice<I>] | readonly [JudgeChoice<I>, JudgeChoice<I>, JudgeChoice<I>];
  onPick: (id: I) => void;
  label?: Bi;
  disabled?: boolean;
  size?: JudgeSize;
  order?: readonly number[];
}) {
  const { lang } = useKitty();
  const drawn = useMountOrder(choices.length);
  const order = kept !== undefined && kept.length === choices.length ? kept : drawn;
  return (
    <div {...DECISION_ATTR} className="pl-decision" role="group" aria-label={label?.[lang]} data-size={size === "compact" ? "compact" : undefined}>
      {order.map((i) => {
        const c = choices[i];
        return c.picture !== undefined ? (
          <BigButton key={c.id} pop notYet={disabled} tone={c.tone ?? "plain"} label={c.line} focusLine={c.line} onClick={() => onPick(c.id)}>
            {c.picture}
          </BigButton>
        ) : (
          <BigButton key={c.id} pop notYet={disabled} tone={c.tone ?? "plain"} onClick={() => onPick(c.id)}>
            {c.sign} <Txt line={c.line} />
          </BigButton>
        );
      })}
    </div>
  );
}

/** The usual decision: "= gleich" and "≠ anders", in one order per mount and one neutral tone. `keepTone` keeps mint and coral where a line names the colour; `size` as in JudgeButtons. */
export function SameOrDifferent({
  onPick,
  keepTone = false,
  size = "big",
}: {
  onPick: (choice: "same" | "different") => void;
  keepTone?: boolean;
  size?: JudgeSize;
}) {
  return (
    <JudgeButtons
      choices={[
        { id: "same", line: KIT.same, sign: "=", tone: keepTone ? "same" : undefined },
        { id: "different", line: KIT.different, sign: "≠", tone: keepTone ? "diff" : undefined },
      ]}
      onPick={onPick}
      size={size}
    />
  );
}

export interface Reason {
  readonly id: string;
  readonly text: Bi;
}

/** A tap this soon after the reason cards appear is the second tap of a double tap on what stood there before. */
export const WHY_SETTLE_MS = 400;

/**
 * Two or three reason cards in one random order per mount (a language switch or a re-render keeps it). On mount
 * KI-tty asks `prompt` (default "Warum ist das so?"; null asks nothing, for a prediction). Each card has a speaker
 * that reads it aloud and does not pick. A picked card keeps a quiet tried mark and stays tappable. All cards share
 * one size. `right`: the right card's id; in development a warning names how it stands out (much longer, or the only
 * digit). Each pick calls `onPick`; the story gives each reason its own reaction and never says "wrong". A tap within
 * `WHY_SETTLE_MS` of mount, on a card or its speaker, is ignored: no sound, no mark, no pick.
 */
export function WhyChooser({
  reasons,
  onPick,
  prompt = KIT.whyPrompt,
  right,
}: {
  reasons: readonly Reason[];
  onPick: (id: string) => void;
  prompt?: Bi | null;
  right?: string;
}) {
  const k = useKitty();
  // Locked like a piece while KI-tty shows something: a pick in the middle would leave her board half done.
  const watching = useWatching();
  const order = useMountOrder(reasons.length);
  const [tried, setTried] = useState<ReadonlySet<string>>(() => new Set());
  const [shownAt] = useState(() => performance.now());
  const settling = () => performance.now() - shownAt < WHY_SETTLE_MS;
  useEffect(() => {
    if (prompt) k.say(prompt, { mood: "curious" });
    if (import.meta.env?.DEV && right !== undefined) {
      const result = whyGiveaway(reasons, right);
      if (result !== null) console.warn("[kit] WhyChooser: the right card stands out by", result, right);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pl-why" role="group" data-count={order.length} {...DECISION_ATTR}>
      {order.map((i) => {
        const r = reasons[i];
        return (
          <div key={r.id} className="pl-why-item" data-tried={tried.has(r.id) || undefined}>
            <motion.button
              type="button"
              className="pl-why-card"
              lang={HTML_LANG[k.lang]}
              aria-disabled={watching}
              whileHover={k.calm || watching ? undefined : { y: -4, rotate: -1 }}
              whileTap={k.calm || watching ? undefined : { scale: 0.95 }}
              onClick={() => {
                if (settling()) return;
                if (watching) {
                  nudgeWatch();
                  return;
                }
                sfx.tap();
                setTried((t) => new Set(t).add(r.id));
                onPick(r.id);
              }}
            >
              {r.text[k.lang]}
            </motion.button>
            <button
              type="button"
              className="pl-why-say"
              aria-label={KIT.replay[k.lang]}
              aria-disabled={watching}
              onClick={() => {
                if (settling()) return;
                if (watching) {
                  nudgeWatch();
                  return;
                }
                speakLine(r.text, k.lang, { aside: true });
              }}
            >
              <SpeakerIcon size={24} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export interface NumberChoicesProps {
  /** The numbers on offer, 2 to 6 of them. Shown smallest first, duplicates dropped. Whole numbers (a time goes in as minutes). */
  readonly options: readonly number[];
  /** Called with the number she tapped. Start the handler with `k.cut()`. */
  readonly onPick: (n: number) => void;
  /** Her current pick: a neutral outline. Never a right or wrong colour. */
  readonly picked?: number | null;
  /** Numbers she has already tried: paler, still tappable. For exploring only, never in a prediction round. */
  readonly tried?: readonly number[];
  /** What one button shows. Default: the number. */
  readonly text?: (n: number) => Bi | string;
  /** What a screen reader hears for one option. Default: what the button shows. */
  readonly say?: (n: number) => Bi;
  /** Name of the group, for example "Dein Tipp". */
  readonly label?: Bi;
  /** Not yet: a tap reads the help and shows the hand, like a locked piece. */
  readonly disabled?: boolean;
  /** No effect: a decision is ringed as a group by itself. Kept so older calls still type-check. */
  readonly guide?: boolean;
  /** Height and smallest width of a button in px, at least 48. Default 64. */
  readonly size?: number;
  /** A picture above the face of one option (a coin, a note). The button grows to hold it; `size` is then its least height. */
  readonly pic?: (n: number) => ReactNode;
}

/** A row of numbers to pick one from: a prediction, a guess, a number to try. The kit never judges the pick; the story does. */
export function NumberChoices({ options, onPick, picked = null, tried, text, say, label, disabled = false, size = 64, pic }: NumberChoicesProps) {
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const off = watching || disabled;
  const px = Math.max(48, size);
  const sorted = [...new Set(options)].sort((a, b) => a - b);
  return (
    <div {...DECISION_ATTR} className="pl-choices" role="group" aria-label={label?.[lang]}>
      {sorted.map((n) => {
        const shown = text ? text(n) : String(n);
        const face = typeof shown === "string" ? shown : shown[lang];
        const heard = say ? say(n)[lang] : face;
        return (
          <motion.button
            key={n}
            type="button"
            className="pl-choice"
            lang={HTML_LANG[lang]}
            data-pop=""
            data-tried={tried?.includes(n) || undefined}
            data-pic={pic ? "" : undefined}
            aria-pressed={picked === n}
            aria-disabled={off}
            aria-label={heard}
            style={pic ? { minHeight: px, minWidth: px, fontSize: Math.round(px * 0.45) } : { height: px, minWidth: px, fontSize: Math.round(px * 0.45) }}
            initial={calm ? { opacity: 0 } : { scale: 0, opacity: 0 }}
            animate={calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
            whileHover={calm || off ? undefined : { y: -3 }}
            whileTap={calm || off ? undefined : { scale: 0.94 }}
            transition={calm ? undefined : POP}
            onClick={() => {
              if (watching) {
                nudgeWatch();
                return;
              }
              if (disabled) {
                // Not yet: say what comes first, as a locked piece does.
                notYetTap(lang);
                return;
              }
              sfx.tap();
              onPick(n);
            }}
          >
            {pic ? (
              <>
                <span className="pl-choice-pic" aria-hidden="true">
                  {pic(n)}
                </span>
                <span>{face}</span>
              </>
            ) : (
              face
            )}
          </motion.button>
        );
      })}
    </div>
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
      transition={calm ? undefined : POP}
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
      const beat = (i: number) => {
        if (runs.current !== run) return;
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
        const word = opts.say ? opts.say(i) : String(i);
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

/** The way into practice: "Jetzt üben ▶". `guide` only where it is the one way on, never on a decision. */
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
      <Txt line={KIT.practise} /> ▶
    </BigButton>
  );
}

/** The start of a story: "Los geht's! ▶" in the green `go` tone. `quiet` and `pop` as on BigButton. */
export function StartButton({
  onClick,
  guide = false,
  quiet = false,
  pop = false,
}: {
  onClick: () => void;
  guide?: boolean;
  quiet?: boolean;
  pop?: boolean;
}) {
  return (
    <BigButton tone="go" guide={guide} quiet={quiet} pop={pop} onClick={onClick}>
      <Txt line={KIT.start} /> ▶
    </BigButton>
  );
}

/** One more example: the story's own `line` and "▶" in the yellow `sun` tone. `quiet` as on BigButton. */
export function MoreExamples({
  line,
  onClick,
  guide = false,
  quiet = false,
}: {
  line: Bi;
  onClick: () => void;
  guide?: boolean;
  quiet?: boolean;
}) {
  return (
    <BigButton tone="sun" guide={guide} quiet={quiet} onClick={onClick}>
      <Txt line={line} /> ▶
    </BigButton>
  );
}

/**
 * "Nochmal mit neuen Zahlen" and the "Steiler" switch. Both start a new round; steep stays until she switches it off.
 * `back` puts a BackArrow first and keeps the three in one row; `guide` points the show-me hand at "Nochmal"
 * (set it when the round is done).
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
