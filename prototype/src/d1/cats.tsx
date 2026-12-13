import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

// Three original KI-tty designs on one rig, so every design has the same six moods and the same
// idle life (blink, breathing, tail, ears). In calm mode the rig is drawn still and a mood change
// is a crossfade between two still drawings.
export type Mood = "curious" | "thinking" | "confused" | "happy" | "proud" | "sleepy";
export const MOODS: Mood[] = ["curious", "thinking", "confused", "happy", "proud", "sleepy"];
export type CatId = "A" | "B" | "C";

type Pt = [number, number];
interface Look { x: number; y: number }

interface Design {
  ink: string;
  brow: string;
  mouthFill: string;
  tongue: string;
  eyes: [Pt, Pt];
  eyeR: Pt; // rx, ry of the eye: lids and blinks are drawn with it
  lookMax: Pt;
  lid: [string, string];
  mouth: Pt;
  cheeks: [Pt, Pt];
  cheekColor: string;
  cheekBase: number;
  extra: Pt; // where ?, z and the thought dots float
  extraColor: string;
  tailOrigin: Pt;
  tail: ReactNode;
  body: (idle: boolean) => ReactNode;
  earL: ReactNode;
  earR: ReactNode;
  head: ReactNode;
  eye: (c: Pt, look: Look) => ReactNode;
  noseAndWhiskers: ReactNode;
}

// Accent colour per design, used by the colour bubble.
export const ACCENT: Record<CatId, { tint: string; strong: string }> = {
  A: { tint: "#FFE6CF", strong: "#F08A3C" },
  B: { tint: "#FFE3DE", strong: "#E8554A" },
  C: { tint: "#ECE5FF", strong: "#8F78DE" },
};

const mirror = "translate(200 0) scale(-1 1)";

function Cursor({ x, y, w, h, fill, idle }: { x: number; y: number; w: number; h: number; fill: string; idle: boolean }) {
  return (
    <motion.rect x={x} y={y} width={w} height={h} fill={fill} initial={idle ? undefined : false}
      animate={{ opacity: idle ? [1, 0, 1] : 1 }}
      transition={idle ? { repeat: Infinity, duration: 1, times: [0, 0.5, 1], ease: "linear" } : { duration: 0 }} />
  );
}

