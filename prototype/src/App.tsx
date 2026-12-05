import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { KiTty, type Effect, type EffectName, type Mood } from "./KiTty";
import { AppleSvg, BasketSvg, FishSvg, PlateSvg } from "./art";
import { t, type Key, type Lang } from "./text";
import { hasVoice, onVoicesChanged, setSpeechEnabled, speak, voicesLoaded } from "./speech";
import { setSoundEnabled, sfx } from "./sound";

type Step =
  | "intro" | "s1a" | "s1b" | "s1decide" | "s1why" | "s1done"
  | "s7intro" | "s7a" | "s7b" | "s7decide" | "s7why" | "s7done" | "end";
type Giver = "papa" | "mama";
type PanelId = "left" | "right";

const SEQ: Record<PanelId, Giver[]> = {
  left: ["papa", "papa", "mama", "mama", "mama"],
  right: ["mama", "mama", "mama", "papa", "papa"],
};
const APPLES: { id: string; giver: Giver }[] = [
  { id: "p0", giver: "papa" }, { id: "p1", giver: "papa" },
  { id: "m0", giver: "mama" }, { id: "m1", giver: "mama" }, { id: "m2", giver: "mama" },
];
const ALL_IDS = ["p0", "p1", "m0", "m1", "m2"];
const springy = { type: "spring" as const, stiffness: 320, damping: 13 };

function shuffle<T>(a: T[]): T[] {
  return [...a].sort(() => Math.random() - 0.5);
}

