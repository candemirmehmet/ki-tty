// KI-tty for the play app: what she says and how she feels (useKitty, for stories), and the panel that
// draws her with her bubble and the prototype's reactions (purr, sneeze, sleep, eyes on the pointer).
// None of the reactions run in calm mode.
import { motion, useAnimate } from "motion/react";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useCalmMode } from "../../ui/calm.tsx";
import { CATS, KiTty } from "../../ui/KiTty.tsx";
import type { CatId } from "../../ui/KiTty.tsx";
import { HTML_LANG } from "../../ui/lang.ts";
import { useLanguage } from "../../ui/language.tsx";
import { readStored, writeStored } from "../../ui/storage.ts";
import { AppleSvg, HeartSvg, SpeakerIcon } from "./art.tsx";
import { DECISION_SELECTOR, helpNow, showMe } from "./guide.tsx";
import { MAX_LINE } from "./limits.ts";
import { isWatching, nudgeWatch } from "./turn.tsx";
import { setSoundEnabled, sfx, wrongPickSound } from "./sound.ts";
import { dropQueued, isSpeaking, setSpeechEnabled, speak, stopSpeech, speakLine } from "./speech.ts";
import { KIT } from "./text.ts";
import { WRONG_PICK } from "./tuning.ts";
import type { Bi, Lang, Mood } from "./types.ts";
import { calmMotion } from "./motion.ts";
import { POP } from "./tuning.ts";

type Reaction = "hop" | "dance" | "sneeze" | "tumble" | "squash" | "search" | "cheer" | "wrongPick";

export interface SayOptions {
  readonly mood?: Mood;
  /** Speak after the current line instead of cutting it off. The bubble changes at once. */
  readonly queue?: boolean;
  /**
   * Runs once when this line is over: said by a clip or the device voice, cut by an aside (replay, the help button,
   * a hint click: it runs after the aside), silent (sound off, no voice: after the time the line would take), or a
   * lost end event (at the latest twice that time plus 4 s). Before her first tap the line waits, and so does `then`.
   * Only a new line without `queue`, `k.cut()`, a step change and the home button drop it. So a story never needs a
   * timer of its own as a fallback for `then` (no `sayThen`, no fixed `later` beside a `then`).
   */
  readonly then?: () => void;
}

export interface Kitty {
  readonly lang: Lang;
  readonly calm: boolean;
  readonly mood: Mood;
  t(line: Bi): string;
  say(line: Bi, opts?: SayOptions): void;
  setMood(mood: Mood): void;
  /**
   * A body reaction. "cheer" is a dance with hearts, a purr and a tada. "wrongPick" (her wrong pick) sets the
   * `WRONG_PICK` mood and plays its sound only if `WRONG_PICK.sound` (O1: none); no body move. "tumble" is the one
   * reaction when she catches KI-tty's own mistake. Only the mood changes in calm mode.
   */
  react(reaction: Reaction, opts?: { item?: ReactNode }): void;
  /** Something on her head (a plate, a crown of blocks), or null. */
  setHat(hat: ReactNode | null): void;
  /** A delayed step, cancelled by a step start, `cut()` or the home button. */
  later(ms: number, fn: () => void): void;
  /**
   * Drop everything still pending: the line being said, its `then`, every `later` and all counting.
   * Call it first in every answer handler and when a round is left, so nothing from before plays into
   * what comes next. Mood and hat stay.
   */
  cut(): void;
}

interface Effect {
  readonly name: Exclude<Reaction, "cheer" | "wrongPick"> | "none";
  readonly id: number;
  readonly item?: ReactNode;
}

interface Inner extends Kitty {
  readonly line: Bi;
  readonly override: string | null;
  readonly effect: Effect;
  readonly hat: ReactNode | null;
  readonly hearts: readonly number[];
  readonly cat: CatId;
  readonly soundOn: boolean;
  setSoundOn(on: boolean): void;
  setOverride(text: string | null): void;
  /** A line said as an aside (the help button): a pending `then` runs after it, so the help never strands a step. */
  tell(line: Bi, mood?: Mood): void;
  reset(): void;
  /** Stops speech, pending `then` and `later`, and kit counting; keeps mood and hat. */
  interrupt(): void;
}

