// Selectable cards: the one input primitive for MULTI, CHOICE and the why step (task 0017, plan 0001
// section 3.7). Keyboard first: Tab enters the group at one stop, the arrow keys (and Home, End) move
// between cards, Space or Enter chooses. A click chooses too. Click-to-place and drag come with plan 0003.
// With `everyCardTabStop` Tab stops at each card instead (task 0028).
//
// Controlled: the cards show `selected` as given and only ask for a change through `onSelect` and
// `onDeselect`, so the runner's working state and undo decide what is chosen. The component gets no
// correct mark and writes no text of its own: the label and the card texts come from the caller.
//
// Look: D1 pick B "Box tiles" at 72 px (docs/sprints/sprint-01.md, D1 row).
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import type { Lang } from "../schemas/story.ts";
import { shellTransition, useCalmMode } from "./calm.tsx";
import { Line } from "./Line.tsx";

/** D1 pick B: the tile height and colours. Every size is at least the 48 px of ADR-0010. */
export const BOX_TILES = {
  size: 72,
  cream: "#fff8dd",
  creamHover: "#f0dc9a",
  mint: "#3ccf91",
  mintTint: "#dff7ea",
  sun: "#ffd23f",
  ink: "#2b1d12",
  boxEdge: "#8a7a52",
  boxFace: "#ffffff",
  mark: 30,
} as const;

export interface CardOption {
  readonly id: string;
  /** The card's text in `lang`, placeholders already filled; other-language parts are marked by Line. */
  readonly text: string;
}

export interface SelectableCardsProps {
  /** MULTI: checkboxes, any number chosen. CHOICE and why: radio buttons, one chosen. */
  readonly multiple: boolean;
  /** The group's accessible name, from the content (never written here). */
  readonly label: string;
  readonly options: readonly CardOption[];
  /** The ids chosen now, as the runner says. */
  readonly selected: readonly string[];
  readonly lang: Lang;
  readonly onSelect: (id: string) => void;
  readonly onDeselect: (id: string) => void;
  /** "row" wraps short tiles side by side (numbers); "column" stacks long ones (why sentences). */
  readonly layout?: "row" | "column";
  /**
   * True: Tab stops at every card, so Tab with Space or Enter is enough and the arrow keys are an
   * extra (task 0028, the why step). Left out: the group is one Tab stop.
   */
  readonly everyCardTabStop?: boolean;
}

/** The mark's fill appears with a small spring, or only fades in calm mode (ADR-0018). */
export function markTransition(calm: boolean) {
  return calm
    ? shellTransition(true)
    : {
        initial: { scale: 0 },
        animate: { scale: 1 },
        exit: { scale: 0 },
        transition: { type: "spring", stiffness: 500, damping: 18 } as const,
      };
}

const KEYS_NEXT = new Set(["ArrowRight", "ArrowDown"]);
const KEYS_PREVIOUS = new Set(["ArrowLeft", "ArrowUp"]);
const KEYS_CHOOSE = new Set([" ", "Enter"]);

export function SelectableCards({ multiple, label, options, selected, lang, onSelect, onDeselect, layout = "row", everyCardTabStop = false }: SelectableCardsProps) {
  const { calm } = useCalmMode();
  const cards = useRef(new Map<string, HTMLElement>());
  // The card last focused or clicked: it keeps the Tab stop, so Tab out and back in returns to it.
  const [active, setActive] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const [hovered, setHovered] = useState<string>();
  // Like :focus-visible: the ring shows for focus from the keyboard, not for a card just pressed with a pointer.
  // A focus that does not follow a pointer press on that card (Tab in from outside) counts as keyboard.
  const [keyboard, setKeyboard] = useState(true);
  // The card under a pointer press, until the press ends. A press may end with no focus and no click (on
  // the card that has focus, then dragged off or right-clicked; or cancelled), so a key, a cancel and the
  // pressed card losing focus end it too. Not pointerup or pointerleave: on touch both come before the
  // focus that the tap gives.
  const pressed = useRef<string>(undefined);

  const has = (id: string | undefined): id is string => id !== undefined && options.some((option) => option.id === id);
  const chosenRadio = multiple ? undefined : selected.find((id) => has(id));
  const tabStop = has(active) ? active : (chosenRadio ?? options[0]?.id);

  const choose = (id: string) => {
    if (!selected.includes(id)) onSelect(id);
    else if (multiple) onDeselect(id);
  };

  const moveTo = (index: number) => {
    const id = options[(index + options.length) % options.length]?.id;
    if (id === undefined) return;
    setActive(id);
    cards.current.get(id)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number, id: string) => {
    pressed.current = undefined;
    setKeyboard(true);
    if (KEYS_NEXT.has(event.key)) moveTo(index + 1);
    else if (KEYS_PREVIOUS.has(event.key)) moveTo(index - 1);
    else if (event.key === "Home") moveTo(0);
    else if (event.key === "End") moveTo(options.length - 1);
    else if (KEYS_CHOOSE.has(event.key)) {
      // A held key repeats: choose once per press, as a native checkbox does.
      if (!event.repeat) choose(id);
    }
    else return;
    event.preventDefault();
  };

  return (
    <div role={multiple ? "group" : "radiogroup"} aria-label={label} style={groupStyle(layout)}>
      {options.map((option, index) => {
        const on = selected.includes(option.id);
        return (
          <div
            key={option.id}
            ref={(element) => {
              if (element) cards.current.set(option.id, element);
              else cards.current.delete(option.id);
            }}
            role={multiple ? "checkbox" : "radio"}
            aria-checked={on}
            tabIndex={everyCardTabStop || option.id === tabStop ? 0 : -1}
            style={cardStyle({ on, ring: keyboard && focused === option.id, hover: hovered === option.id, layout })}
            onPointerDown={() => {
              pressed.current = option.id;
              setKeyboard(false);
            }}
            onPointerCancel={() => {
              pressed.current = undefined;
            }}
            onPointerEnter={() => setHovered(option.id)}
            onPointerLeave={() => setHovered((id) => (id === option.id ? undefined : id))}
            onFocus={() => {
              setKeyboard(pressed.current !== option.id);
              pressed.current = undefined;
              setFocused(option.id);
              setActive(option.id);
            }}
            onBlur={() => {
              // A press on another card blurs this one first: only this card's own press ends here.
              if (pressed.current === option.id) pressed.current = undefined;
              setFocused((id) => (id === option.id ? undefined : id));
            }}
            onClick={() => {
              pressed.current = undefined;
              setActive(option.id);
              choose(option.id);
            }}
            onKeyDown={(event) => onKeyDown(event, index, option.id)}
          >
            <Mark multiple={multiple} on={on} calm={calm} />
            <Line text={option.text} lang={lang} />
          </div>
        );
      })}
    </div>
  );
}

