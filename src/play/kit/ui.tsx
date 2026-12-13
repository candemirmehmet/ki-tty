import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { HTML_LANG } from "../../ui/lang.ts";
import { MountainIcon } from "./art.tsx";
import { setHintLine } from "./guide.tsx";
import { onKittyInterrupt, useKitty } from "./kitty.tsx";
import { shuffle } from "./practice.ts";
import type { Practice } from "./practice.ts";
import { sfx } from "./sound.ts";
import { speak } from "./speech.ts";
import { nudgeWatch, useWatching } from "./turn.tsx";
import { KIT } from "./text.ts";
import type { Bi } from "./types.ts";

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

/** The bar under the scene, for big buttons, hints and the practice bar. */
export function Actions({ children }: { children?: ReactNode }) {
  return <div className="pl-actions">{children}</div>;
}

/** A short instruction under the scene. It is read aloud once after KI-tty's current line, and again on a click. */
export function Hint({ line, silent = false }: { line: Bi; silent?: boolean }) {
  const { lang } = useKitty();
  const said = useRef("");
  useEffect(() => setHintLine(line), [line]);
  useEffect(() => {
    const key = `${lang}:${line.de}`;
    if (silent || said.current === key) return;
    // After this render's own lines (a parent's effect may still speak), so the hint queues behind them.
    const t = window.setTimeout(() => {
      said.current = key;
      speak(line[lang], lang, { queue: true, patient: true });
    }, 0);
    return () => window.clearTimeout(t);
  }, [line, lang, silent]);
  return (
    <button type="button" className="pl-hint" lang={HTML_LANG[lang]} onClick={() => speak(line[lang], lang, { aside: true })}>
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

export function BigButton({
  tone = "go",
  onClick,
  disabled = false,
  label,
  quiet = false,
  children,
}: {
  tone?: Tone;
  onClick: () => void;
  disabled?: boolean;
  /** No tap sound (the button plays its own). */
  quiet?: boolean;
  /** For a button that shows only a picture or a sign. */
  label?: Bi;
  children: ReactNode;
}) {
  const { lang, calm } = useKitty();
  return (
    <motion.button
      type="button"
      className="pl-big"
      data-tone={tone}
      disabled={disabled}
      aria-label={label?.[lang]}
      onClick={() => {
        if (!quiet) sfx.tap();
        onClick();
      }}
      initial={calm ? { opacity: 0 } : { scale: 0, opacity: 0 }}
      animate={calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
      whileHover={calm || disabled ? undefined : { scale: 1.06, rotate: -1 }}
      whileTap={calm || disabled ? undefined : { scale: 0.92 }}
      transition={calm ? undefined : POP}
    >
      {children}
    </motion.button>
  );
}

/** The usual decision: "= gleich" and "≠ anders". */
export function SameOrDifferent({ onPick }: { onPick: (choice: "same" | "different") => void }) {
  return (
    <>
      <BigButton tone="same" onClick={() => onPick("same")}>
        = <Txt line={KIT.same} />
      </BigButton>
      <BigButton tone="diff" onClick={() => onPick("different")}>
        ≠ <Txt line={KIT.different} />
      </BigButton>
    </>
  );
}

export interface Reason {
  readonly id: string;
  readonly text: Bi;
}

/**
 * Two or three reason cards in a random order (fixed while it is shown). On mount KI-tty asks
 * `prompt` (default "Warum ist das so?"; null asks nothing, for a prediction). Each pick calls
 * `onPick`; the story gives each reason its own reaction and never says "wrong".
 */
export function WhyChooser({ reasons, onPick, prompt = KIT.whyPrompt }: { reasons: readonly Reason[]; onPick: (id: string) => void; prompt?: Bi | null }) {
  const k = useKitty();
  // Locked like a piece while KI-tty shows something: a pick in the middle would leave her board half done.
  const watching = useWatching();
  const [order] = useState(() => shuffle(reasons));
  useEffect(() => {
    if (prompt) k.say(prompt, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pl-why" role="group" data-count={order.length}>
      {order.map((r) => (
        <motion.button
          key={r.id}
          type="button"
          className="pl-why-card"
          lang={HTML_LANG[k.lang]}
          aria-disabled={watching}
          whileHover={k.calm || watching ? undefined : { y: -4, rotate: -1 }}
          whileTap={k.calm || watching ? undefined : { scale: 0.95 }}
          onClick={() => {
            if (watching) {
              nudgeWatch();
              return;
            }
            sfx.tap();
            onPick(r.id);
          }}
        >
          {r.text[k.lang]}
        </motion.button>
      ))}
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
   * Use it, not `k.later` with `k.say`, so `clear()` stops the voice with the badges.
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
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  // A step change or the home button stops the counting too.
  useEffect(
    () =>
      onKittyInterrupt(() => {
        timers.current.forEach((t) => window.clearTimeout(t));
        timers.current = [];
        setShown({});
      }),
    [],
  );
  return {
    run(key, n, opts = {}) {
      const step = opts.step ?? (n > 12 ? 350 : 650);
      setShown((s) => ({ ...s, [key]: 0 }));
      for (let i = 1; i <= n; i++) {
        timers.current.push(
          window.setTimeout(() => {
            setShown((s) => ({ ...s, [key]: i }));
            sfx.ding(i);
            const word = opts.say ? opts.say(i) : opts.speak ? String(i) : null;
            if (word) speak(word, lang, { queue: true });
          }, i * step),
        );
      }
      const then = opts.then;
      if (then) timers.current.push(window.setTimeout(then, (n + 1) * step));
    },
    shown: (key) => shown[key] ?? 0,
    clear() {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      setShown({});
    },
  };
}

/** "Nochmal mit neuen Zahlen" and the "Steiler" switch. Both start a new round; steep stays until she switches it off. */
export function PracticeBar<K extends string>({ practice }: { practice: Practice<K> }) {
  // A new round must not hear the last round's pending lines and timers.
  const k = useKitty();
  const steep = practice.band === "steep";
  return (
    <div className="pl-practice">
      <BigButton
        tone="go"
        quiet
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
