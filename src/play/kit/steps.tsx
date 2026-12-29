// Moving between a story's steps, the same way in every story. The story keeps its steps with useSteps;
// the stage draws the step bar (StepNav) in the top bar next to the home button, so it never covers the
// story. Back and next always work, also to a step she has not reached yet. The browser's back button goes
// one step back, and from the first step home.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HTML_LANG } from "../../ui/lang.ts";
import { setStepHelp, stepChanged } from "./guide.tsx";
import { useKitty, useKittyControl } from "./kitty.tsx";
import { at } from "./at.ts";
import { sfx } from "./sound.ts";
import { MAX_STEPS, dotDimmed, nextHidden } from "./limits.ts";
import { noteStep, openStart, startIndex } from "./resume.ts";
import type { StepKind } from "./limits.ts";
import { KIT } from "./text.ts";
import { STEP_BAR } from "./tuning.ts";
import type { Bi, Lang, Mood } from "./types.ts";

export interface StepDef<S extends string = string> {
  readonly id: S;
  /** KI-tty's opening line for this step. Said when the story opens (first step) and whenever the step bar brings her here. */
  readonly line?: Bi;
  readonly mood?: Mood;
  /** What she has to do in this step, in KI-tty's words: said when she presses the help button. */
  readonly help?: Bi;
  /** What the step is for. The kit uses it only for structure warnings and the D6 step bar. */
  readonly kind?: StepKind;
}

export interface Steps<S extends string> {
  /** The step on screen. */
  readonly step: S;
  readonly index: number;
  readonly count: number;
  /** The furthest step index reached so far (the bar fills those dots). */
  readonly reached: number;
  /** Goes up whenever the step bar starts a step fresh: use it as a key to remount that step's parts. Never show it. */
  readonly visit: number;
  /** Start step `id` fresh: stops speech and pending `then`/`later`/counting, calls `onEnter(id)`, says its line. */
  go(id: S): void;
  /** `go` to the next step; nothing on the last one. */
  next(): void;
  /** `go` to the step before; nothing on the first one. */
  back(): void;
  /** The story's own flow moves on: only the step changes (no reset, no line, nothing stopped). */
  to(id: S): void;
}

interface StepsOptions<S extends string> {
  /** Put the screen into the state where step `id` begins, as if she had done every step before it. */
  readonly onEnter?: (id: S) => void;
}

interface NavState {
  readonly count: number;
  readonly index: number;
  readonly reached: number;
  /** The shown step's `kind`, null when it has none. */
  readonly kind: StepKind | null;
  /** Every step's `kind` in order, for the dots' `data-kind` (the walk finds decide and why steps by it). */
  readonly kinds: readonly (StepKind | null)[];
  goIndex(i: number): void;
}