// Kit parts that run their own timers (counting) stop with KI-tty.
const stoppers = new Set<() => void>();
/** Run `fn` whenever KI-tty is interrupted or reset; returns the unsubscribe. */
export function onKittyInterrupt(fn: () => void): () => void {
  stoppers.add(fn);
  return () => {
    stoppers.delete(fn);
  };
}

const CAT_KEY = "ki-tty.cat";
const SOUND_KEY = "ki-tty.sound";
const SLEEP_AFTER = 30_000;

const Ctx = createContext<Inner | undefined>(undefined);

/** In development, names a line too long for her bubble (`text:check` catches most; this catches built lines). */
function warnLong(l: Bi, lang: Lang): void {
  if (import.meta.env.DEV && l[lang].length > MAX_LINE) console.warn("[kit] line over", MAX_LINE, "characters:", l.de.slice(0, 60));
}

function useInner(): Inner {
  const k = useContext(Ctx);
  if (k === undefined) throw new Error("useKitty needs the play stage");
  return k;
}

export function useKitty(): Kitty {
  return useInner();
}

/** For the app shell only: clear KI-tty between screens. */
/** The cat she plays with (`StartGate` shows it). */
export function useKittyCat(): CatId {
  return useInner().cat;
}

export function useKittyControl(): { reset(): void; interrupt(): void } {
  return useInner();
}

/** For the settings: the sound switch. */
export function useSoundSwitch(): { soundOn: boolean; setSoundOn(on: boolean): void } {
  return useInner();
}