/* ---------- A: round peach kitten, KI_ collar tag ---------- */
const A_FUR = "#FFB46B", A_DARK = "#F08A3C", A_CREAM = "#FFF1DF", A_PINK = "#FFB0BF", A_INK = "#2B1D12";
const aEar = (
  <>
    <path d="M40 84 C34 46 42 22 56 20 C68 20 84 34 98 52 Z" fill={A_FUR} />
    <path d="M51 72 C48 48 53 34 60 33 C67 34 77 43 86 54 Z" fill={A_PINK} />
  </>
);
const designA: Design = {
  ink: A_INK, brow: "#B9601F", mouthFill: "#6B2E2E", tongue: "#FF8FA3",
  eyes: [[73, 98], [127, 98]], eyeR: [13, 15], lookMax: [4, 3.5], lid: [A_FUR, A_FUR],
  mouth: [100, 121], cheeks: [[59, 118], [141, 118]], cheekColor: "#FF8FA8", cheekBase: 0.4,
  extra: [160, 44], extraColor: "#E0781A", tailOrigin: [0, 1],
  tail: (
    <>
      <path d="M138 204 C174 206 186 178 170 158" stroke={A_FUR} strokeWidth="17" fill="none" strokeLinecap="round" />
      <path d="M177 172 C176 166 174 162 170 158" stroke={A_DARK} strokeWidth="17" fill="none" strokeLinecap="round" />
    </>
  ),
  body: (idle) => (
    <>
      <ellipse cx="100" cy="186" rx="48" ry="38" fill={A_FUR} />
      <ellipse cx="100" cy="197" rx="27" ry="22" fill={A_CREAM} />
      <ellipse cx="80" cy="220" rx="14" ry="8" fill={A_CREAM} />
      <ellipse cx="120" cy="220" rx="14" ry="8" fill={A_CREAM} />
      <path d="M76 219 L76 224 M84 219 L84 224 M116 219 L116 224 M124 219 L124 224" stroke={A_DARK} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="64" y="148" width="72" height="9" rx="4.5" fill="#2EC4B6" />
      <circle cx="100" cy="165" r="11.5" fill="#FFD23F" stroke="#E0A800" strokeWidth="2" />
      <text x="97" y="169" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#5A3E00" fontFamily="monospace">KI</text>
      <Cursor x={104} y={168} w={5} h={1.8} fill="#5A3E00" idle={idle} />
    </>
  ),
  earL: aEar,
  earR: <g transform={mirror}>{aEar}</g>,
  head: (
    <>
      <ellipse cx="100" cy="96" rx="66" ry="56" fill={A_FUR} />
      <ellipse cx="84" cy="66" rx="30" ry="14" fill="#FFC890" opacity="0.8" />
      <path d="M100 41 L100 53 M86 44 L89 55 M114 44 L111 55" stroke={A_DARK} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="100" cy="121" rx="25" ry="16" fill={A_CREAM} />
    </>
  ),
  eye: ([cx, cy], l) => (
    <>
      <ellipse cx={cx + l.x * 0.4} cy={cy + l.y * 0.4} rx="12.5" ry="14.5" fill={A_INK} />
      <circle cx={cx + l.x - 4} cy={cy + l.y - 5} r="4.4" fill="#fff" />
      <circle cx={cx + l.x + 3.5} cy={cy + l.y + 4.5} r="2" fill="#fff" />
    </>
  ),
  noseAndWhiskers: (
    <>
      <path d="M94 110 Q100 106 106 110 L100 116 Z" fill="#FF7F9C" />
      <g stroke="#C9773A" strokeWidth="1.6" opacity="0.7" strokeLinecap="round">
        <line x1="74" y1="118" x2="42" y2="112" /><line x1="74" y1="123" x2="42" y2="127" />
        <line x1="126" y1="118" x2="158" y2="112" /><line x1="126" y1="123" x2="158" y2="127" />
      </g>
    </>
  ),
};

