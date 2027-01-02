// A row of 2 to 4 pictures to pick one from, with a right one: the solid that rolls, the Rechteck, a thing for a
// unit. NumberChoices for pictures: the order comes from the place rule (pictureOrder, B15), her pick keeps a
// neutral mark (B11), and it is a Decision by itself.
import { motion } from "motion/react";
import { useRef } from "react";
import type { FocusEvent, ReactNode } from "react";
import { DECISION_ATTR } from "./guide.tsx";
import { useKitty } from "./kitty.tsx";
import { calmMotion } from "./motion.ts";
import { pictureOrder } from "./practice.ts";
import { speakLine } from "./speech.ts";
import { useTapGate } from "./targets.tsx";
import { POP } from "./tuning.ts";
import { useWatching } from "./turn.tsx";
import type { Bi } from "./types.ts";

export interface PictureOption<I extends string> {
  readonly id: I;
  /** The button's accessible name, said as an aside when it gets keyboard focus (never on a tap). */
  readonly label: Bi;
  readonly picture: ReactNode;
}

interface PictureChoicesProps<I extends string> {
  /** The right one and her likely slips, slips first in the order given. Only the first `count` - 1 slips show. */
  readonly pictures: readonly PictureOption<I>[];
  /** The id of the right picture. */
  readonly right: I;
  /** One key per question kind, as `poolOptions`: under it the right one's place follows the place rule. */
  readonly choiceKey: string;
  /** How many pictures, the right one included (default 3, fewer when there are fewer slips). */
  readonly count?: 2 | 3 | 4;
  /** Ids in the order to show, kept by the caller (a revisited step). Drawn once per mount when left out or when an id is unknown. */
  readonly order?: readonly I[];
  /** Called with the id she tapped. Start the handler with `k.cut()`. */
  readonly onPick: (id: I) => void;
  /** Her current pick: a neutral outline, never a right or wrong colour. Keep it after a wrong pick (B11). */
  readonly picked?: I | null;
  /** Name of the group. */
  readonly label?: Bi;
  /** Not yet: a tap reads the help and shows the hand. */
  readonly disabled?: boolean;
  /** Least height and width of a button in px, at least 48. Default 120. */
  readonly size?: number;
}

/** True when the element shows the keyboard focus ring; false where the browser cannot tell. */
function focusVisible(el: Element): boolean {
  try {
    return el.matches(":focus-visible");
  } catch {
    return false;
  }
}

/** Pictures to pick one from, with a right one. The kit never judges the pick; the story does. */
export function PictureChoices<I extends string>({
  pictures,
  right,
  choiceKey,
  count,
  order: kept,
  onPick,
  picked = null,
  label,
  disabled = false,
  size = 120,
}: PictureChoicesProps<I>) {
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const gate = useTapGate();
  const byId = new Map(pictures.map((p) => [p.id, p]));
  const valid = kept !== undefined && kept.length >= 2 && kept.every((id) => byId.has(id));
  // Drawn once, and only when no kept order stands: a draw moves the place history under choiceKey.
  const drawn = useRef<readonly I[] | null>(null);
  if (!valid && drawn.current === null) {
    const n = count ?? (Math.min(Math.max(pictures.length, 2), 4) as 2 | 3 | 4);
    drawn.current = pictureOrder(
      right,
      pictures.map((p) => p.id),
      { count: n, key: choiceKey },
    );
  }
  const order = valid ? kept : (drawn.current ?? []);
  const off = watching || disabled;
  const px = Math.max(48, size);
  return (
    <div {...DECISION_ATTR} className="pl-choices" role="group" aria-label={label?.[lang]}>
      {order.map((id) => {
        const p = byId.get(id);
        if (!p) return null;
        return (
          <motion.button
            key={p.id}
            type="button"
            className="pl-choice"
            data-pic=""
            data-pop=""
            aria-pressed={picked === p.id}
            aria-disabled={off}
            aria-label={p.label[lang]}
            style={{ minHeight: px, minWidth: px }}
            initial={calm ? { opacity: 0 } : { scale: 0, opacity: 0 }}
            animate={calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
            whileHover={calm || off ? undefined : { y: -3 }}
            whileTap={calm || off ? undefined : { scale: 0.94 }}
            transition={calmMotion(calm, POP)}
            onFocus={(e: FocusEvent<HTMLButtonElement>) => {
              if (focusVisible(e.currentTarget)) speakLine(p.label, lang, { aside: true });
            }}
            onClick={() => gate(() => onPick(p.id), { disabled })}
          >
            <span className="pl-choice-pic" aria-hidden="true">
              {p.picture}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
