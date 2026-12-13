import { MotionConfig } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Cat, CatStill, MOODS, type Mood } from "./cats";
import { t } from "../text";
import { CARD, LINES, MULTI, WHY } from "./content";
import { Frame, Scene } from "./frame";
import { Bubble, SelectableCards, TaskCard } from "./parts";
import { D1Provider, useD1, type CardSize, type Part, type V } from "./state";
import "./d1.css";

// Owner-facing text on this page is English on purpose: it is the session's chrome, not the app.
type Tab = Part | "picture";
const TABS: { id: Tab; label: string }[] = [
  { id: "frame", label: "1 Frame" },
  { id: "kitty", label: "2 KI-tty" },
  { id: "bubble", label: "3 Bubble and card" },
  { id: "cards", label: "4 Cards" },
  { id: "replay", label: "5 Nochmal hören" },
  { id: "picture", label: "One picture" },
];
const VS: V[] = ["A", "B", "C"];

const ABOUT: Record<Part, { decide: string; variants: Record<V, { name: string; line: string }> }> = {
  frame: {
    decide: "Layout of the frame, the DE/TR toggle, the calm switch behind the gear, and the draft badge. Try Tab, the toggle and the gear in each.",
    variants: {
      A: { name: "Top bar", line: "Logo, badge pill and controls in a bar on top; DE|TR pill with a sliding highlight; the gear opens a small popover." },
      B: { name: "Open corners", line: "No bar: a corner ribbon for the badge, round DE and TR buttons and the gear down the right edge; the gear opens a side sheet." },
      C: { name: "Bottom dock", line: "Logo and a sticky-note badge on top, a DE/TR slide switch bottom left and the gear bottom right; the gear opens a small dialog." },
    },
  },
  kitty: {
    decide: "Her choice (ADR-0005): which KI-tty is hers? Each in six moods. Blink, breathing and tail outside calm mode; only fades in calm mode. Click a cat for a hop.",
    variants: {
      A: { name: "Peach", line: "Round peach kitten with a big head, dark shiny eyes and a KI_ collar tag with a blinking cursor (the stand-in, redrawn)." },
      B: { name: "Calico", line: "Slender white cat with orange and grey patches, green almond eyes, a coral neckerchief and an outlined, storybook drawing style." },
      C: { name: "Lavender", line: "Soft lilac cat with huge golden eyes, a cowlick, cheek tufts, a fluffy tail and a little >_ screen on her chest." },
    },
  },
  bubble: {
    decide: "KI-tty's spoken bubble and the separate quiet task card. They must never look like one thing. Press Next line to see the bubble change.",
    variants: {
      A: { name: "Comic and paper", line: "White comic bubble with a dark outline and a tail down to KI-tty; a cream paper card with a teal band and a soft shadow." },
      B: { name: "Soft bubble and index card", line: "Borderless bubble with a soft shadow and a rounded tail; a ruled index card held by a strip of tape." },
      C: { name: "Colour and quiet frame", line: "Bubble in KI-tty's own colour with a corner tail; a plain white card with a thin border and no shadow, replay at its top right." },
    },
  },
  cards: {
    decide: "Size, keyboard focus and the selected state. Tab into a group, arrows move, Space or Enter selects; click works too. Top: several answers; below: one reason.",
    variants: {
      A: { name: "Lift and tick", line: "White cards that lift on hover; selected gets a teal border, a tint and a tick badge; focus is a thick violet ring." },
      B: { name: "Box tiles", line: "Cream tiles with a visible box (or dot for one choice) at the left; selected turns mint; focus is a yellow and dark double ring." },
      C: { name: "Push keys", line: "Chunky keys that press down when selected, turn sunny yellow and get a paw print; focus is a dashed dark outline." },
    },
  },
  replay: {
    decide: "The Nochmal hören button on the card and how it looks while playing. Press it again to stop. It never plays by itself.",
    variants: {
      A: { name: "Speaker pill", line: "A pill with a speaker and the words; while playing it turns teal and the sound waves pulse." },
      B: { name: "Round button", line: "A big round speaker button with the words under it; while playing it fills violet and three bars bounce." },
      C: { name: "Read along", line: "A quiet text button; while playing, the sentence being read is marked on the card, like following with a finger." },
    },
  },
};

function readUrl(): Tab {
  const p = new URLSearchParams(window.location.search).get("part");
  return TABS.some((t) => t.id === p) ? (p as Tab) : "frame";
}

export default function D1Page() {
  return (
    <D1Provider>
      <Page />
    </D1Provider>
  );
}

