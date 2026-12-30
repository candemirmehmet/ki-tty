// The screen around every story, in the look of src/ui/Shell.tsx (frame.css): logo, home button, the
// DE|TR pill and the settings gear (calm mode, sound). KI-tty sits on the left, the story on the right.
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { APP_NAME } from "../../app-info.ts";
import { CalmModeProvider, FADE, shellTransition, useCalmMode } from "../../ui/calm.tsx";
import { HTML_LANG } from "../../ui/lang.ts";
import { LanguageProvider, useLanguage } from "../../ui/language.tsx";
import "../../ui/frame.css";
import "./play.css";
import { HouseIcon, SpeakerIcon } from "./art.tsx";
import { GuideLayer } from "./guide.tsx";
import { TurnBadge } from "./turn.tsx";
import { KittyPanel,KittyProvider, useSoundSwitch } from "./kitty.tsx";
import { sfx } from "./sound.ts";
import { onVoiceGap, voiceGapped } from "./speech.ts";
import { StartGate } from "./start.tsx";
import { StepNav } from "./steps.tsx";
import { KIT } from "./text.ts";
import type { Lang } from "./types.ts";
import { MOTION_VARS } from "./motion.ts";

export function PlayProviders({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <CalmModeProvider>
        <KittyProvider>{children}</KittyProvider>
      </CalmModeProvider>
    </LanguageProvider>
  );
}

export function Stage({ onHome, children }: { onHome?: () => void; children: ReactNode }) {
  const { lang } = useLanguage();
  const { calm } = useCalmMode();
  // Only a line she really did not hear shows the note; a missing voice no line needed stays quiet.
  const missing = useSyncExternalStore(onVoiceGap, () => voiceGapped(lang));
  return (
    <div lang={HTML_LANG[lang]} className="frame pl-frame" data-calm={calm} style={MOTION_VARS}>
      <header className="frame-bar">
        <h1 className="frame-logo">
          {APP_NAME}
          <span className="frame-logo-cursor" aria-hidden="true" />
        </h1>
        {onHome && (
          <button type="button" className="pl-home" onClick={onHome}>
            <HouseIcon /> <span>{KIT.home[lang]}</span>
          </button>
        )}
        {onHome && <StepNav />}
        {missing && <p className="pl-voice-note">{KIT.voiceMissing[lang]}</p>}
        <div className="frame-controls">
          <LangPill />
          <PlaySettings />
        </div>
      </header>
      <main className="frame-main pl-main">
        <KittyPanel />
        <section className="pl-story">{children}</section>
      </main>
      <GuideLayer calm={calm} />
      <TurnBadge lang={lang} calm={calm} />
      <StartGate />
    </div>
  );
}

const LANGS: readonly Lang[] = ["de", "tr"];
const NAMES: Readonly<Record<Lang, string>> = { de: "Deutsch", tr: "Türkçe" };

function LangPill() {
  const { lang, setLang } = useLanguage();
  const { calm } = useCalmMode();
  const group = useId();
  return (
    <LayoutGroup id={group}>
      <div className="lang-pill">
        {LANGS.map((code) => {
          const chosen = code === lang;
          return (
            <button key={code} type="button" aria-pressed={chosen} lang={HTML_LANG[code]} aria-label={NAMES[code]} onClick={() => {
                if (chosen) return;
                sfx.tap();
                setLang(code);
              }}
            >
              {calm ? (
                <motion.span className="lang-pill-highlight" initial={false} animate={{ opacity: chosen ? 1 : 0 }} transition={FADE} />
              ) : (
                chosen && <motion.span layoutId="pl-lang" className="lang-pill-highlight" transition={{ type: "spring", stiffness: 420, damping: 30 }} />
              )}
              <span className="lang-pill-code" aria-hidden="true">
                {code.toUpperCase()}
              </span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

function PlaySettings() {
  const { lang } = useLanguage();
  const { calm, system, setCalm } = useCalmMode();
  const { soundOn, setSoundOn } = useSoundSwitch();
  const [open, setOpen] = useState(false);
  const panel = useId();
  const box = useRef<HTMLDivElement>(null);
  const gear = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      gear.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    // pointerdown, not mousedown: a touch tablet may send no mouse events for a tap outside.
    const onDown = (e: PointerEvent) => {
      if (e.target instanceof Node && box.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={box} className="settings">
      <button ref={gear} type="button" className="gear" aria-expanded={open} aria-controls={open ? panel : undefined} aria-label={KIT.settings[lang]} onClick={() => {
          sfx.tap();
          setOpen(!open);
        }}
      >
        <motion.span className="gear-picture" initial={false} animate={{ rotate: open && !calm ? 60 : 0 }} transition={calm ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 30 }}>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Zm9 4.9v-3l-2.4-.5a7 7 0 0 0-.7-1.7l1.4-2-2.1-2.1-2 1.4a7 7 0 0 0-1.7-.7L13 2.5h-3l-.5 2.4a7 7 0 0 0-1.7.7l-2-1.4-2.1 2.1 1.4 2a7 7 0 0 0-.7 1.7L2 10.5v3l2.4.5c.2.6.4 1.2.7 1.7l-1.4 2 2.1 2.1 2-1.4c.5.3 1.1.5 1.7.7l.5 2.4h3l.5-2.4c.6-.2 1.2-.4 1.7-.7l2 1.4 2.1-2.1-1.4-2c.3-.5.5-1.1.7-1.7l2.4-.5Z"
            />
          </svg>
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div id={panel} className="settings-popover" {...shellTransition(calm)}>
            <Switch on={calm} locked={system} onToggle={() => setCalm(!calm)} icon={<Turtle />} label={KIT.calm[lang]} />
            {system && <p className="calm-locked">{KIT.calmLocked[lang]}</p>}
            <div className="pl-gap" />
            <Switch on={soundOn} locked={false} onToggle={() => setSoundOn(!soundOn)} icon={<SpeakerIcon size={28} />} label={KIT.sound[lang]} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Switch({ on, locked, onToggle, icon, label }: { on: boolean; locked: boolean; onToggle: () => void; icon: ReactNode; label: string }) {
  const { calm } = useCalmMode();
  return (
    <button type="button" role="switch" className="calm-switch" aria-checked={on} aria-disabled={locked || undefined} onClick={() => {
        if (locked) return;
        sfx.tap();
        onToggle();
      }}
    >
      {icon}
      <span className="calm-switch-label">{label}</span>
      <span className="calm-switch-track" aria-hidden="true">
        <motion.span className="calm-switch-knob" initial={false} animate={{ x: on ? 30 : 0 }} transition={calm ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 30 }} />
      </span>
    </button>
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
      <ellipse cx="11" cy="25" rx="3" ry="2" fill="#8FD19E" />
      <ellipse cx="27" cy="25" rx="3" ry="2" fill="#8FD19E" />
    </svg>
  );
}