let nav: NavState | null = null;
const subs = new Set<() => void>();
function publish(n: NavState | null) {
  nav = n;
  subs.forEach((f) => f());
}
function subscribe(f: () => void): () => void {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

// One extra history entry while she is past the first step, so the browser's back button lands here.
const GUARD = "kiTtyStep";
let guarded = false;
function guard(index: number) {
  if (index > 0 && !guarded) {
    window.history.pushState({ [GUARD]: true }, "", window.location.href);
    guarded = true;
  }
}

/** The kind of the step on screen; null outside a story with steps or for a step without a kind. */
export function currentStepKind(): StepKind | null {
  return nav?.kind ?? null;
}

/** For the app shell's popstate handler: true when the step bar took the browser's back (or forward) button. */
export function handleStepBack(): boolean {
  const n = nav;
  if (!n) {
    guarded = false;
    return false;
  }
  const state: unknown = window.history.state;
  if (state !== null && typeof state === "object" && GUARD in state) {
    guarded = true;
    if (n.index < n.count - 1) n.goIndex(n.index + 1);
    return true;
  }
  if (!guarded) return false;
  guarded = false;
  if (n.index > 0) n.goIndex(n.index - 1);
  else window.history.back();
  return true;
}

/** A story's steps, in order. Keep `steps` a module constant. */
export function useSteps<S extends string>(steps: readonly StepDef<S>[], opts: StepsOptions<S> = {}): Steps<S> {
  const k = useKitty();
  const control = useKittyControl();
  // U01: the shell may open the story on a later step (a resume); a step the story lacks opens step 1.
  const [st, setSt] = useState(() => {
    const i = startIndex(openStart(), steps.length);
    return { index: i, reached: i, visit: 0 };
  });
  const cur = useRef(st);
  cur.current = st;
  const live = useRef({ k, control, steps, onEnter: opts.onEnter });
  live.current = { k, control, steps, onEnter: opts.onEnter };

  const fns = useRef<{ goIndex(i: number): void; toIndex(i: number): void; enter(i: number): void } | null>(null);
  if (fns.current === null) {
    const set = (next: typeof st) => {
      cur.current = next;
      setSt(next);
    };
    const enter = (i: number) => {
      const l = live.current;
      set({ index: i, reached: Math.max(cur.current.reached, i), visit: cur.current.visit + 1 });
      const def = at(l.steps, i, "step");
      l.k.setMood(def.mood ?? "curious");
      l.onEnter?.(def.id);
      if (def.line) l.k.say(def.line, def.mood ? { mood: def.mood } : undefined);
    };
    fns.current = {
      goIndex(i) {
        const l = live.current;
        if (i < 0 || i >= l.steps.length) return;
        l.control.interrupt();
        sfx.page();
        enter(i);
      },
      enter,
      toIndex(i) {
        if (i < 0 || i >= live.current.steps.length) return;
        set({ index: i, reached: Math.max(cur.current.reached, i), visit: cur.current.visit });
      },
    };
  }
  const { goIndex, toIndex } = fns.current;

  useEffect(() => {
    const all = live.current.steps;
    if (import.meta.env?.DEV && all.length > MAX_STEPS) {
      console.warn(`[kit] ${all.length} steps, more than ${MAX_STEPS}, starting at "${all[0]?.id}"`);
    }
  }, []);

  useEffect(() => {
    // A resumed start begins like a dot jump to it, without the page sound: onEnter builds the step's screen.
    const i = cur.current.index;
    if (i > 0) {
      fns.current?.enter(i);
      return;
    }
    const first = live.current.steps[0];
    if (first?.line) live.current.k.say(first.line, first.mood ? { mood: first.mood } : undefined);
  }, []);

  useEffect(() => noteStep(st.index), [st.index]);

  useEffect(() => {
    publish({
      count: steps.length,
      index: st.index,
      reached: st.reached,
      kind: steps[st.index]?.kind ?? null,
      kinds: steps.map((s) => s.kind ?? null),
      goIndex,
    });
    guard(st.index);
    setStepHelp(steps[st.index]?.help ?? null);
  }, [st.index, st.reached, steps, goIndex]);

  useEffect(() => stepChanged(), [st.index, st.visit]);

  useEffect(
    () => () => {
      publish(null);
      setStepHelp(null);
      guarded = false;
    },
    [],
  );

  const indexOf = (id: S) => live.current.steps.findIndex((s) => s.id === id);
  return {
    step: at(steps, st.index, "step").id,
    index: st.index,
    count: steps.length,
    reached: st.reached,
    visit: st.visit,
    go: (id) => goIndex(indexOf(id)),
    next: () => goIndex(cur.current.index + 1),
    back: () => goIndex(cur.current.index - 1),
    to: (id) => toIndex(indexOf(id)),
  };
}

// NEW (drafts): the dot labels for screen readers.
function stepLabel(lang: Lang, n: number, m: number): string {
  return lang === "de" ? `Schritt ${n} von ${m}` : `Adım ${n}, toplam ${m}`;
}

function Arrow({ dir }: { dir: "back" | "next" }) {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path d={dir === "back" ? "M15 5 L8 12 L15 19" : "M9 5 L16 12 L9 19"} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The step bar. The stage renders it in the top bar while a story uses useSteps; stories never render it. */
export function StepNav() {
  const n = useSyncExternalStore(subscribe, () => nav);
  const { lang } = useKitty();
  if (!n || n.count < 2) return null;
  const hidden = nextHidden(STEP_BAR, n.kind);
  return (
    <nav className="pl-steps" aria-label={KIT.steps[lang]} lang={HTML_LANG[lang]}>
      <button type="button" className="pl-step-arrow" disabled={n.index === 0} aria-label={KIT.back[lang]} title={KIT.back[lang]} onClick={() => n.goIndex(n.index - 1)}>
        <Arrow dir="back" />
      </button>
      <ol className="pl-step-dots">
        {Array.from({ length: n.count }, (_, i) => (
          <li key={i}>
            <button
              type="button"
              className="pl-step-dot"
              data-reached={i <= n.reached}
              data-dim={dotDimmed(STEP_BAR, i, n.reached) || undefined}
              data-kind={n.kinds[i] ?? undefined}
              aria-current={i === n.index ? "step" : undefined}
              aria-label={stepLabel(lang, i + 1, n.count)}
              onClick={() => n.goIndex(i)}
            >
              <span />
            </button>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="pl-step-arrow"
        disabled={n.index === n.count - 1}
        data-hidden={hidden || undefined}
        tabIndex={hidden ? -1 : undefined}
        aria-hidden={hidden ? "true" : undefined}
        aria-label={KIT.next[lang]}
        title={KIT.next[lang]}
        onClick={() => n.goIndex(n.index + 1)}
      >
        <Arrow dir="next" />
      </button>
    </nav>
  );
}