function Page() {
  const { calm } = useD1();
  const [tab, setTabState] = useState<Tab>(readUrl);
  const setTab = (t: Tab) => {
    setTabState(t);
    const u = new URL(window.location.href);
    u.searchParams.set("part", t);
    window.history.replaceState(null, "", u);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    document.body.classList.add("d1-body");
    document.title = "KI-tty D1 design session";
    return () => document.body.classList.remove("d1-body");
  }, []);

  return (
    <MotionConfig reducedMotion={calm ? "always" : "user"}>
      <div className={`d1 ${calm ? "calm" : ""}`}>
        {tab === "picture" ? (
          <OnePicture onBack={() => setTab("frame")} />
        ) : (
          <>
            <OwnerBar tab={tab} setTab={setTab} />
            <main className="d1-main">
              {tab === "frame" && <FrameSection />}
              {tab === "kitty" && <KittySection />}
              {tab === "bubble" && <BubbleSection />}
              {tab === "cards" && <CardsSection />}
              {tab === "replay" && <ReplaySection />}
            </main>
          </>
        )}
      </div>
    </MotionConfig>
  );
}

function OwnerBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const { lang, setLang, calm, setCalm, systemReduced } = useD1();
  return (
    <header className="ob">
      <div className="ob-title">KI-tty <b>D1</b> design session</div>
      <nav className="ob-tabs" aria-label="Parts">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? "on" : ""} aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>
      <div className="ob-right">
        <div className="ob-seg" role="group" aria-label="Language">
          {(["de", "tr"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} className={lang === l ? "on" : ""} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
          ))}
        </div>
        <button type="button" role="switch" aria-checked={calm} className={`ob-calm ${calm ? "on" : ""}`} onClick={() => setCalm(!calm)}
          title={systemReduced ? "The system asks for reduced motion" : undefined}>
          Calm mode: {calm ? "on" : "off"}
        </button>
      </div>
    </header>
  );
}

