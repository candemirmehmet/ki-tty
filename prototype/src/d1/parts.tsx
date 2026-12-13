import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import type { Lang } from "../text";
import { speakTracked, stopSpeech } from "../speech";
import { ACCENT, type CatId } from "./cats";
import { ui } from "./content";
import { langAttr, type V } from "./state";

/* ---------- Spoken bubble ---------- */
export function Bubble({ v, text, lang, cat, calm }: { v: V; text: string; lang: Lang; cat: CatId; calm: boolean }) {
  const style = v === "C" ? ({ "--tint": ACCENT[cat].tint, "--strong": ACCENT[cat].strong } as CSSProperties) : undefined;
  return (
    <div className="bubble-slot" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={text}
          className={`bub bub-${v}`}
          style={style}
          lang={langAttr(lang)}
          initial={calm ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
          transition={calm ? { duration: 0.3 } : { type: "spring", stiffness: 380, damping: 20 }}
        >
          {text}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- Replay: speech with the Mac's local voice, or a silent playing state ---------- */
let stopActive: (() => void) | null = null;

function splitSentences(text: string) {
  return text.split(/(?<=[.?!:])\s+/);
}

export function useReplay(text: string, lang: Lang) {
  const [playing, setPlaying] = useState(false);
  const [sentence, setSentence] = useState(-1);
  const stopRef = useRef<() => void>(() => {});
  const sentences = useMemo(() => splitSentences(text), [text]);
  const starts = useMemo(() => {
    let at = 0;
    return sentences.map((s) => {
      const here = at;
      at += s.length + 1;
      return here;
    });
  }, [sentences]);
  const at = (ci: number) => {
    let i = 0;
    while (i + 1 < starts.length && starts[i + 1] <= ci) i++;
    return i;
  };

  useEffect(() => () => stopRef.current(), []);
  useEffect(() => stopRef.current(), [text, lang]);

  const start = () => {
    stopActive?.();
    // Rough speaking time; used only for the read-along mark when the voice gives no word events,
    // and for the silent playing state when there is no local voice.
    const est = Math.max(2500, text.length * 68);
    const t0 = performance.now();
    let fromVoice = false;
    let done = false;
    let spoke = false;
    let tick = 0;
    let safety = 0;
    // The voice may report an error synchronously, so everything finish touches exists first.
    const finish = () => {
      if (done) return;
      done = true;
      window.clearInterval(tick);
      window.clearTimeout(safety);
      setPlaying(false);
      setSentence(-1);
      if (stopActive === stop) stopActive = null;
    };
    const stop = () => {
      if (spoke && !done) stopSpeech();
      finish();
    };
    stopRef.current = stop;
    stopActive = stop;
    setPlaying(true);
    setSentence(0);
    tick = window.setInterval(() => {
      if (!fromVoice) setSentence(at(((performance.now() - t0) / est) * text.length));
    }, 150);
    spoke = speakTracked(text, lang, {
      boundary: (ci) => {
        fromVoice = true;
        setSentence(at(ci));
      },
      end: () => {
        // A voice that fails at once (no audio device) falls back to the silent playing state.
        if (performance.now() - t0 < 300) spoke = false;
        else finish();
      },
    });
    if (!done) safety = window.setTimeout(finish, spoke ? est * 2.5 + 4000 : est);
  };

  return { playing, sentence, sentences, toggle: () => (playing ? stopRef.current() : start()) };
}

function SpeakerIcon({ playing, calm, size = 26 }: { playing: boolean; calm: boolean; size?: number }) {
  const wave = (i: number) =>
    playing && !calm
      ? { animate: { opacity: [0.25, 1, 0.25] }, transition: { repeat: Infinity, duration: 0.9, delay: i * 0.18 } }
      : { animate: { opacity: 1 }, transition: { duration: 0.2 } };
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true" className="spk">
      <path d="M3 9.5 H8 L14 4.5 V21.5 L8 16.5 H3 Z" fill="currentColor" strokeLinejoin="round" stroke="currentColor" strokeWidth="1.5" />
      <motion.path d="M17.5 9.5 Q20 13 17.5 16.5" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" initial={playing && !calm ? undefined : false} {...wave(0)} />
      <motion.path d="M20.5 6.5 Q25 13 20.5 19.5" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" initial={playing && !calm ? undefined : false} {...wave(1)} />
    </svg>
  );
}

function Bars({ calm }: { calm: boolean }) {
  const still = [0.55, 1, 0.7];
  return (
    <span className="bars" aria-hidden="true">
      {still.map((h, i) => (
        <motion.span key={i} initial={!calm ? undefined : false}
          animate={{ scaleY: calm ? h : [0.35, 1, 0.5, 0.9, 0.35] }}
          transition={calm ? { duration: 0 } : { repeat: Infinity, duration: 0.8 + i * 0.12, ease: "easeInOut" }} />
      ))}
    </span>
  );
}

export function ReplayButton({ v, playing, onClick, lang, calm }: { v: V; playing: boolean; onClick: () => void; lang: Lang; calm: boolean }) {
  const label = ui.replay[lang];
  const common = { type: "button" as const, onClick, "aria-pressed": playing, lang: langAttr(lang) };
  if (v === "A")
    return (
      <button {...common} className={`rp rp-A ${playing ? "on" : ""}`}>
        <SpeakerIcon playing={playing} calm={calm} />
        <span>{label}</span>
      </button>
    );
  if (v === "B")
    return (
      <button {...common} className={`rp rp-B ${playing ? "on" : ""}`}>
        <span className="rp-disc">{playing ? <Bars calm={calm} /> : <SpeakerIcon playing={false} calm={calm} size={30} />}</span>
        <span className="rp-cap">{label}</span>
      </button>
    );
  return (
    <button {...common} className={`rp rp-C ${playing ? "on" : ""}`}>
      <SpeakerIcon playing={playing} calm={calm} size={24} />
      <span>{label}</span>
    </button>
  );
}

/* ---------- Quiet task card, with the replay in its slot ---------- */
export function TaskCard({
  v, replay, text, lang, calm, children,
}: {
  v: V;
  replay: V;
  text: string;
  lang: Lang;
  calm: boolean;
  children?: ReactNode;
}) {
  const rp = useReplay(text, lang);
  const readAlong = replay === "C";
  const button = <ReplayButton v={replay} playing={rp.playing} onClick={rp.toggle} lang={lang} calm={calm} />;
  return (
    <div className={`card card-${v} ${rp.playing ? "playing" : ""} ${readAlong ? "read-along" : ""}`}>
      {v === "B" && <span className="tape" aria-hidden="true" />}
      {v === "C" && <div className="card-top">{button}</div>}
      <p className="card-text" lang={langAttr(lang)}>
        {rp.sentences.map((s, i) => (
          <span key={i} className={readAlong && rp.sentence === i ? "reading" : undefined}>
            {s}{i < rp.sentences.length - 1 ? " " : ""}
          </span>
        ))}
      </p>
      {children}
      {v !== "C" && <div className={`card-foot foot-${v}`}>{button}</div>}
    </div>
  );
}

/* ---------- Selectable cards: Tab into the group, arrows move, Space or Enter toggles ---------- */
function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <path d="M5 12.5 L10 17.5 L19 7" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function Paw() {
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="16" cy="21" rx="7.5" ry="6.5" fill="currentColor" />
      <ellipse cx="7" cy="13" rx="3" ry="3.8" fill="currentColor" />
      <ellipse cx="12.5" cy="8" rx="3" ry="3.8" fill="currentColor" />
      <ellipse cx="19.5" cy="8" rx="3" ry="3.8" fill="currentColor" />
      <ellipse cx="25" cy="13" rx="3" ry="3.8" fill="currentColor" />
    </svg>
  );
}

function Mark({ v, on, multi, calm }: { v: V; on: boolean; multi: boolean; calm: boolean }) {
  const pop = calm
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 } }
    : { initial: { scale: 0 }, animate: { scale: 1 }, exit: { scale: 0 }, transition: { type: "spring" as const, stiffness: 500, damping: 18 } };
  if (v === "B")
    return (
      <span className={`box ${multi ? "sq" : "round"}`} aria-hidden="true">
        <AnimatePresence initial={false}>
          {on && <motion.span key="m" className="box-in" {...pop}>{multi ? <Tick /> : null}</motion.span>}
        </AnimatePresence>
      </span>
    );
  return (
    <AnimatePresence initial={false}>
      {on && (
        <motion.span key="m" className={v === "A" ? "tick" : "paw"} aria-hidden="true" {...pop}>
          {v === "A" ? <Tick /> : <Paw />}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export function SelectableCards({
  v, size, multi, options, value, onChange, label, lang, calm, wide = false,
}: {
  v: V;
  size: number;
  multi: boolean;
  options: string[];
  value: number[];
  onChange: (next: number[]) => void;
  label: string;
  lang?: Lang;
  calm: boolean;
  wide?: boolean;
}) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [focus, setFocus] = useState(0);
  const toggle = (i: number) =>
    onChange(multi ? (value.includes(i) ? value.filter((x) => x !== i) : [...value, i].sort()) : [i]);
  const move = (i: number) => {
    setFocus(i);
    refs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = options.length;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") move((i + 1) % n);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") move((i - 1 + n) % n);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(n - 1);
    else if (e.key === " " || e.key === "Enter") toggle(i);
    else return;
    e.preventDefault();
  };
  return (
    <div
      role={multi ? "group" : "radiogroup"}
      aria-label={label}
      className={`sc sc-${v} ${wide ? "wide" : ""}`}
      style={{ "--min": `${size}px` } as CSSProperties}
    >
      {options.map((o, i) => {
        const on = value.includes(i);
        return (
          <div
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role={multi ? "checkbox" : "radio"}
            aria-checked={on}
            tabIndex={i === focus ? 0 : -1}
            className={`sc-card ${on ? "on" : ""}`}
            onClick={() => {
              setFocus(i);
              toggle(i);
            }}
            onKeyDown={(e) => onKey(e, i)}
            onFocus={() => setFocus(i)}
            lang={lang ? langAttr(lang) : undefined}
          >
            <Mark v={v} on={on} multi={multi} calm={calm} />
            <span className="sc-label">{o}</span>
          </div>
        );
      })}
    </div>
  );
}