export function KittyProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage();
  const { calm } = useCalmMode();
  const [line, setLine] = useState<Bi>(KIT.greeting);
  const [override, setOverride] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("curious");
  const [effect, setEffect] = useState<Effect>({ name: "none", id: 0 });
  const [hat, setHat] = useState<ReactNode | null>(null);
  const [hearts, setHearts] = useState<readonly number[]>([]);
  // The cat picker is parked (task 0026); a stored choice is honoured.
  const [cat] = useState<CatId>(() => readStored(CAT_KEY, CATS) ?? "peach");
  const [soundOn, setSoundState] = useState(() => readStored(SOUND_KEY, ["on", "off"] as const) !== "off");

  const langRef = useRef(lang);
  langRef.current = lang;
  const calmRef = useRef(calm);
  calmRef.current = calm;
  const lineRef = useRef(line);
  lineRef.current = line;
  const moodRef = useRef(mood);
  moodRef.current = mood;
  const timers = useRef<number[]>([]);
  // Asleep after 30 quiet seconds: only her look changes, the bubble keeps the line she may be thinking about.
  const sleep = useRef<{ asleep: boolean; before: Mood }>({ asleep: false, before: "curious" });
  // `seq` moves on with every new line, `epoch` with every reset: a `then` runs only if neither moved.
  const seq = useRef(0);
  const epoch = useRef(0);

  useEffect(() => {
    setSoundEnabled(soundOn && !calm);
    setSpeechEnabled(soundOn);
  }, [soundOn, calm]);

  // A new language reads the current line again in the new voice. Lines still waiting are in the old
  // language: they are dropped, and their `then` runs after this line.
  const shownLang = useRef(lang);
  useEffect(() => {
    if (shownLang.current === lang) return;
    shownLang.current = lang;
    setOverride(null);
    dropQueued();
    speakLine(lineRef.current, lang, { aside: true });
  }, [lang]);

  // Left alone for 30 s she falls asleep; any click or key wakes her.
  useEffect(() => {
    if (calm) return;
    let last = Date.now();
    let wakeTimer = 0;
    const z = sleep.current;
    const act = (e: Event) => {
      last = Date.now();
      if (!z.asleep) return;
      z.asleep = false;
      setMood(z.before);
      // A tap on her bubble wakes her without a word: the wake line would swap the bubble (its key) and take away
      // the help or replay button under her finger before the click lands.
      if (e.target instanceof Element && e.target.closest(".pl-bubble")) return;
      setOverride(KIT.wake[langRef.current]);
      sfx.meow();
      speakLine(KIT.wake, langRef.current, { aside: true });
      // Her line and its buttons come back by themselves; a stuck child needs them.
      window.clearTimeout(wakeTimer);
      wakeTimer = window.setTimeout(() => setOverride(null), 1500);
    };
    const tick = window.setInterval(() => {
      // No sleep while she is deciding: a decision (practice included) on screen keeps her awake.
      if (isSpeaking() || isWatching() || document.querySelector(DECISION_SELECTOR) !== null) last = Date.now();
      if (z.asleep || Date.now() - last < SLEEP_AFTER) return;
      z.asleep = true;
      z.before = moodRef.current;
      setMood("sleepy");
    }, 2000);
    window.addEventListener("pointerdown", act);
    window.addEventListener("keydown", act);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("pointerdown", act);
      window.removeEventListener("keydown", act);
      window.clearTimeout(wakeTimer);
      if (z.asleep) setMood(z.before);
      z.asleep = false;
    };
  }, [calm]);

  const value: Inner = useMemo<Inner>(() => {
    const later = (ms: number, fn: () => void) => {
      timers.current.push(window.setTimeout(fn, ms));
    };
    return {
      lang,
      calm,
      mood,
      line,
      override,
      effect,
      hat,
      hearts,
      cat,
      soundOn,
      t: (l) => l[lang],
      say(l, opts = {}) {
        warnLong(l, langRef.current);
        setOverride(null);
        setLine(l);
        if (sleep.current.asleep) {
          // A new line wakes her without a word.
          sleep.current.asleep = false;
          if (!opts.mood) setMood(sleep.current.before);
        }
        if (opts.mood) setMood(opts.mood);
        if (!opts.queue) seq.current += 1;
        const mySeq = seq.current;
        const myEpoch = epoch.current;
        const then = opts.then;
        speak(l[langRef.current], langRef.current, {
          queue: opts.queue,
          parts: l.parts?.[langRef.current],
          onEnd: then
            ? () => {
                if (seq.current === mySeq && epoch.current === myEpoch) then();
              }
            : undefined,
        });
      },
      tell(l, m) {
        warnLong(l, langRef.current);
        setOverride(null);
        setLine(l);
        if (m) setMood(m);
        speak(l[langRef.current], langRef.current, { aside: true, parts: l.parts?.[langRef.current] });
      },
      setMood,
      react(r, opts = {}) {
        if (r === "wrongPick") {
          setMood(WRONG_PICK.mood);
          wrongPickSound();
          return;
        }
        if (r === "cheer") {
          setMood("happy");
          sfx.purr();
          sfx.tada();
        }
        if (r === "tumble") sfx.tumble();
        if (r === "squash") sfx.boing();
        if (calmRef.current) return;
        setEffect((e) => ({ name: r === "cheer" ? "dance" : r, id: e.id + 1, item: opts.item }));
        if (r === "cheer") {
          const base = Date.now();
          const ids = Array.from({ length: 7 }, (_, i) => base + i);
          setHearts((h) => [...h, ...ids]);
          window.setTimeout(() => setHearts((h) => h.filter((x) => !ids.includes(x))), 1900);
        }
      },
      setHat,
      later,
      setOverride,
      setSoundOn(on) {
        writeStored(SOUND_KEY, on ? "on" : "off");
        setSoundState(on);
      },
      cut() {
        value.interrupt();
      },
      interrupt() {
        epoch.current += 1;
        seq.current += 1;
        timers.current.forEach((t) => window.clearTimeout(t));
        timers.current = [];
        stopSpeech();
        setOverride(null);
        stoppers.forEach((fn) => fn());
      },
      reset() {
        epoch.current += 1;
        timers.current.forEach((t) => window.clearTimeout(t));
        timers.current = [];
        stopSpeech();
        stoppers.forEach((fn) => fn());
        setOverride(null);
        setMood("curious");
        setHat(null);
        setHearts([]);
      },
    };
  }, [lang, calm, mood, line, override, effect, hat, hearts, cat, soundOn]);

  return <Ctx value={value}>{children}</Ctx>;
}