/* ---------- Section scaffold: side by side, or one variant large ---------- */
function Section({ part, render, tools, scaled = false }: {
  part: Part;
  render: (v: V, large: boolean) => ReactNode;
  tools?: ReactNode;
  scaled?: boolean;
}) {
  const { picks, pick } = useD1();
  const [view, setView] = useState<"all" | V>("all");
  const about = ABOUT[part];
  const shown = view === "all" ? VS : [view];
  return (
    <section className="sec">
      <div className="sec-head">
        <p className="sec-decide">{about.decide}</p>
        <div className="sec-tools">
          {tools}
          <div className="ob-seg" role="group" aria-label="View">
            <button type="button" aria-pressed={view === "all"} className={view === "all" ? "on" : ""} onClick={() => setView("all")}>Side by side</button>
            {VS.map((v) => (
              <button key={v} type="button" aria-pressed={view === v} className={view === v ? "on" : ""} onClick={() => setView(v)}>{v} large</button>
            ))}
          </div>
        </div>
      </div>
      <div className={`variants ${view === "all" ? "all" : "one"} ${scaled ? "scaled-row" : ""}`}>
        {shown.map((v) => (
          <article key={v} className={`variant ${picks[part] === v ? "picked" : ""}`}>
            <header className="v-head">
              <span className="v-letter">{v}</span>
              <div className="v-text">
                <h2>{about.variants[v].name}</h2>
                <p>{about.variants[v].line}</p>
              </div>
              <button type="button" className="v-pick" aria-pressed={picks[part] === v} onClick={() => pick(part, v)}>
                {picks[part] === v ? "In one picture" : "Use in one picture"}
              </button>
            </header>
            <div className="v-body">{render(v, view !== "all")}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

// Draws a full 1280 x 800 screen and scales it down to the width it is given.
function Scaled({ children, large }: { children: ReactNode; large: boolean }) {
  const W = 1280, H = 800;
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.3);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const byW = el.clientWidth / W;
      const byH = large ? (window.innerHeight - 230) / H : byW;
      setS(Math.max(0.2, Math.min(byW, byH)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [large]);
  return (
    <div ref={ref} className="scaled">
      <div className="scaled-box" style={{ width: W * s, height: H * s }}>
        <div className="scaled-in" style={{ width: W, height: H, transform: `scale(${s})` }}>{children}</div>
      </div>
    </div>
  );
}

function NextLine() {
  const { lineIdx, nextLine } = useD1();
  return (
    <button type="button" className="ob-btn" onClick={nextLine}>
      Next line ({LINES[lineIdx].mood}) &#9654;
    </button>
  );
}

function FrameSection() {
  const { picks } = useD1();
  return (
    <Section part="frame" scaled tools={<NextLine />} render={(v, large) => (
      <Scaled large={large}>
        <Frame v={v}><Scene picks={{ ...picks, frame: v }} /></Frame>
      </Scaled>
    )} />
  );
}

function KittySection() {
  const { calm } = useD1();
  const [mood, setMood] = useState<Mood>("curious");
  const tools = (
    <div className="ob-seg moods" role="group" aria-label="Mood">
      {MOODS.map((m) => (
        <button key={m} type="button" aria-pressed={mood === m} className={mood === m ? "on" : ""} onClick={() => setMood(m)}>{m}</button>
      ))}
    </div>
  );
  return (
    <Section part="kitty" tools={tools} render={(v, large) => (
      <div className={`kitty-show ${large ? "large" : ""}`}>
        <div className="kitty-stage">
          <Cat id={v} mood={mood} calm={calm} follow className="big-cat" />
        </div>
        <div className="mood-strip">
          {MOODS.map((m) => (
            <button key={m} type="button" className={`mood-cell ${m === mood ? "on" : ""}`} onClick={() => setMood(m)} aria-label={m}>
              <CatStill id={v} mood={m} calm={calm} />
              <span>{m}</span>
            </button>
          ))}
        </div>
      </div>
    )} />
  );
}

function BubbleSection() {
  const { picks, lang, calm, lineIdx, nextLine } = useD1();
  const line = LINES[lineIdx];
  return (
    <Section part="bubble" tools={<NextLine />} render={(v, large) => (
      <div className={`bub-show ${large ? "large" : ""} scene-bub-${v}`}>
        <div className="bub-kitty">
          <Bubble v={v} text={line.text[lang]} lang={lang} cat={picks.kitty} calm={calm} />
          <Cat id={picks.kitty} mood={line.mood} calm={calm} onClick={nextLine} className="mid-cat" />
        </div>
        <TaskCard v={v} replay={picks.replay} text={CARD[lang]} lang={lang} calm={calm} />
      </div>
    )} />
  );
}

function CardsSection() {
  const { picks, setSize, lang, calm } = useD1();
  const sizes: CardSize[] = [56, 72, 96];
  const tools = (
    <div className="ob-seg" role="group" aria-label="Card size">
      {sizes.map((s) => (
        <button key={s} type="button" aria-pressed={picks.size === s} className={picks.size === s ? "on" : ""} onClick={() => setSize(s)}>{s} px</button>
      ))}
    </div>
  );
  return <Section part="cards" tools={tools} render={(v) => <CardsDemo v={v} size={picks.size} lang={lang} calm={calm} />} />;
}

function CardsDemo({ v, size, lang, calm }: { v: V; size: number; lang: "de" | "tr"; calm: boolean }) {
  const [multi, setMulti] = useState<number[]>([]);
  const [why, setWhy] = useState<number[]>([]);
  return (
    <div className="cards-demo">
      <SelectableCards v={v} size={size} multi options={MULTI} value={multi} onChange={setMulti} label={CARD[lang].split(":")[0]} lang={lang} calm={calm} />
      <SelectableCards v={v} size={size} multi={false} options={WHY.map((w) => w[lang])} value={why} onChange={setWhy} label={t.whyPrompt[lang]} lang={lang} calm={calm} wide />
    </div>
  );
}

function ReplaySection() {
  const { picks, lang, calm } = useD1();
  return (
    <Section part="replay" render={(v, large) => (
      <div className={`rp-show ${large ? "large" : ""}`}>
        <TaskCard v={picks.bubble} replay={v} text={CARD[lang]} lang={lang} calm={calm} />
      </div>
    )} />
  );
}

/* ---------- One picture: the chosen variant of each part on one real screen ---------- */
function OnePicture({ onBack }: { onBack: () => void }) {
  const { picks, pick, nextLine, lineIdx } = useD1();
  const [open, setOpen] = useState(false);
  const parts: { id: Part; label: string }[] = [
    { id: "frame", label: "Frame" },
    { id: "kitty", label: "KI-tty" },
    { id: "bubble", label: "Bubble and card" },
    { id: "cards", label: "Cards" },
    { id: "replay", label: "Nochmal hören" },
  ];
  return (
    <div className="picture">
      <Frame v={picks.frame}><Scene picks={picks} follow /></Frame>
      <aside className={`dock ${open ? "open" : ""}`} aria-label="Design switches">
        <button type="button" className="dock-handle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Hide" : "Design"}
        </button>
        {open && (
          <div className="dock-body">
            {parts.map((p) => (
              <div key={p.id} className="dock-row">
                <span>{p.label}</span>
                <div className="ob-seg" role="group" aria-label={p.label}>
                  {VS.map((v) => (
                    <button key={v} type="button" aria-pressed={picks[p.id] === v} className={picks[p.id] === v ? "on" : ""} onClick={() => pick(p.id, v)}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button type="button" className="ob-btn" onClick={nextLine}>Next line ({LINES[lineIdx].mood}) &#9654;</button>
            <button type="button" className="ob-btn ghost" onClick={onBack}>Back to the parts</button>
          </div>
        )}
      </aside>
    </div>
  );
}