/* ---------- B: slender calico with a neckerchief, outlined drawing ---------- */
const B_WHITE = "#FFFDF8", B_OR = "#F2994A", B_CH = "#4A4552", B_INK = "#3B2F2A";
const outline = { stroke: B_INK, strokeWidth: 2.5, strokeLinejoin: "round" as const };
const bHead = "M42 100 C42 66 68 50 100 50 C132 50 158 66 158 100 C158 112 155 120 151 126 L157 133 L144 134 C132 146 116 150 100 150 C84 150 68 146 56 134 L43 133 L49 126 C45 120 42 112 42 100 Z";
const designB: Design = {
  ink: B_INK, brow: B_INK, mouthFill: "#6B2E2E", tongue: "#FF8FA3",
  eyes: [[78, 98], [122, 98]], eyeR: [14.5, 10.5], lookMax: [3.5, 2], lid: [B_OR, B_WHITE],
  mouth: [100, 124], cheeks: [[63, 120], [137, 120]], cheekColor: "#F7A8B8", cheekBase: 0,
  extra: [162, 46], extraColor: "#E8554A", tailOrigin: [1, 1],
  tail: (
    <>
      <path d="M66 208 C24 206 16 160 34 136 C42 126 54 128 52 140" stroke={B_INK} strokeWidth="15" fill="none" strokeLinecap="round" />
      <path d="M66 208 C24 206 16 160 34 136 C42 126 54 128 52 140" stroke={B_WHITE} strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M34 136 C42 126 54 128 52 140" stroke={B_OR} strokeWidth="10" fill="none" strokeLinecap="round" />
    </>
  ),
  body: () => (
    <>
      <path d="M62 222 C56 186 68 152 100 150 C132 152 144 186 138 222 Z" fill={B_WHITE} />
      <path d="M70 200 C68 180 76 166 90 166 C94 180 88 200 76 206 Z" fill={B_OR} />
      <path d="M118 190 C128 184 136 192 137 206 C130 212 120 208 118 190 Z" fill={B_CH} />
      <path d="M62 222 C56 186 68 152 100 150 C132 152 144 186 138 222 Z" fill="none" {...outline} />
      <rect x="80" y="184" width="17" height="38" rx="8.5" fill={B_WHITE} {...outline} />
      <rect x="103" y="184" width="17" height="38" rx="8.5" fill={B_WHITE} {...outline} />
      <path d="M86 216 L86 221 M91 216 L91 221 M109 216 L109 221 M114 216 L114 221" stroke={B_INK} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M68 150 Q100 162 132 150 L100 188 Z" fill="#FF6F61" {...outline} />
      <circle cx="94" cy="166" r="2.4" fill="#fff" /><circle cx="107" cy="170" r="2.4" fill="#fff" /><circle cx="100" cy="178" r="2" fill="#fff" />
      <circle cx="100" cy="154" r="5.5" fill="#E8554A" {...outline} strokeWidth={2} />
    </>
  ),
  earL: (
    <>
      <path d="M48 86 L54 22 L94 58 Z" fill={B_OR} {...outline} />
      <path d="M57 74 L60 38 L84 59 Z" fill="#F7A8B8" />
    </>
  ),
  earR: (
    <g transform={mirror}>
      <path d="M48 86 L54 22 L94 58 Z" fill={B_CH} {...outline} />
      <path d="M57 74 L60 38 L84 59 Z" fill="#C98C9A" />
    </g>
  ),
  head: (
    <>
      <path d={bHead} fill={B_WHITE} />
      <path d="M50 90 C49 68 64 57 86 60 C92 74 90 96 77 106 C63 108 52 102 50 90 Z" fill={B_OR} />
      <path d="M112 54 C132 52 150 62 154 82 C140 85 120 77 112 54 Z" fill={B_CH} />
      <path d={bHead} fill="none" {...outline} />
    </>
  ),
  eye: ([cx, cy], l) => (
    <>
      <path d={`M${cx - 13} ${cy} C${cx - 8} ${cy - 11} ${cx + 8} ${cy - 11} ${cx + 13} ${cy} C${cx + 8} ${cy + 11} ${cx - 8} ${cy + 11} ${cx - 13} ${cy} Z`} fill="#fff" stroke={B_INK} strokeWidth="2" />
      <circle cx={cx + l.x} cy={cy + l.y} r="6.5" fill="#47B36B" />
      <ellipse cx={cx + l.x} cy={cy + l.y} rx="2.6" ry="5" fill={B_INK} />
      <circle cx={cx + l.x - 2.2} cy={cy + l.y - 2.8} r="1.8" fill="#fff" />
    </>
  ),
  noseAndWhiskers: (
    <>
      <path d="M95 114 L105 114 L100 120 Z" fill="#F07C98" stroke={B_INK} strokeWidth="1.5" strokeLinejoin="round" />
      <g stroke={B_INK} strokeWidth="1.6" opacity="0.55" strokeLinecap="round">
        <line x1="72" y1="120" x2="30" y2="112" /><line x1="72" y1="125" x2="30" y2="131" />
        <line x1="128" y1="120" x2="170" y2="112" /><line x1="128" y1="125" x2="170" y2="131" />
      </g>
    </>
  ),
};

