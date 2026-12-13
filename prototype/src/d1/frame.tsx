import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Lang } from "../text";
import { Cat } from "./cats";
import { CARD, LINES, MULTI, ui } from "./content";
import { Bubble, SelectableCards, TaskCard } from "./parts";
import { langAttr, useD1, type Picks, type V } from "./state";

function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`logo-d1 ${className}`} aria-hidden="true">
      KI-tty<span className="cursor">_</span>
    </div>
  );
}

function DraftBadge({ v }: { v: V }) {
  return (
    <div className={`draft draft-${v}`}>
      <span lang="de-CH">{ui.draft.de}</span>
      <span className="slash"> / </span>
      <span lang="tr">{ui.draft.tr}</span>
    </div>
  );
}

function LangToggle({ v }: { v: V }) {
  const { lang, setLang, calm } = useD1();
  const langs: Lang[] = ["de", "tr"];
  if (v === "C")
    return (
      <button type="button" className="lt-C" aria-label={`${ui.langGroup}: ${lang.toUpperCase()}`}
        onClick={() => setLang(lang === "de" ? "tr" : "de")}>
        <motion.span className="lt-knob" initial={false} animate={{ x: lang === "de" ? 0 : 62 }}
          transition={calm ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 28 }} />
        {langs.map((l) => (
          <span key={l} className={`lt-opt ${lang === l ? "on" : ""}`} lang={langAttr(l)}>{l.toUpperCase()}</span>
        ))}
      </button>
    );
  return (
    <div role="group" aria-label={ui.langGroup} className={`lt-${v}`}>
      {langs.map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} className={lang === l ? "on" : ""} lang={langAttr(l)} onClick={() => setLang(l)}>
          {v === "A" && lang === l && (
            <motion.span className="lt-pill" layout={!calm} transition={{ type: "spring", stiffness: 420, damping: 30 }} />
          )}
          <span className="lt-txt">{l.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

function Gear() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <path fill="currentColor" d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Zm9 4.9v-3l-2.4-.5a7 7 0 0 0-.7-1.7l1.4-2-2.1-2.1-2 1.4a7 7 0 0 0-1.7-.7L13 2.5h-3l-.5 2.4a7 7 0 0 0-1.7.7l-2-1.4-2.1 2.1 1.4 2a7 7 0 0 0-.7 1.7L2 10.5v3l2.4.5c.2.6.4 1.2.7 1.7l-1.4 2 2.1 2.1 2-1.4c.5.3 1.1.5 1.7.7l.5 2.4h3l.5-2.4c.6-.2 1.2-.4 1.7-.7l2 1.4 2.1-2.1-1.4-2c.3-.5.5-1.1.7-1.7l2.4-.5Z" />
    </svg>
  );
}

function Turtle() {
  return (
    <svg viewBox="0 0 40 28" width="40" height="28" aria-hidden="true">
      <ellipse cx="19" cy="17" rx="12" ry="8.5" fill="#5FB878" />
      <path d="M11 15 Q19 7 27 15" stroke="#3E8E57" strokeWidth="2" fill="none" />
      <path d="M15 21 L17 13 M23 21 L21 13" stroke="#3E8E57" strokeWidth="2" />
      <circle cx="34" cy="16" r="4.5" fill="#8FD19E" />
      <circle cx="35.5" cy="15" r="1" fill="#2B1D12" />
      <ellipse cx="11" cy="25" rx="3" ry="2" fill="#8FD19E" /><ellipse cx="27" cy="25" rx="3" ry="2" fill="#8FD19E" />
    </svg>
  );
}

function CalmSwitch() {
  const { calm, setCalm, lang } = useD1();
  return (
    <button type="button" role="switch" aria-checked={calm} className={`calm-sw ${calm ? "on" : ""}`} onClick={() => setCalm(!calm)} data-autofocus>
      <Turtle />
      <span className="calm-label" lang={langAttr(lang)}>{ui.calm[lang]}</span>
      <span className="track" aria-hidden="true">
        <motion.span className="knob" initial={false} animate={{ x: calm ? 30 : 0 }}
          transition={calm ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 30 }} />
      </span>
    </button>
  );
}

// The settings panel: a popover (A), a side sheet (B) or a small dialog (C). Esc or a click outside
// closes it and gives focus back to the gear.
function Settings({ v }: { v: V }) {
  const { lang, calm } = useD1();
  const [open, setOpen] = useState(false);
  const gear = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => {
    setOpen(false);
    gear.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const enter = calm
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : v === "A"
      ? { initial: { opacity: 0, scale: 0.85, y: -8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.9, y: -6 } }
      : v === "B"
        ? { initial: { x: "105%" }, animate: { x: 0 }, exit: { x: "105%" } }
        : { initial: { opacity: 0, scale: 0.8 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.9 } };
  const tr = calm ? { duration: 0.25 } : { type: "spring" as const, stiffness: 380, damping: 30 };

  return (
    <>
      <button ref={gear} type="button" className={`gear gear-${v} ${open ? "on" : ""}`} aria-label={ui.settings[lang]}
        aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>
        <motion.span initial={false} animate={{ rotate: open && !calm ? 60 : 0 }} style={{ display: "grid" }}><Gear /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div key="backdrop" className={`set-back set-back-${v}`} onClick={close}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
        )}
        {open && (
          <motion.div key="panel" ref={panel} className={`set set-${v}`} role="dialog" aria-label={ui.settings[lang]} {...enter} transition={tr}>
            <CalmSwitch />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Frame({ v, children }: { v: V; children: ReactNode }) {
  if (v === "A")
    return (
      <div className="frame frame-A">
        <header className="fa-bar">
          <Logo />
          <DraftBadge v="A" />
          <div className="fa-controls">
            <LangToggle v="A" />
            <div className="set-anchor"><Settings v="A" /></div>
          </div>
        </header>
        <div className="frame-main">{children}</div>
      </div>
    );
  if (v === "B")
    return (
      <div className="frame frame-B">
        <DraftBadge v="B" />
        <div className="fb-controls">
          <LangToggle v="B" />
          <Settings v="B" />
        </div>
        <div className="frame-main">{children}</div>
        <Logo className="fb-logo" />
      </div>
    );
  return (
    <div className="frame frame-C">
      <header className="fc-top">
        <Logo />
        <DraftBadge v="C" />
      </header>
      <div className="frame-main">{children}</div>
      <footer className="fc-dock">
        <LangToggle v="C" />
        <Settings v="C" />
      </footer>
    </div>
  );
}

// KI-tty, her bubble and the task card with the selectable cards, built from one pick per part.
export function Scene({ picks, follow = false }: { picks: Picks; follow?: boolean }) {
  const { lang, calm, lineIdx, nextLine } = useD1();
  const [sel, setSel] = useState<number[]>([]);
  const line = LINES[lineIdx];
  return (
    <div className={`scene scene-bub-${picks.bubble}`}>
      <div className="scene-kitty">
        <Bubble v={picks.bubble} text={line.text[lang]} lang={lang} cat={picks.kitty} calm={calm} />
        <Cat id={picks.kitty} mood={line.mood} calm={calm} follow={follow} onClick={nextLine} className="scene-cat" />
      </div>
      <div className="scene-task">
        <TaskCard v={picks.bubble} replay={picks.replay} text={CARD[lang]} lang={lang} calm={calm}>
          <SelectableCards v={picks.cards} size={picks.size} multi options={MULTI} value={sel} onChange={setSel}
            label={CARD[lang].split(":")[0]} lang={lang} calm={calm} />
        </TaskCard>
      </div>
    </div>
  );
}