export default function App() {
  const [lang, setLang] = useState<Lang>("de");
  const [soundOn, setSoundOn] = useState(true);
  const [calm, setCalm] = useState(false);
  const [step, setStep] = useState<Step>("intro");
  const [line, setLine] = useState<Key>("greeting");
  const [override, setOverride] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("curious");
  const [effect, setEffect] = useState<Effect>({ name: "none", id: 0 });
  const [hearts, setHearts] = useState<number[]>([]);
  const [placed, setPlaced] = useState<Record<PanelId, string[]>>({ left: [], right: [] });
  const [counting, setCounting] = useState<{ panel: PanelId; n: number } | null>(null);
  const [fishTotal, setFishTotal] = useState(7);
  const [fishEaten, setFishEaten] = useState<number[]>([]);
  const [fishFlying, setFishFlying] = useState<number | null>(null);
  const [plateEmpty, setPlateEmpty] = useState(false);
  const [plateOnHead, setPlateOnHead] = useState(false);
  const [voiceMissing, setVoiceMissing] = useState<Lang | null>(null);

  const langRef = useRef(lang);
  langRef.current = lang;
  const lineRef = useRef(line);
  lineRef.current = line;
  const stepRef = useRef(step);
  stepRef.current = step;
  const timers = useRef<number[]>([]);
  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const say = (key: Key, opts: { queue?: boolean } = {}) => {
    setOverride(null);
    setLine(key);
    speak(t[key][langRef.current], langRef.current, opts);
  };
  const fx = (name: EffectName) => setEffect((e) => ({ name, id: e.id + 1 }));
  const burstHearts = () => {
    const base = Date.now();
    const ids = Array.from({ length: 7 }, (_, i) => base + i);
    setHearts((h) => [...h, ...ids]);
    later(1900, () => setHearts((h) => h.filter((x) => !ids.includes(x))));
  };

  // Sound and narration switches.
  useEffect(() => {
    setSoundEnabled(soundOn);
    setSpeechEnabled(soundOn);
  }, [soundOn]);

  // Switching language re-reads the current line in the new voice.
  const firstLang = useRef(true);
  useEffect(() => {
    document.documentElement.lang = lang;
    const check = () => setVoiceMissing(voicesLoaded() && !hasVoice(lang) ? lang : null);
    check();
    onVoicesChanged(check);
    if (firstLang.current) {
      firstLang.current = false;
      return;
    }
    speak(t[lineRef.current][lang], lang);
  }, [lang]);

  // KI-tty falls asleep when left alone, and wakes up on any click or key.
  const lastAct = useRef(Date.now());
  const sleeping = useRef(false);
  const moodBeforeSleep = useRef<Mood>("curious");
  useEffect(() => {
    const act = () => {
      lastAct.current = Date.now();
      if (sleeping.current) {
        sleeping.current = false;
        setMood(moodBeforeSleep.current);
        sfx.meow();
        setOverride(t.wake[langRef.current]);
        speak(t.wake[langRef.current], langRef.current);
      }
    };
    window.addEventListener("pointerdown", act);
    window.addEventListener("keydown", act);
    const iv = window.setInterval(() => {
      if (!sleeping.current && stepRef.current !== "end" && Date.now() - lastAct.current > 30000) {
        sleeping.current = true;
        setMood((m) => {
          moodBeforeSleep.current = m;
          return "sleepy";
        });
        setOverride("Zzz...");
      }
    }, 2000);
    return () => {
      window.removeEventListener("pointerdown", act);
      window.removeEventListener("keydown", act);
      window.clearInterval(iv);
    };
  }, []);

  // Developer shortcut: ?step=s1decide etc. jumps to a step (for screenshots and testing).
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("step") as Step | null;
    if (!s) return;
    if (["s1decide", "s1why", "s1done", "s7intro", "s7a", "s7b", "s7decide", "end"].includes(s)) {
      setPlaced({ left: ALL_IDS, right: SEQ.right.map((g, i) => (g === "mama" ? `m${i}` : `p${i - 3}`)) });
    }
    if (s === "s1b") setPlaced({ left: ALL_IDS, right: [] });
    if (s === "s7decide") {
      setFishTotal(3);
      setFishEaten([0, 1, 2]);
      setPlateEmpty(true);
      setPlateOnHead(true);
      setMood("confused");
    }
    if (s === "s7b") setFishTotal(3);
    setStep(s);
    setLine(
      ({ s1a: "s1Scene", s1b: "s1Scene2", s1decide: "s1Question", s1why: "whyPrompt", s1done: "s1Right",
        s7intro: "s7Scene", s7a: "s7Scene1", s7b: "s7Scene2", s7decide: "s7Question", s7why: "whyPrompt",
        s7done: "s7Right", end: "modulePraise", intro: "greeting" } as Record<Step, Key>)[s] ?? "greeting",
    );
    if (s === "s1done" || s === "end") setMood("happy");
    if (s === "s7intro") setMood("proud");
  }, []);

  // Click KI-tty: a purr and a hop. Three quick clicks: she sneezes.
  const clicks = useRef<number[]>([]);
  const petKitty = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((x) => now - x < 1200), now];
    if (clicks.current.length >= 3) {
      clicks.current = [];
      fx("sneeze");
      sfx.sneeze();
      setOverride(t.sneeze[langRef.current]);
      later(1400, () => setOverride(null));
    } else {
      fx("hop");
      sfx.purr();
    }
  };

  // ---------- Story 1 ----------
  const start = () => {
    sfx.meow();
    setStep("s1a");
    say("moduleIntro");
    later(4300, () => {
      setLine("s1Scene");
      speak(t.s1Scene[langRef.current], langRef.current, { queue: true });
    });
  };

  const placeApple = (panel: PanelId, a: { id: string; giver: Giver }) => {
    const activeStep = panel === "left" ? "s1a" : "s1b";
    if (stepRef.current !== activeStep) return;
    const list = placed[panel];
    if (list.includes(a.id)) return;
    const expected = SEQ[panel][list.length];
    if (a.giver !== expected) {
      sfx.boing();
      fx("hop");
      say(expected === "papa" ? "waitPapa" : "waitMama");
      return;
    }
    sfx.pop();
    const next = [...list, a.id];
    setPlaced((p) => ({ ...p, [panel]: next }));
    if (next.length === 5) {
      later(800, () => {
        if (panel === "left") {
          setStep("s1b");
          say("s1Scene2");
        } else {
          setStep("s1decide");
          setMood("thinking");
          say("s1Question");
        }
      });
    }
  };

  const countBasket = (panel: PanelId, silent = false) => {
    const n = placed[panel].length;
    if (!n || counting) return;
    for (let i = 1; i <= n; i++) {
      later(i * 650, () => {
        setCounting({ panel, n: i });
        sfx.ding(i);
        if (!silent) speak(String(i), langRef.current, { queue: i > 1 });
      });
    }
    later((n + 1) * 650 + 1200, () => setCounting(null));
  };

  const decide1 = (choice: "same" | "different") => {
    if (choice === "same") {
      sfx.pop();
      setMood("curious");
      setStep("s1why");
      say("whyPrompt");
    } else {
      setMood("thinking");
      say("s1GentleSame");
      later(1900, () => countBasket("left", true));
    }
  };

  const why1 = (ok: boolean) => {
    if (ok) {
      setMood("happy");
      fx("dance");
      burstHearts();
      sfx.purr();
      sfx.tada();
      say("s1Right");
      setStep("s1done");
    } else {
      setMood("confused");
      fx("tumble");
      sfx.tumble();
      say("s1GentleWhy");
      later(2800, () => setMood("curious"));
    }
  };

  // ---------- Story 7: KI-tty is wrong on purpose ----------
  const toStory7 = () => {
    setStep("s7intro");
    setMood("proud");
    fx("hop");
    say("s7Scene");
  };
  const toFish7 = () => {
    setStep("s7a");
    setFishTotal(7);
    setFishEaten([]);
    setMood("curious");
    say("s7Scene1");
  };
  const toFish3 = () => {
    setStep("s7b");
    setFishTotal(3);
    setFishEaten([]);
    setMood("curious");
    say("s7Scene2");
  };
  const eatFish = (i: number) => {
    const s = stepRef.current;
    if (fishFlying !== null || fishEaten.includes(i)) return;
    if (s !== "s7a" && s !== "s7b") return;
    if (s === "s7a" && fishEaten.length >= 3) return;
    setFishFlying(i);
    sfx.whoosh();
  };
  const fishArrived = (i: number) => {
    setFishFlying(null);
    sfx.chomp();
    setMood("eating");
    const eaten = [...fishEaten, i];
    setFishEaten(eaten);
    later(600, () => setMood("curious"));
    if (stepRef.current === "s7a" && eaten.length === 3) {
      later(800, () => {
        setMood("happy");
        say("s7Left4");
      });
    }
    if (stepRef.current === "s7b" && eaten.length === 3) {
      later(800, () => {
        setPlateEmpty(true);
        setMood("confused");
        fx("search");
        say("s7Empty");
      });
      later(2900, () => {
        setPlateOnHead(true);
        sfx.boing();
        fx("squash");
      });
      later(4300, () => {
        setStep("s7decide");
        say("s7Question");
      });
    }
  };
  const decide7 = (choice: "same" | "different") => {
    if (choice === "different") {
      sfx.pop();
      setMood("curious");
      setStep("s7why");
      say("whyPrompt");
    } else {
      setMood("happy");
      say("s7GentleSame");
      later(5200, () => {
        setMood("confused");
        fx("search");
      });
    }
  };
  const why7 = (ok: boolean) => {
    if (ok) {
      setPlateOnHead(false);
      sfx.whoosh();
      setMood("happy");
      fx("dance");
      burstHearts();
      sfx.purr();
      say("s7Right");
      setStep("s7done");
    } else {
      setMood("thinking");
      fx("hop");
      say("s7GentleWhy");
    }
  };
  const finish = () => {
    setStep("end");
    setMood("happy");
    fx("dance");
    burstHearts();
    sfx.tada();
    say("modulePraise");
    later(4000, () => {
      setMood("sleepy");
      setLine("goodbye");
      speak(t.goodbye[langRef.current], langRef.current, { queue: true });
    });
  };
  const restart = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    window.speechSynthesis?.cancel();
    setPlaced({ left: [], right: [] });
    setCounting(null);
    setFishEaten([]);
    setFishFlying(null);
    setPlateEmpty(false);
    setPlateOnHead(false);
    setMood("curious");
    setStep("intro");
    setOverride(null);
    setLine("greeting");
  };

  const why1Options = useMemo(
    () => shuffle([{ key: "s1WhyA" as Key, ok: true }, { key: "s1WhyB" as Key, ok: false }, { key: "s1WhyC" as Key, ok: false }]),
    [step === "s1why"], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const why7Options = useMemo(
    () => shuffle([{ key: "s7WhyA" as Key, ok: true }, { key: "s7WhyB" as Key, ok: false }, { key: "s7WhyC" as Key, ok: false }]),
    [step === "s7why"], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const inStory1 = ["s1a", "s1b", "s1decide", "s1why", "s1done"].includes(step);
  const inFish = ["s7a", "s7b", "s7decide", "s7why", "s7done"].includes(step);
  const bubble = override ?? t[line][lang];

  return (
    <MotionConfig reducedMotion={calm ? "always" : "user"}>
      <div className={`app ${calm ? "calm" : ""}`}>
        <header className="topbar">
          <div className="logo">KI-tty<span className="cursor">_</span></div>
          {voiceMissing && (
            <div className="voice-note">
              Voice missing for {voiceMissing === "de" ? "German" : "Turkish"}: System Settings &gt; Accessibility &gt; Spoken Content
            </div>
          )}
          <div className="controls">
            <div className="seg" role="group" aria-label="Sprache / Dil">
              <button className={lang === "de" ? "on" : ""} onClick={() => setLang("de")}>DE</button>
              <button className={lang === "tr" ? "on" : ""} onClick={() => setLang("tr")}>TR</button>
            </div>
            <button className={`toggle ${soundOn ? "on" : ""}`} onClick={() => setSoundOn((v) => !v)}>
              {soundOn ? "🔊" : "🔇"} {t.sound[lang]}
            </button>
            <button className={`toggle ${calm ? "on" : ""}`} onClick={() => setCalm((v) => !v)}>
              🐢 {t.calm[lang]}
            </button>
            <button className="toggle" onClick={restart} aria-label="Restart">↺</button>
          </div>
        </header>

        <main className="main">
          <aside className="kitty-col">
            <motion.div
              key={bubble}
              className="bubble"
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={springy}
            >
              <p>{bubble}</p>
              {!override && (
                <button className="replay" onClick={() => speak(t[line][lang], lang)} aria-label={t.replay[lang]}>
                  🔁 {t.replay[lang]}
                </button>
              )}
            </motion.div>
            <KiTty mood={mood} effect={effect} plateOnHead={plateOnHead} onClick={petKitty} label="KI-tty" />
            <div className="hearts" aria-hidden="true">
              {hearts.map((h, i) => (
                <motion.span
                  key={h}
                  initial={{ y: 0, x: 0, opacity: 1, scale: 0.5 }}
                  animate={{ y: -220 - (i % 3) * 40, x: (i - 3) * 34, opacity: 0, scale: 1.4 }}
                  transition={{ duration: 1.8, ease: "easeOut" }}
                >
                  ❤️
                </motion.span>
              ))}
            </div>
          </aside>

          <section className="stage">
            {step === "intro" && (
              <motion.div className="title-card" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={springy}>
                <div className="title-apples">
                  {[0, 1, 2].map((i) => (
                    <motion.div key={i} animate={{ y: [0, -22, 0] }} transition={{ repeat: Infinity, duration: 1.1, delay: i * 0.18 }}>
                      <AppleSvg size={64} />
                    </motion.div>
                  ))}
                </div>
                <h1>{t.moduleTitle[lang]}</h1>
              </motion.div>
            )}

            {inStory1 && (
              <>
                <div className="panels">
                  {(["left", "right"] as PanelId[]).map((panel) => {
                    const active = (panel === "left" && step === "s1a") || (panel === "right" && step === "s1b");
                    const dim = panel === "right" && step === "s1a";
                    const list = placed[panel];
                    const expected = SEQ[panel][list.length];
                    const givers: Giver[] = panel === "left" ? ["papa", "mama"] : ["mama", "papa"];
                    return (
                      <motion.div
                        key={panel}
                        className={`panel ${active ? "active" : ""}`}
                        animate={{ opacity: dim ? 0.4 : 1, scale: active ? 1 : 0.97 }}
                        transition={springy}
                      >
                        <h2>{panel === "left" ? t.papaFirst[lang] : t.mamaFirst[lang]}</h2>
                        <div className="givers">
                          {givers.map((g, gi) => {
                            const turn = active && expected === g;
                            return (
                              <div key={g} className={`giver ${turn ? "turn" : ""}`}>
                                <div className="avatar">
                                  <span className="order">{gi + 1}</span>
                                  <span className="face">{g === "papa" ? "👨" : "👩"}</span>
                                  <span className="name">{t[g][lang]}</span>
                                </div>
                                <div className="apple-row">
                                  {APPLES.filter((a) => a.giver === g && !list.includes(a.id)).map((a) => (
                                    <AppleButton
                                      key={a.id}
                                      layoutId={`${panel}-${a.id}`}
                                      wiggle={turn}
                                      enabled={active}
                                      onPlace={() => placeApple(panel, a)}
                                      basketId={`basket-${panel}`}
                                    />
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <button
                          id={`basket-${panel}`}
                          className="basket"
                          onClick={() => countBasket(panel)}
                          disabled={list.length === 0}
                          aria-label={`${list.length}`}
                        >
                          <div className="pile">
                            {list.map((id, i) => (
                              <motion.div key={id} layoutId={`${panel}-${id}`} className="apple-in" transition={springy}>
                                <AppleSvg size={46} />
                                <AnimatePresence>
                                  {counting?.panel === panel && counting.n > i && (
                                    <motion.span className="badge" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={springy}>
                                      {i + 1}
                                    </motion.span>
                                  )}
                                </AnimatePresence>
                              </motion.div>
                            ))}
                          </div>
                          <BasketSvg />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
                {step === "s1done" && (
                  <div className="equations">
                    <motion.div initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...springy, delay: 0.3 }}>2 + 3 = 5</motion.div>
                    <motion.div className="eq-equal" initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: 0.9 }}>=</motion.div>
                    <motion.div initial={{ scale: 0, rotate: 10 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...springy, delay: 0.6 }}>3 + 2 = 5</motion.div>
                  </div>
                )}
              </>
            )}

            {step === "s7intro" && (
              <motion.div className="claim" initial={{ scale: 0, rotate: -8 }} animate={{ scale: 1, rotate: -3 }} transition={springy}>
                <span>7 − 3</span>
                <motion.span className="claim-eq" animate={{ scale: [1, 1.25, 1] }} transition={{ repeat: Infinity, duration: 1 }}>=</motion.span>
                <span>3 − 7</span>
                <span className="claim-q">?</span>
              </motion.div>
            )}

            {inFish && (
              <div className="fish-stage">
                <div className="plate-area">
                  <div className="fish-row">
                    {Array.from({ length: fishTotal }, (_, i) => (
                      <FishButton
                        key={`${fishTotal}-${i}`}
                        i={i}
                        eaten={fishEaten.includes(i)}
                        flying={fishFlying === i}
                        disabled={!(step === "s7a" || step === "s7b") || (step === "s7a" && fishEaten.length >= 3)}
                        onEat={() => eatFish(i)}
                        onArrive={() => fishArrived(i)}
                      />
                    ))}
                  </div>
                  <AnimatePresence>
                    {!plateOnHead && (
                      <motion.div className="plate" exit={{ y: -300, rotate: -60, opacity: 0 }} transition={{ duration: 0.6 }}>
                        <PlateSvg />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="fish-eq">
                  {step === "s7a" && fishEaten.length >= 3 && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={springy}>7 − 3 = 4</motion.div>
                  )}
                  {(step === "s7decide" || step === "s7why" || step === "s7done" || (step === "s7b" && plateEmpty)) && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={springy}>
                      3 − 7 = <span className="claim-q">?</span>
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {step === "end" && (
              <motion.div className="title-card" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={springy}>
                <div className="title-apples">
                  {["⭐", "🍎", "🐟", "⭐"].map((e, i) => (
                    <motion.span key={i} className="big-emoji" animate={{ y: [0, -18, 0], rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.15 }}>
                      {e}
                    </motion.span>
                  ))}
                </div>
                <h1>{t.modulePraise[lang]}</h1>
              </motion.div>
            )}
          </section>
        </main>

        <footer className="actions">
          {step === "intro" && <BigButton onClick={start} className="go">{t.start[lang]} ▶</BigButton>}
          {(step === "s1a" || step === "s1b") && <p className="hint">👆 {t.s1Do[lang]}</p>}
          {(step === "s1decide" || step === "s7decide") && (
            <>
              <BigButton className="same" onClick={() => (step === "s1decide" ? decide1("same") : decide7("same"))}>= {t.same[lang]}</BigButton>
              <BigButton className="diff" onClick={() => (step === "s1decide" ? decide1("different") : decide7("different"))}>≠ {t.different[lang]}</BigButton>
            </>
          )}
          {step === "s1decide" && <p className="hint small">{t.countHint[lang]}</p>}
          {(step === "s1why" || step === "s7why") && (
            <div className="why">
              {(step === "s1why" ? why1Options : why7Options).map((o) => (
                <motion.button
                  key={o.key}
                  className="why-card"
                  whileHover={{ y: -4, rotate: -1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => (step === "s1why" ? why1(o.ok) : why7(o.ok))}
                >
                  {t[o.key][lang]}
                </motion.button>
              ))}
            </div>
          )}
          {step === "s1done" && <BigButton className="go" onClick={toStory7}>{t.next[lang]} ▶</BigButton>}
          {step === "s7intro" && <BigButton className="go" onClick={toFish7}>{t.next[lang]} ▶</BigButton>}
          {step === "s7a" && fishEaten.length < 3 && <p className="hint">👆 {t.s7Do[lang]}</p>}
          {step === "s7a" && fishEaten.length >= 3 && <BigButton className="go" onClick={toFish3}>{t.next[lang]} ▶</BigButton>}
          {step === "s7b" && !plateEmpty && <p className="hint">👆 {t.s7Do[lang]}</p>}
          {step === "s7done" && <BigButton className="go" onClick={finish}>{t.next[lang]} ▶</BigButton>}
          {step === "end" && <BigButton className="go" onClick={restart}>↺ {t.playAgain[lang]}</BigButton>}
        </footer>
      </div>
    </MotionConfig>
  );
}

function BigButton({ children, onClick, className }: { children: React.ReactNode; onClick: () => void; className?: string }) {
  return (
    <motion.button
      className={`big ${className ?? ""}`}
      onClick={onClick}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.06, rotate: -1 }}
      whileTap={{ scale: 0.92 }}
      transition={springy}
    >
      {children}
    </motion.button>
  );
}

// An apple that can be clicked (click-to-place) or dragged into the basket (ADR-0010).
function AppleButton({
  layoutId, wiggle, enabled, onPlace, basketId,
}: {
  layoutId: string;
  wiggle: boolean;
  enabled: boolean;
  onPlace: () => void;
  basketId: string;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      layoutId={layoutId}
      className={`apple ${enabled ? "" : "off"}`}
      drag={enabled && wiggle}
      dragSnapToOrigin
      whileDrag={{ scale: 1.25, zIndex: 20 }}
      whileHover={enabled ? { scale: 1.15, rotate: 8 } : undefined}
      animate={wiggle ? { rotate: [0, -8, 8, -4, 0] } : { rotate: 0 }}
      transition={wiggle ? { repeat: Infinity, duration: 1.4, repeatDelay: 0.4 } : springy}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={(e) => {
        const p = e as PointerEvent;
        const r = document.getElementById(basketId)?.getBoundingClientRect();
        if (r && p.clientX >= r.left && p.clientX <= r.right && p.clientY >= r.top - 40 && p.clientY <= r.bottom) onPlace();
      }}
      onClick={() => {
        if (dragged.current) {
          dragged.current = false;
          return;
        }
        if (enabled) onPlace();
      }}
      tabIndex={enabled ? 0 : -1}
      aria-label="🍎"
    >
      <AppleSvg size={46} />
    </motion.button>
  );
}

// A fish that flies into KI-tty's mouth when clicked.
function FishButton({
  i, eaten, flying, disabled, onEat, onArrive,
}: {
  i: number;
  eaten: boolean;
  flying: boolean;
  disabled: boolean;
  onEat: () => void;
  onArrive: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [delta, setDelta] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!flying || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const m = document.getElementById("kitty-mouth")?.getBoundingClientRect();
    if (!m) {
      onArrive();
      return;
    }
    setDelta({ x: m.left + m.width / 2 - (r.left + r.width / 2), y: m.top + m.height / 2 - (r.top + r.height / 2) });
  }, [flying]); // eslint-disable-line react-hooks/exhaustive-deps

  if (eaten) return <div className="fish-slot" />;
  return (
    <motion.button
      ref={ref}
      className="fish"
      disabled={disabled && !flying}
      onClick={onEat}
      animate={delta ? { x: delta.x, y: delta.y, scale: 0.25, rotate: -40 } : { x: 0, y: [0, -6, 0] }}
      transition={delta ? { duration: 0.6, ease: "easeIn" } : { y: { repeat: Infinity, duration: 1.5 + (i % 3) * 0.3 } }}
      whileHover={disabled ? undefined : { scale: 1.15, rotate: -6 }}
      onAnimationComplete={() => {
        if (delta) onArrive();
      }}
      aria-label="🐟"
    >
      <FishSvg />
    </motion.button>
  );
}