/* ---------- C: lavender cat with huge eyes, a cowlick and a >_ screen badge ---------- */
const C_LAV = "#B8A5F0", C_DARK = "#8F78DE", C_LIGHT = "#EEE8FF", C_PINK = "#FF9EC4", C_INK = "#2E2348";
const cEar = (
  <>
    <path d="M44 80 C38 50 48 36 61 40 C72 44 82 54 90 64 Z" fill={C_LAV} />
    <path d="M53 70 C50 53 55 46 62 48 C69 51 75 57 80 63 Z" fill={C_PINK} />
  </>
);
const cTuft = <path d="M40 104 L26 111 L39 116 L28 125 L46 122 Z" fill={C_LAV} />;
const designC: Design = {
  ink: C_INK, brow: "#6E58C2", mouthFill: "#4A2A5E", tongue: "#FF8FB8",
  eyes: [[72, 97], [128, 97]], eyeR: [21.5, 21.5], lookMax: [4.5, 4], lid: [C_LAV, C_LAV],
  mouth: [100, 121], cheeks: [[55, 122], [145, 122]], cheekColor: C_PINK, cheekBase: 0.35,
  extra: [164, 44], extraColor: "#6E58C2", tailOrigin: [0, 1],
  tail: (
    <>
      <path d="M146 206 C188 204 196 164 176 140" stroke={C_DARK} strokeWidth="25" fill="none" strokeLinecap="round" />
      <path d="M146 206 C188 204 196 164 176 140" stroke={C_LAV} strokeWidth="18" fill="none" strokeLinecap="round" />
      <path d="M185 162 C183 152 181 146 176 140" stroke={C_LIGHT} strokeWidth="9" fill="none" strokeLinecap="round" />
    </>
  ),
  body: (idle) => (
    <>
      <path d="M54 222 C48 182 70 146 100 146 C130 146 152 182 146 222 Z" fill={C_LAV} />
      <ellipse cx="100" cy="200" rx="31" ry="23" fill={C_LIGHT} />
      <ellipse cx="80" cy="220" rx="15" ry="9" fill={C_LIGHT} />
      <ellipse cx="120" cy="220" rx="15" ry="9" fill={C_LIGHT} />
      <path d="M75 218 L75 224 M85 218 L85 224 M115 218 L115 224 M125 218 L125 224" stroke={C_DARK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M72 150 Q100 166 128 150" stroke={C_INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="83" y="160" width="34" height="23" rx="6" fill={C_INK} />
      <text x="90" y="176" fontSize="12" fontWeight="bold" fill="#5EF2B5" fontFamily="monospace">&gt;</text>
      <Cursor x={99} y={173.5} w={8} h={2.6} fill="#5EF2B5" idle={idle} />
    </>
  ),
  earL: cEar,
  earR: <g transform={mirror}>{cEar}</g>,
  head: (
    <>
      {cTuft}
      <g transform={mirror}>{cTuft}</g>
      <path d="M88 54 C83 38 96 30 101 42 C106 31 121 36 113 54 Z" fill={C_LAV} />
      <ellipse cx="100" cy="98" rx="64" ry="52" fill={C_LAV} />
      <ellipse cx="100" cy="121" rx="36" ry="23" fill={C_LIGHT} />
    </>
  ),
  eye: ([cx, cy], l) => (
    <>
      <circle cx={cx} cy={cy} r="20" fill="#fff" stroke={C_INK} strokeWidth="2.5" />
      <circle cx={cx + l.x} cy={cy + l.y} r="15" fill="#FFC93C" />
      <circle cx={cx + l.x} cy={cy + l.y} r="9" fill={C_INK} />
      <circle cx={cx + l.x - 5} cy={cy + l.y - 6} r="4.5" fill="#fff" />
      <circle cx={cx + l.x + 5} cy={cy + l.y + 5} r="2" fill="#fff" />
    </>
  ),
  noseAndWhiskers: (
    <>
      <path d="M95 111 Q100 107 105 111 Q100 118 95 111 Z" fill={C_PINK} />
      <g stroke={C_DARK} strokeWidth="1.8" fill="none" strokeLinecap="round">
        <path d="M66 120 Q52 115 40 118" /><path d="M66 126 Q53 127 42 132" />
        <path d="M134 120 Q148 115 160 118" /><path d="M134 126 Q147 127 158 132" />
      </g>
    </>
  ),
};

const DESIGNS: Record<CatId, Design> = { A: designA, B: designB, C: designC };

/* ---------- Mood parts, shared by all designs ---------- */
const TILT: Record<Mood, { r: number; y: number }> = {
  curious: { r: 3, y: 0 }, thinking: { r: -8, y: 0 }, confused: { r: 10, y: 0 },
  happy: { r: 0, y: -3 }, proud: { r: -5, y: -5 }, sleepy: { r: 7, y: 6 },
};
const EAR_L: Record<Mood, number> = { curious: 0, thinking: -4, confused: -20, happy: 4, proud: 0, sleepy: -18 };
const EAR_R: Record<Mood, number> = { curious: 0, thinking: 4, confused: 6, happy: -4, proud: 0, sleepy: 18 };
const OPEN: Mood[] = ["curious", "thinking", "confused"];

function lidPath([cx, cy]: Pt, [rx, ry]: Pt, f: number) {
  const y0 = cy - ry + 2 * ry * f;
  const w = rx * Math.sqrt(Math.max(0, 1 - ((y0 - cy) / ry) ** 2));
  return { d: `M${cx - w} ${y0} A${rx} ${ry} 0 ${f > 0.5 ? 1 : 0} 1 ${cx + w} ${y0} Z`, y0, w };
}

function Eyes({ d, mood, look, blink }: { d: Design; mood: Mood; look: Look; blink: boolean }) {
  const [rx] = d.eyeR;
  const w = Math.min(rx, 15);
  if (mood === "happy")
    return <>{d.eyes.map(([cx, cy]) => (
      <path key={cx} d={`M${cx - w} ${cy + 4} Q${cx} ${cy - w} ${cx + w} ${cy + 4}`} stroke={d.ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
    ))}</>;
  if (mood === "sleepy")
    return <>{d.eyes.map(([cx, cy]) => (
      <path key={cx} d={`M${cx - w} ${cy} Q${cx} ${cy + w * 0.75} ${cx + w} ${cy}`} stroke={d.ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
    ))}</>;
  const eyeLook = mood === "thinking" ? { x: -d.lookMax[0] * 0.8, y: -d.lookMax[1] } : mood === "proud" ? { x: 0, y: 1 } : look;
  return (
    <>
      {d.eyes.map((c, i) => {
        const small = mood === "confused" && i === 0;
        const lid = mood === "proud" ? lidPath(c, [d.eyeR[0] + 1.5, d.eyeR[1] + 1.5], 0.55) : null;
        return (
          <g key={c[0]} transform={small ? `translate(${c[0]} ${c[1]}) scale(0.78) translate(${-c[0]} ${-c[1]})` : undefined}>
            {d.eye(c, eyeLook)}
            {lid && (
              <>
                <path d={lid.d} fill={d.lid[i]} />
                <line x1={c[0] - lid.w} y1={lid.y0} x2={c[0] + lid.w} y2={lid.y0} stroke={d.ink} strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}
            {OPEN.includes(mood) && (
              <motion.ellipse cx={c[0]} cy={c[1]} rx={d.eyeR[0] + 1.5} ry={d.eyeR[1] + 1.5} fill={d.lid[i]}
                style={{ originY: 0 }} initial={false} animate={{ scaleY: blink ? 1 : 0 }} transition={{ duration: 0.07 }} />
            )}
          </g>
        );
      })}
    </>
  );
}

function Brows({ d, mood }: { d: Design; mood: Mood }) {
  const arc = ([cx, cy]: Pt, lift: number, key: string) => {
    const by = cy - d.eyeR[1] - 8 - lift;
    return <path key={key} d={`M${cx - 10} ${by + 2} Q${cx} ${by - 6} ${cx + 10} ${by + 2}`} stroke={d.brow} strokeWidth="3.5" fill="none" strokeLinecap="round" />;
  };
  const [l, r] = d.eyes;
  const flat = ([cx, cy]: Pt, slope: number) => {
    const by = cy - d.eyeR[1] - 7;
    return <path d={`M${cx - 10} ${by - slope} L${cx + 10} ${by + slope}`} stroke={d.brow} strokeWidth="3.5" strokeLinecap="round" />;
  };
  switch (mood) {
    case "curious": return <>{arc(l, 3, "l")}{arc(r, 3, "r")}</>;
    case "thinking": return <>{arc(l, 6, "l")}{flat(r, 0)}</>;
    case "confused": return <>{arc(l, 7, "l")}{flat(r, -3)}</>;
    case "proud": return <>{arc(l, 1, "l")}{arc(r, 1, "r")}</>;
    default: return null;
  }
}

function Mouth({ d, mood }: { d: Design; mood: Mood }) {
  const [x, y] = d.mouth;
  const s = { stroke: d.ink, strokeWidth: 2.6, fill: "none", strokeLinecap: "round" as const };
  switch (mood) {
    case "curious": return <path d={`M${x - 10} ${y} Q${x - 5} ${y + 6} ${x} ${y} Q${x + 5} ${y + 6} ${x + 10} ${y}`} {...s} />;
    case "thinking": return <circle cx={x + 6} cy={y + 4} r="3.6" fill={d.mouthFill} />;
    case "confused": return <path d={`M${x - 12} ${y + 5} Q${x - 6} ${y - 1} ${x} ${y + 5} Q${x + 6} ${y + 11} ${x + 12} ${y + 5}`} {...s} />;
    case "happy":
      return (
        <>
          <path d={`M${x - 13} ${y} Q${x} ${y + 23} ${x + 13} ${y} Z`} fill={d.mouthFill} />
          <ellipse cx={x} cy={y + 10} rx="6" ry="3.6" fill={d.tongue} />
        </>
      );
    case "proud": return <path d={`M${x - 11} ${y + 2} Q${x + 2} ${y + 10} ${x + 13} ${y - 3}`} {...s} />;
    case "sleepy": return <path d={`M${x - 7} ${y} Q${x - 3.5} ${y + 4} ${x} ${y} Q${x + 3.5} ${y + 4} ${x + 7} ${y}`} {...s} />;
  }
}

const HEART = "M0 3 C0 -1 5 -2 6 2 C7 -2 12 -1 12 3 C12 7 6 10 6 13 C6 10 0 7 0 3 Z";

// Little signs around the head. "?" and "z" are drawings, not words.
function Extras({ d, mood, idle }: { d: Design; mood: Mood; idle: boolean }) {
  const [ex, ey] = d.extra;
  const loop = (duration: number, delay = 0) => (idle ? { repeat: Infinity, duration, delay, ease: "easeInOut" as const } : { duration: 0 });
  switch (mood) {
    case "sleepy":
      return <>{[0, 1, 2].map((i) => (
        <motion.text key={i} x={ex - 8 + i * 10} fontSize={13 + i * 4} fontWeight="bold" fill={d.extraColor} initial={idle ? undefined : false}
          animate={idle ? { y: [ey + 6, ey - 26 - i * 6], opacity: [0, 1, 0] } : { y: ey - i * 12, opacity: 0.85 }}
          transition={loop(2.6, i * 0.8)}>z</motion.text>
      ))}</>;
    case "confused":
      return (
        <motion.text x={ex - 4} fontSize="32" fontWeight="bold" fill={d.extraColor} initial={idle ? undefined : false}
          animate={idle ? { y: [ey, ey - 7, ey], rotate: [0, 10, 0] } : { y: ey }} transition={loop(1.3)}>?</motion.text>
      );
    case "thinking":
      return <>{[[0, 10, 3], [9, 0, 4.5], [20, -12, 6.5]].map(([dx, dy, r], i) => (
        <motion.circle key={i} cx={ex - 10 + dx} cy={ey + dy} r={r} fill={d.extraColor} initial={idle ? undefined : false}
          animate={{ opacity: idle ? [0.25, 0.9, 0.25] : 0.7 }} transition={loop(1.5, i * 0.25)} />
      ))}</>;
    case "happy":
      return <>{[0, 1].map((i) => (
        <motion.path key={i} d={HEART} fill="#FF7A9A" initial={idle ? undefined : false}
          animate={idle ? { x: [ex - 6 + i * 16, ex - 2 + i * 16], y: [ey + 8, ey - 22], opacity: [0, 1, 0] } : { x: ex - 6 + i * 16, y: ey - 6 * i, opacity: 0.9 }}
          transition={loop(1.8, i * 0.9)} />
      ))}</>;
    case "proud":
      return (
        <motion.g stroke={d.extraColor} strokeWidth="3" strokeLinecap="round" initial={idle ? undefined : false}
          animate={{ opacity: idle ? [0.3, 1, 0.3] : 1 }} transition={loop(1.6)}>
          <line x1={ex - 4} y1={ey + 2} x2={ex + 4} y2={ey - 8} />
          <line x1={ex + 6} y1={ey + 10} x2={ex + 18} y2={ey + 6} />
          <line x1={ex - 14} y1={ey - 4} x2={ex - 14} y2={ey - 16} />
        </motion.g>
      );
    default:
      return null;
  }
}

function CatArt({ id, mood, idle, look, blink }: { id: CatId; mood: Mood; idle: boolean; look: Look; blink: boolean }) {
  const d = DESIGNS[id];
  const tilt = TILT[mood];
  const rep = (duration: number) => (idle ? { repeat: Infinity, duration, ease: "easeInOut" as const } : { duration: 0 });
  const tail = mood === "happy" ? [0, 14, -8, 14, 0] : mood === "sleepy" ? [0, 3, 0] : [0, 9, -4, 0];
  const twitch = (side: 1 | -1, duration: number) => ({
    animate: { rotate: idle && mood !== "sleepy" ? [0, 0, 10 * side, 0] : 0 },
    transition: idle && mood !== "sleepy" ? { repeat: Infinity, duration, times: [0, 0.86, 0.92, 1] } : { duration: 0 },
  });
  const cheek = mood === "happy" || mood === "proud" ? 0.7 : d.cheekBase;
  const spring = idle ? { type: "spring" as const, stiffness: 140, damping: 11 } : { duration: 0 };
  return (
    <svg viewBox="0 0 200 230" width="100%" height="100%" aria-hidden="true" overflow="visible">
      <ellipse cx="100" cy="224" rx="60" ry="6" fill="#000" opacity="0.1" />
      <motion.g style={{ originX: d.tailOrigin[0], originY: d.tailOrigin[1] }} initial={idle ? undefined : false}
        animate={{ rotate: idle ? tail : 0 }} transition={rep(mood === "happy" ? 0.9 : mood === "sleepy" ? 4 : 2.6)}>
        {d.tail}
      </motion.g>
      <motion.g style={{ originY: 1 }} initial={idle ? undefined : false}
        animate={{ scaleY: idle ? [1, 1.03, 1] : 1, scaleX: mood === "proud" ? 1.03 : 1 }}
        transition={{ scaleY: rep(mood === "sleepy" ? 4.2 : 3), scaleX: spring }}>
        {d.body(idle)}
      </motion.g>
      <motion.g style={{ originX: 0.5, originY: 0.9 }} initial={false} animate={{ rotate: tilt.r, y: tilt.y }} transition={spring}>
        <motion.g initial={idle ? undefined : false} animate={{ y: idle ? [0, 1.6, 0] : 0 }} transition={rep(mood === "sleepy" ? 4.2 : 3)}>
          <motion.g style={{ originX: 0.85, originY: 1 }} initial={false} animate={{ rotate: EAR_L[mood] }} transition={spring}>
            <motion.g style={{ originX: 0.85, originY: 1 }} initial={idle ? undefined : false} {...twitch(-1, 4.6)}>{d.earL}</motion.g>
          </motion.g>
          <motion.g style={{ originX: 0.15, originY: 1 }} initial={false} animate={{ rotate: EAR_R[mood] }} transition={spring}>
            <motion.g style={{ originX: 0.15, originY: 1 }} initial={idle ? undefined : false} {...twitch(1, 5.3)}>{d.earR}</motion.g>
          </motion.g>
          {d.head}
          {d.cheeks.map(([cx, cy]) => (
            <motion.ellipse key={cx} cx={cx} cy={cy} rx="9" ry="7" fill={d.cheekColor} initial={false} animate={{ opacity: cheek }} transition={{ duration: idle ? 0.3 : 0 }} />
          ))}
          <motion.g key={mood} style={{ originX: 0.5, originY: 0.5 }}
            initial={idle ? { scale: 0.9 } : false} animate={{ scale: 1 }} transition={spring}>
            <Eyes d={d} mood={mood} look={look} blink={blink} />
            <Brows d={d} mood={mood} />
          </motion.g>
          {d.noseAndWhiskers}
          <Mouth d={d} mood={mood} />
          <Extras d={d} mood={mood} idle={idle} />
        </motion.g>
      </motion.g>
    </svg>
  );
}

function useBlink(active: boolean) {
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (!active) return;
    let t = 0;
    let open = 0;
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        open = window.setTimeout(() => setBlink(false), 130);
        loop();
      }, 2200 + Math.random() * 3000);
    };
    loop();
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(open);
      setBlink(false);
    };
  }, [active]);
  return blink;
}

