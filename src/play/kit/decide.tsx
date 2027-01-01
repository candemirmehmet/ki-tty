// Her decisions: verdict buttons, reason cards and number choices (split from ui.tsx).
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { HTML_LANG } from "../../ui/lang.ts";
import { SpeakerIcon } from "./art.tsx";
import { DECISION_ATTR } from "./guide.tsx";
import { useKitty } from "./kitty.tsx";
import { at } from "./at.ts";
import { mountOrder } from "./practice.ts";
import { sfx } from "./sound.ts";
import { speakLine } from "./speech.ts";
import { nudgeWatch, useWatching } from "./turn.tsx";
import { KIT } from "./text.ts";
import type { Bi } from "./types.ts";
import { BigButton, Txt, notYetTap } from "./ui.tsx";
import type { Tone } from "./ui.tsx";
import { whyGiveaway } from "./why-check.ts";
import { calmMotion } from "./motion.ts";
import { POP, SECOND_TAP_MS } from "./tuning.ts";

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
type JudgeSize = "big" | "compact";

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
        const c = at(choices, i, "JudgeButtons order");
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
export const WHY_SETTLE_MS = SECOND_TAP_MS;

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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the prompt is said once
  return (
    <div className="pl-why" role="group" data-count={order.length} {...DECISION_ATTR}>
      {order.map((i) => {
        const r = at(reasons, i, "WhyChooser order");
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

interface NumberChoicesProps {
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
            transition={calmMotion(calm, POP)}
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