/** A box for MULTI, a dot for CHOICE and why; filled mint when chosen. */
function Mark({ multiple, on, calm }: { multiple: boolean; on: boolean; calm: boolean }) {
  return (
    <span data-mark={multiple ? "box" : "dot"} aria-hidden="true" style={markStyle(multiple, on)}>
      <AnimatePresence initial={false}>
        {on && (
          <motion.span key="fill" data-mark-fill="" style={fillStyle(multiple)} {...markTransition(calm)}>
            {multiple && <Tick />}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true" focusable="false" style={{ display: "block" }}>
      <path d="M5 12.5 L10 17.5 L19 7" stroke={BOX_TILES.boxFace} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function groupStyle(layout: "row" | "column"): CSSProperties {
  return { display: "flex", flexDirection: layout, flexWrap: layout === "row" ? "wrap" : "nowrap", gap: 14 };
}

function cardStyle({ on, ring, hover, layout }: { on: boolean; ring: boolean; hover: boolean; layout: "row" | "column" }): CSSProperties {
  const { size } = BOX_TILES;
  return {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 12,
    minHeight: size,
    minWidth: size,
    padding: layout === "column" ? "12px 18px" : `8px ${Math.round(size * 0.32)}px 8px 16px`,
    fontSize: layout === "column" ? 19 : Math.max(19, Math.round(size * 0.36)),
    lineHeight: 1.25,
    textAlign: "left",
    color: BOX_TILES.ink,
    backgroundColor: on ? BOX_TILES.mintTint : BOX_TILES.cream,
    borderWidth: 3,
    borderStyle: "solid",
    borderColor: on ? BOX_TILES.mint : hover ? BOX_TILES.creamHover : "transparent",
    borderRadius: 16,
    cursor: "pointer",
    userSelect: "none",
    // The ring is a shadow: a yellow band inside a dark one, so one of them shows on any background. The
    // transparent outline keeps a visible focus in forced-colours mode, which drops shadows.
    outline: ring ? "2px solid transparent" : "none",
    ...(ring ? { boxShadow: `0 0 0 5px ${BOX_TILES.sun}, 0 0 0 8px ${BOX_TILES.ink}` } : {}),
    transition: "background-color 0.15s, border-color 0.15s, box-shadow 0.15s",
  };
}

function markStyle(multiple: boolean, on: boolean): CSSProperties {
  return {
    position: "relative",
    flex: "none",
    boxSizing: "border-box",
    display: "grid",
    placeItems: "center",
    width: BOX_TILES.mark,
    height: BOX_TILES.mark,
    borderWidth: 3,
    borderStyle: "solid",
    borderColor: on ? BOX_TILES.mint : BOX_TILES.boxEdge,
    borderRadius: multiple ? 8 : "50%",
    backgroundColor: BOX_TILES.boxFace,
  };
}

function fillStyle(multiple: boolean): CSSProperties {
  return multiple
    ? { position: "absolute", inset: 1, display: "block", padding: 1, borderRadius: 4, backgroundColor: BOX_TILES.mint }
    : { display: "block", width: 14, height: 14, borderRadius: "50%", backgroundColor: BOX_TILES.mint };
}