function useLook(active: boolean, d: Design, ref: React.RefObject<HTMLElement | null>) {
  const [look, setLook] = useState<Look>({ x: 0, y: 0 });
  useEffect(() => {
    if (!active) {
      setLook({ x: 0, y: 0 });
      return;
    }
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.42);
        const dist = Math.hypot(dx, dy) || 1;
        const m = Math.min(1, dist / 260);
        setLook({ x: (dx / dist) * d.lookMax[0] * m, y: (dy / dist) * d.lookMax[1] * m });
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [active, d, ref]);
  return look;
}

// KI-tty as a button: a click gives a small hop outside calm mode, and calls onClick.
export function Cat({
  id, mood, calm, follow = false, onClick, label = "KI-tty", className = "",
}: {
  id: CatId;
  mood: Mood;
  calm: boolean;
  follow?: boolean;
  onClick?: () => void;
  label?: string;
  className?: string;
}) {
  const [scope, animate] = useAnimate<HTMLButtonElement>();
  const d = DESIGNS[id];
  const blink = useBlink(!calm && OPEN.includes(mood));
  const look = useLook(follow && !calm, d, scope);
  const click = () => {
    if (!calm && scope.current) animate(scope.current, { y: [0, -14, 0], scaleY: [1, 1.04, 1] }, { duration: 0.42 });
    onClick?.();
  };
  return (
    <button ref={scope} type="button" className={`cat ${className}`} onClick={click} aria-label={label} style={{ transformOrigin: "50% 100%" }}>
      {calm ? (
        <AnimatePresence initial={false}>
          <motion.span key={mood} className="cat-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
            <CatArt id={id} mood={mood} idle={false} look={{ x: 0, y: 0 }} blink={false} />
          </motion.span>
        </AnimatePresence>
      ) : (
        <span className="cat-layer">
          <CatArt id={id} mood={mood} idle look={look} blink={blink} />
        </span>
      )}
    </button>
  );
}

// Just the drawing, for the small mood strip (not a button, no pointer tracking).
export function CatStill({ id, mood, calm }: { id: CatId; mood: Mood; calm: boolean }) {
  const blink = useBlink(!calm && OPEN.includes(mood));
  return (
    <span className="cat-still">
      <CatArt id={id} mood={mood} idle={!calm} look={{ x: 0, y: 0 }} blink={blink} />
    </span>
  );
}

