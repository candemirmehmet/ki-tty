import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AppleSvg, PlateSvg } from "./art";

export type Mood = "curious" | "thinking" | "confused" | "happy" | "proud" | "sleepy" | "eating";
export type EffectName = "none" | "dance" | "hop" | "sneeze" | "tumble" | "squash" | "search";
export interface Effect {
  name: EffectName;
  id: number;
}

const INK = "#2B1D12";
const FUR_DARK = "#E07B1F";

const headTilt: Record<Mood, number> = {
  curious: 0, thinking: -8, confused: 9, happy: 0, proud: -6, sleepy: 6, eating: 0,
};

export function KiTty({
  mood, effect, plateOnHead, onClick, label,
}: {
  mood: Mood;
  effect: Effect;
  plateOnHead: boolean;
  onClick: () => void;
  label: string;
}) {
  const [scope, animate] = useAnimate();
  const svgRef = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const [overlay, setOverlay] = useState<{ kind: "tumble" | "stars"; id: number } | null>(null);

  // Eyes follow the pointer.
  useEffect(() => {
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = svgRef.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.38);
        const d = Math.hypot(dx, dy) || 1;
        const m = Math.min(1, d / 250);
        setLook({ x: (dx / d) * 4.5 * m, y: (dy / d) * 4 * m });
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Blink at random intervals.
  useEffect(() => {
    let t = 0;
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 140);
        loop();
      }, 2200 + Math.random() * 3200);
    };
    loop();
    return () => window.clearTimeout(t);
  }, []);

  // One-off body effects.
  useEffect(() => {
    const el = scope.current;
    if (!el || effect.name === "none") return;
    switch (effect.name) {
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
        setOverlay({ kind: effect.name === "tumble" ? "tumble" : "stars", id: effect.id });
        break;
    }
  }, [effect.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!overlay) return;
    const t = window.setTimeout(() => setOverlay(null), 2600);
    return () => window.clearTimeout(t);
  }, [overlay]);

  const eyesOpen = mood === "curious" || mood === "thinking" || mood === "confused";
  const eyeLook = mood === "thinking" ? { x: -3, y: -5 } : look;
  const pupilR = mood === "confused" ? 5.5 : 7.5;

  return (
    <div className="kitty-wrap">
      <motion.button
        ref={scope}
        className="kitty"
        onClick={onClick}
        aria-label={label}
        style={{ originY: 1 }}
        whileHover={{ scale: 1.03 }}
      >
        <svg ref={svgRef} viewBox="0 0 200 230" width="100%" height="100%">
          <defs>
            <radialGradient id="fur" cx="40%" cy="35%" r="75%">
              <stop offset="0" stopColor="#FFC57E" />
              <stop offset="1" stopColor="#F29A3E" />
            </radialGradient>
          </defs>
          <ellipse cx="100" cy="223" rx="62" ry="6" fill="#000" opacity="0.12" />

          {/* Tail */}
          <motion.path
            d="M148 196 C192 190 198 142 176 118"
            stroke="#F29A3E" strokeWidth="15" fill="none" strokeLinecap="round"
            style={{ originX: 0, originY: 1 }}
            animate={{ rotate: mood === "sleepy" ? [0, 3, 0] : mood === "happy" ? [0, 18, -6, 18, 0] : [0, 12, -4, 0] }}
            transition={{ repeat: Infinity, duration: mood === "happy" ? 0.9 : 2.4, ease: "easeInOut" }}
          />

          {/* Body, breathing */}
          <motion.g
            style={{ originY: 1 }}
            animate={{ scaleY: [1, 1.025, 1] }}
            transition={{ repeat: Infinity, duration: mood === "sleepy" ? 4 : 3, ease: "easeInOut" }}
          >
            <ellipse cx="100" cy="178" rx="54" ry="44" fill="url(#fur)" />
            <ellipse cx="100" cy="189" rx="31" ry="27" fill="#FFF1DC" />
            <path d="M58 168 Q66 172 62 182" stroke={FUR_DARK} strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M142 168 Q134 172 138 182" stroke={FUR_DARK} strokeWidth="4" fill="none" strokeLinecap="round" />
            <ellipse cx="78" cy="217" rx="15" ry="8" fill="#FFE3C2" />
            <ellipse cx="122" cy="217" rx="15" ry="8" fill="#FFE3C2" />
          </motion.g>

          {/* Collar with a "KI_" tag: the blinking cursor is the tty in KI-tty */}
          <rect x="62" y="132" width="76" height="10" rx="5" fill="#2EC4B6" />
          <circle cx="100" cy="149" r="12" fill="#FFD23F" stroke="#E0A800" strokeWidth="2" />
          <text x="97" y="153" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#5A3E00" fontFamily="monospace">KI</text>
          <motion.rect x="104" y="152" width="5" height="1.8" fill="#5A3E00"
            animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1, times: [0, 0.5, 1], ease: "linear" }} />

          {/* Head */}
          <motion.g
            style={{ originX: 0.5, originY: 1 }}
            animate={{ rotate: headTilt[mood], y: mood === "sleepy" ? 4 : 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 10 }}
          >
            <motion.g style={{ originX: 0.5, originY: 1 }}
              animate={{ rotate: [0, 0, -14, 0] }}
              transition={{ repeat: Infinity, duration: 4.3, times: [0, 0.86, 0.92, 1] }}>
              <polygon points="46,64 54,8 94,40" fill="url(#fur)" />
              <polygon points="55,55 59,24 83,42" fill="#FFB3C1" />
            </motion.g>
            <motion.g style={{ originX: 0.5, originY: 1 }}
              animate={{ rotate: [0, 0, 14, 0] }}
              transition={{ repeat: Infinity, duration: 5.1, times: [0, 0.8, 0.88, 1] }}>
              <polygon points="154,64 146,8 106,40" fill="url(#fur)" />
              <polygon points="145,55 141,24 117,42" fill="#FFB3C1" />
            </motion.g>

            <ellipse cx="100" cy="88" rx="60" ry="53" fill="url(#fur)" />
            <path d="M100 38 L100 54" stroke={FUR_DARK} strokeWidth="5" strokeLinecap="round" />
            <path d="M85 41 L88 54" stroke={FUR_DARK} strokeWidth="5" strokeLinecap="round" />
            <path d="M115 41 L112 54" stroke={FUR_DARK} strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="100" cy="111" rx="25" ry="17" fill="#FFF1DC" />

            {(mood === "happy" || mood === "proud" || mood === "eating") && (
              <>
                <circle cx="68" cy="108" r="8" fill="#FF9EB0" opacity="0.6" />
                <circle cx="132" cy="108" r="8" fill="#FF9EB0" opacity="0.6" />
              </>
            )}

            {/* Eyes */}
            {eyesOpen ? (
              [78, 122].map((cx, i) => (
                <g key={cx}>
                  <ellipse cx={cx} cy="86" rx="13" ry={mood === "confused" && i === 0 ? 11 : 15} fill="#fff" stroke={INK} strokeWidth="1.5" />
                  <circle cx={cx + eyeLook.x} cy={88 + eyeLook.y} r={pupilR} fill={INK} />
                  <circle cx={cx + eyeLook.x - 2.8} cy={85 + eyeLook.y} r="2.6" fill="#fff" />
                  <motion.ellipse cx={cx} cy="86" rx="14.5" ry="16.5" fill="url(#fur)"
                    style={{ originY: 0 }} initial={false}
                    animate={{ scaleY: blink ? 1 : 0 }} transition={{ duration: 0.07 }} />
                </g>
              ))
            ) : mood === "sleepy" ? (
              <>
                <path d="M66 86 Q78 96 90 86" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
                <path d="M110 86 Q122 96 134 86" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M66 90 Q78 76 90 90" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
                <path d="M110 90 Q122 76 134 90" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
              </>
            )}

            {/* Brows */}
            {mood === "confused" && (
              <>
                <path d="M64 64 Q78 54 92 62" stroke="#8A4B14" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <path d="M110 70 L134 66" stroke="#8A4B14" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              </>
            )}
            {mood === "thinking" && (
              <>
                <path d="M66 63 Q78 55 90 61" stroke="#8A4B14" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <path d="M110 61 Q122 55 134 63" stroke="#8A4B14" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              </>
            )}

            {/* Nose and whiskers */}
            <path d="M94 103 L106 103 L100 110 Z" fill="#FF7A9A" />
            <g stroke="#8A5A2B" strokeWidth="1.6" opacity="0.7" strokeLinecap="round">
              <line x1="76" y1="110" x2="40" y2="103" />
              <line x1="76" y1="115" x2="38" y2="117" />
              <line x1="124" y1="110" x2="160" y2="103" />
              <line x1="124" y1="115" x2="162" y2="117" />
            </g>

            {/* Mouth */}
            {(mood === "curious" || mood === "sleepy") && (
              <path d="M90 114 Q95 120 100 114 Q105 120 110 114" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            )}
            {mood === "happy" && (
              <>
                <path d="M87 114 Q100 135 113 114 Z" fill="#6B2E2E" />
                <ellipse cx="100" cy="124" rx="6" ry="4" fill="#FF8FA3" />
              </>
            )}
            {mood === "proud" && (
              <path d="M89 116 Q102 124 113 112" stroke={INK} strokeWidth="2.8" fill="none" strokeLinecap="round" />
            )}
            {mood === "confused" && (
              <path d="M87 119 Q93 113 100 119 Q107 125 113 119" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            )}
            {mood === "thinking" && <circle cx="104" cy="118" r="3.8" fill="#6B2E2E" />}
            {mood === "eating" && (
              <motion.ellipse cx="100" cy="119" rx="9" fill="#6B2E2E"
                animate={{ ry: [2, 8, 2] }} transition={{ repeat: Infinity, duration: 0.25 }} />
            )}

            {/* Floating extras */}
            {mood === "sleepy" &&
              [0, 1, 2].map((i) => (
                <motion.text key={i} x={150 + i * 10} y={50} fontSize={14 + i * 4} fill="#6C7BD9" fontWeight="bold"
                  animate={{ y: [50, 10 - i * 8], opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 2.4, delay: i * 0.7 }}>
                  z
                </motion.text>
              ))}
            {mood === "confused" && (
              <motion.text x="150" y="40" fontSize="30" fontWeight="bold" fill="#6C7BD9"
                animate={{ y: [40, 32, 40], rotate: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.2 }}>
                ?
              </motion.text>
            )}
          </motion.g>
        </svg>
        <span id="kitty-mouth" className="kitty-mouth" />
      </motion.button>

      {/* Plate that lands on KI-tty's head in story 7 */}
      <AnimatePresence>
        {plateOnHead && (
          <motion.div
            className="head-plate"
            initial={{ y: -320, rotate: -40 }}
            animate={{ y: 0, rotate: -12 }}
            exit={{ y: 360, rotate: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 9 }}
          >
            <PlateSvg />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slapstick overlays */}
      {overlay?.kind === "tumble" && (
        <div className="tumble" key={overlay.id}>
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="tumble-apple"
              initial={{ y: -40 - i * 34, x: 0, rotate: 0 }}
              animate={{
                y: [-40 - i * 34, -40 - i * 34, 230, 195, 230],
                x: [0, (i % 2 ? 6 : -6), (i - 1.5) * 70, (i - 1.5) * 85, (i - 1.5) * 95],
                rotate: [0, (i % 2 ? 8 : -8), (i - 1.5) * 160, (i - 1.5) * 220, (i - 1.5) * 260],
              }}
              transition={{ duration: 1.3, times: [0, 0.3, 0.62, 0.8, 1], ease: "easeIn" }}
            >
              <AppleSvg size={38} />
            </motion.div>
          ))}
        </div>
      )}
      {overlay && (
        <motion.div
          className="stars"
          key={`s${overlay.id}`}
          initial={{ opacity: 0, rotate: 0 }}
          animate={{ opacity: [0, 1, 1, 0], rotate: 540 }}
          transition={{ duration: 2.2, delay: overlay.kind === "tumble" ? 0.7 : 0.3 }}
        >
          <span>⭐</span><span>⭐</span><span>⭐</span>
        </motion.div>
      )}
    </div>
  );
}