/**
 * Her right answer, one sound (B7): `"step"` (one right pick, a row filled) plays `done`; `"task"` (the whole task or
 * round solved) is `k.react("cheer")`: dance, hearts, purr and the chord. Never both: `done` beside a cheer is one
 * chord anyway (`sound.ts` plays one rising chord per moment).
 */
export function celebrate(k: Kitty, size: "step" | "task"): void {
  if (size === "task") k.react("cheer");
  else sfx.done();
}

/** Where a thing at `el` has to move to reach her mouth, or null when she is not on screen. */
export function kittyMouthDelta(el: Element | null): { x: number; y: number } | null {
  const m = document.getElementById("pl-kitty-mouth")?.getBoundingClientRect();
  const r = el?.getBoundingClientRect();
  if (!m || !r) return null;
  return { x: m.left + m.width / 2 - (r.left + r.width / 2), y: m.top + m.height / 2 - (r.top + r.height / 2) };
}

/** True when the point (client coordinates) is on KI-tty. */
export function isOnKitty(x: number, y: number): boolean {
  const r = document.getElementById("pl-kitty")?.getBoundingClientRect();
  return !!r && x >= r.left - 20 && x <= r.right + 20 && y >= r.top - 20 && y <= r.bottom + 20;
}


export function KittyPanel() {
  const k = useInner();
  const { lang, calm } = k;
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [look, setLook] = useState<readonly [number, number]>([0, 0]);
  const [overlay, setOverlay] = useState<{ kind: "tumble" | "dizzy"; id: number; item?: ReactNode } | null>(null);
  const clicks = useRef<number[]>([]);
  const sneezeTimer = useRef(0);

  // Eyes follow the pointer.
  useEffect(() => {
    if (calm) {
      setLook([0, 0]);
      return;
    }
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = scope.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.42);
        const d = Math.hypot(dx, dy) || 1;
        const m = Math.min(1, d / 250);
        setLook([(dx / d) * m, (dy / d) * m]);
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [calm, scope]);

  useEffect(() => {
    const el = scope.current;
    if (!el || calm || k.effect.name === "none") return;
    switch (k.effect.name) {
      case "dance":
        animate(el, { rotate: [0, -10, 10, -10, 10, 0], y: [0, -26, 0, -26, 0, 0] }, { duration: 1.3 });
        break;
      case "hop":
        animate(el, { y: [0, -18, 0], scaleY: [1, 1.06, 1] }, { duration: 0.45 });
        break;
      case "sneeze":
        animate(el, { x: [0, -6, 6, -12, 12, -4, 0], scale: [1, 1.08, 0.9, 1.04, 1], rotate: [0, -5, 7, 0] }, { duration: 0.75 });
        break;
      case "search":
        animate(el, { rotate: [0, -12, 12, -12, 0], x: [0, -22, 22, -22, 0] }, { duration: 1.8 });
        break;
      case "tumble":
      case "squash":
        animate(
          el,
          { scaleY: [1, 1, 0.7, 1.12, 0.95, 1], scaleX: [1, 1, 1.2, 0.92, 1.03, 1], y: [0, 0, 24, -8, 0, 0] },
          { duration: 1.25, times: [0, 0.36, 0.5, 0.7, 0.85, 1] },
        );
        setOverlay({ kind: k.effect.name === "tumble" ? "tumble" : "dizzy", id: k.effect.id, item: k.effect.item });
        break;
    }
  }, [k.effect.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!overlay) return;
    const t = window.setTimeout(() => setOverlay(null), 2600);
    return () => window.clearTimeout(t);
  }, [overlay]);

  useEffect(() => () => window.clearTimeout(sneezeTimer.current), []);

  const pet = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((x) => now - x < 1200), now];
    if (clicks.current.length >= 3) {
      clicks.current = [];
      k.react("sneeze");
      sfx.sneeze();
      k.setOverride(KIT.sneeze[lang]);
      speakLine(KIT.sneeze, lang, { aside: true });
      window.clearTimeout(sneezeTimer.current);
      sneezeTimer.current = window.setTimeout(() => k.setOverride(null), 1400);
    } else {
      k.react("hop");
      sfx.purr();
    }
  };

  const text = k.override ?? k.line[lang];
  const cat = <KiTty cat={k.cat} mood={k.mood} look={calm ? undefined : look} />;

  return (
    <aside className="pl-kitty-col">
      <div className="pl-bubble-slot" role="status">
        <motion.div
          key={`${lang}:${text}`}
          className="pl-bubble"
          data-long={text.length > 230 ? "2" : text.length > 130 ? "1" : undefined}
          lang={HTML_LANG[lang]}
          initial={calm ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.92 }}
          animate={calm ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          transition={calmMotion(calm, POP)}
        >
          <p>{text}</p>
          {!k.override && (
            <div className="pl-bubble-do">
              <button
                type="button"
                className="pl-replay"
                onClick={() => {
                  // During her show a replay would run over what she is doing.
                  if (isWatching()) nudgeWatch();
                  else speakLine(k.line, lang, { aside: true });
                }}
              >
                <SpeakerIcon /> {KIT.replay[lang]}
              </button>
              <button
                type="button"
                className="pl-replay pl-help"
                onClick={() => {
                  if (isWatching()) {
                    // No line here: `say` would drop the `then` her show is waiting on.
                    nudgeWatch();
                    return;
                  }
                  sfx.tap();
                  const { help, hint } = helpNow();
                  if (help) k.tell(help, "happy");
                  else speakLine(hint ?? k.line, lang, { aside: true });
                  showMe();
                }}
              >
                <span aria-hidden="true">?</span> {KIT.help[lang]}
              </button>
            </div>
          )}
          <span className="pl-bubble-tail" aria-hidden="true" />
        </motion.div>
      </div>
      <div className="pl-kitty-wrap" id="pl-kitty">
        <motion.div ref={scope} className="pl-kitty-body" style={{ originY: 1 }}>
          {calm ? (
            <div className="pl-kitty">{cat}</div>
          ) : (
            <button type="button" className="pl-kitty" onClick={pet}>
              {cat}
            </button>
          )}
          <span id="pl-kitty-mouth" className="pl-kitty-mouth" />
          {k.hat && (
            <motion.div
              className="pl-hat"
              initial={calm ? { opacity: 0 } : { y: -320, rotate: -40 }}
              animate={calm ? { opacity: 1 } : { y: 0, rotate: -12 }}
              transition={calmMotion(calm, { type: "spring", stiffness: 200, damping: 9 })}
            >
              {k.hat}
            </motion.div>
          )}
        </motion.div>
        {overlay?.kind === "tumble" && (
          <div className="pl-tumble" key={overlay.id} aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="pl-tumble-item"
                initial={{ y: -40 - i * 34, x: 0, rotate: 0 }}
                animate={{
                  y: [-40 - i * 34, -40 - i * 34, 230, 195, 230],
                  x: [0, i % 2 ? 6 : -6, (i - 1.5) * 70, (i - 1.5) * 85, (i - 1.5) * 95],
                  rotate: [0, i % 2 ? 8 : -8, (i - 1.5) * 160, (i - 1.5) * 220, (i - 1.5) * 260],
                }}
                transition={{ duration: 1.3, times: [0, 0.3, 0.62, 0.8, 1], ease: "easeIn" }}
              >
                {overlay.item ?? <AppleSvg size={38} />}
              </motion.div>
            ))}
          </div>
        )}
        {overlay && (
          <motion.div
            className="pl-dizzy"
            key={`d${overlay.id}`}
            aria-hidden="true"
            initial={{ opacity: 0, rotate: 0 }}
            animate={{ opacity: [0, 1, 1, 0], rotate: 540 }}
            transition={{ duration: 2.2, delay: overlay.kind === "tumble" ? 0.7 : 0.3 }}
          >
            <span />
            <span />
            <span />
          </motion.div>
        )}
        <div className="pl-hearts" aria-hidden="true">
          {k.hearts.map((h, i) => (
            <motion.span
              key={h}
              initial={{ y: 0, x: 0, opacity: 1, scale: 0.5 }}
              animate={{ y: -220 - (i % 3) * 40, x: (i - 3) * 34, opacity: 0, scale: 1.4 }}
              transition={{ duration: 1.8, ease: "easeOut" }}
            >
              <HeartSvg />
            </motion.span>
          ))}
        </div>
      </div>
    </aside>
  );
}
