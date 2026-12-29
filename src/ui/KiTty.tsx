// KI-tty as layered SVG (ADR-0005, ADR-0018), mined from prototype/src/KiTty.tsx and the three D1 cats
// (peach, calico, lavender), never imported from them. One rig draws every cat, so each cat has the same
// six moods (SPEC section 8) and the same idle life. Outside calm mode she blinks, breathes, flicks her
// tail and twitches her ears; in calm mode she is drawn still and a change of mood or cat is a fade
// between two still drawings. The drawing carries no words: the small signs around her ("?", "z", the
// KI tag) are paths, and every text she says comes from data.
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { APP_NAME } from "../app-info.ts";
import { Mood } from "../schemas/story.ts";
import { useCalmMode } from "./calm.tsx";

/** The three D1 designs; she picks hers in the app (task 0026). */
export const CATS = ["peach", "calico", "lavender"] as const;
export type CatId = (typeof CATS)[number];
export const MOODS: readonly Mood[] = Mood.options;

type Pt = readonly [number, number];

/** A look that changes outside React state (the play panel's pointer): only the eyes re-render when it moves. */
export interface LookSource {
  get(): Pt;
  subscribe(fn: () => void): () => void;
}

const NO_LOOK = (): undefined => undefined;
const NO_SUBSCRIBE = () => () => {};

/** The look now: a plain value as given, a source read through useSyncExternalStore. */
function useLook(pointer: Pt | LookSource | undefined): Pt | undefined {
  const src = pointer !== undefined && "get" in pointer ? pointer : null;
  const live = useSyncExternalStore<Pt | undefined>(src ? src.subscribe : NO_SUBSCRIBE, src ? src.get : NO_LOOK);
  return src ? live : (pointer as Pt | undefined);
}

interface Design {
  readonly ink: string;
  readonly brow: string;
  readonly mouthFill: string;
  readonly tongue: string;
  readonly eyes: readonly [Pt, Pt];
  /** rx and ry of the eye: lids and blinks are drawn with it. */
  readonly eyeR: Pt;
  readonly lookMax: Pt;
  readonly lid: readonly [string, string];
  readonly mouth: Pt;
  readonly cheeks: readonly [Pt, Pt];
  readonly cheekColor: string;
  readonly cheekBase: number;
  /** Where the "?", the "z" and the thought dots float. */
  readonly extra: Pt;
  readonly extraColor: string;
  readonly tailOrigin: Pt;
  readonly tail: ReactNode;
  readonly body: (idle: boolean) => ReactNode;
  readonly earL: ReactNode;
  readonly earR: ReactNode;
  readonly head: ReactNode;
  readonly eye: (c: Pt, look: Pt) => ReactNode;
  readonly noseAndWhiskers: ReactNode;
}

const MIRROR = "translate(200 0) scale(-1 1)";

/** The blinking cursor on her tag: the "tty" in KI-tty. Still in calm mode. */
function Cursor({ x, y, w, h, fill, idle }: { x: number; y: number; w: number; h: number; fill: string; idle: boolean }) {
  return (
    <motion.rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={fill}
      initial={idle ? undefined : false}
      animate={{ opacity: idle ? [1, 0, 1] : 1 }}
      transition={idle ? { repeat: Infinity, duration: 1, times: [0, 0.5, 1], ease: "linear" } : { duration: 0 }}
    />
  );
}

/* Peach: a round kitten with a KI_ tag on her collar. */
const P_FUR = "#FFB46B", P_DARK = "#F08A3C", P_CREAM = "#FFF1DF", P_PINK = "#FFB0BF", P_INK = "#2B1D12";
const peachEar = (
  <>
    <path d="M40 84 C34 46 42 22 56 20 C68 20 84 34 98 52 Z" fill={P_FUR} />
    <path d="M51 72 C48 48 53 34 60 33 C67 34 77 43 86 54 Z" fill={P_PINK} />
  </>
);
const peach: Design = {
  ink: P_INK, brow: "#B9601F", mouthFill: "#6B2E2E", tongue: "#FF8FA3",
  eyes: [[73, 98], [127, 98]], eyeR: [13, 15], lookMax: [4, 3.5], lid: [P_FUR, P_FUR],
  mouth: [100, 121], cheeks: [[59, 118], [141, 118]], cheekColor: "#FF8FA8", cheekBase: 0.4,
  extra: [160, 44], extraColor: "#E0781A", tailOrigin: [0, 1],
  tail: (
    <>
      <path d="M138 204 C174 206 186 178 170 158" stroke={P_FUR} strokeWidth="17" fill="none" strokeLinecap="round" />
      <path d="M177 172 C176 166 174 162 170 158" stroke={P_DARK} strokeWidth="17" fill="none" strokeLinecap="round" />
    </>
  ),
  body: (idle) => (
    <>
      <ellipse cx="100" cy="186" rx="48" ry="38" fill={P_FUR} />
      <ellipse cx="100" cy="197" rx="27" ry="22" fill={P_CREAM} />
      <ellipse cx="80" cy="220" rx="14" ry="8" fill={P_CREAM} />
      <ellipse cx="120" cy="220" rx="14" ry="8" fill={P_CREAM} />
      <path d="M76 219 L76 224 M84 219 L84 224 M116 219 L116 224 M124 219 L124 224" stroke={P_DARK} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="64" y="148" width="72" height="9" rx="4.5" fill="#2EC4B6" />
      <circle cx="100" cy="165" r="11.5" fill="#FFD23F" stroke="#E0A800" strokeWidth="2" />
      {/* "KI" drawn as strokes */}
      <path d="M91 160.5 V169.5 M91 165 L96 160.5 M91.8 164.4 L96 169.5 M99.5 160.5 V169.5" stroke="#5A3E00" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <Cursor x={102.5} y={168} w={5} h={1.8} fill="#5A3E00" idle={idle} />
    </>
  ),
  earL: peachEar,
  earR: <g transform={MIRROR}>{peachEar}</g>,
  head: (
    <>
      <ellipse cx="100" cy="96" rx="66" ry="56" fill={P_FUR} />
      <ellipse cx="84" cy="66" rx="30" ry="14" fill="#FFC890" opacity="0.8" />
      <path d="M100 41 L100 53 M86 44 L89 55 M114 44 L111 55" stroke={P_DARK} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="100" cy="121" rx="25" ry="16" fill={P_CREAM} />
    </>
  ),
  eye: ([cx, cy], [lx, ly]) => (
    <>
      <ellipse cx={cx + lx * 0.4} cy={cy + ly * 0.4} rx="12.5" ry="14.5" fill={P_INK} />
      <circle cx={cx + lx - 4} cy={cy + ly - 5} r="4.4" fill="#fff" />
      <circle cx={cx + lx + 3.5} cy={cy + ly + 4.5} r="2" fill="#fff" />
    </>
  ),
  noseAndWhiskers: (
    <>
      <path d="M94 110 Q100 106 106 110 L100 116 Z" fill="#FF7F9C" />
      <g stroke="#C9773A" strokeWidth="1.6" opacity="0.7" strokeLinecap="round">
        <line x1="74" y1="118" x2="42" y2="112" />
        <line x1="74" y1="123" x2="42" y2="127" />
        <line x1="126" y1="118" x2="158" y2="112" />
        <line x1="126" y1="123" x2="158" y2="127" />
      </g>
    </>
  ),
};

/* Calico: slender, outlined, with a dotted neckerchief. */
const C_WHITE = "#FFFDF8", C_ORANGE = "#F2994A", C_GREY = "#4A4552", C_INK = "#3B2F2A";
const outline = { stroke: C_INK, strokeWidth: 2.5, strokeLinejoin: "round" as const };
const calicoHead =
  "M42 100 C42 66 68 50 100 50 C132 50 158 66 158 100 C158 112 155 120 151 126 L157 133 L144 134 C132 146 116 150 100 150 C84 150 68 146 56 134 L43 133 L49 126 C45 120 42 112 42 100 Z";
const calico: Design = {
  ink: C_INK, brow: C_INK, mouthFill: "#6B2E2E", tongue: "#FF8FA3",
  eyes: [[78, 98], [122, 98]], eyeR: [14.5, 10.5], lookMax: [3.5, 2], lid: [C_ORANGE, C_WHITE],
  mouth: [100, 124], cheeks: [[63, 120], [137, 120]], cheekColor: "#F7A8B8", cheekBase: 0,
  extra: [162, 46], extraColor: "#E8554A", tailOrigin: [1, 1],
  tail: (
    <>
      <path d="M66 208 C24 206 16 160 34 136 C42 126 54 128 52 140" stroke={C_INK} strokeWidth="15" fill="none" strokeLinecap="round" />
      <path d="M66 208 C24 206 16 160 34 136 C42 126 54 128 52 140" stroke={C_WHITE} strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M34 136 C42 126 54 128 52 140" stroke={C_ORANGE} strokeWidth="10" fill="none" strokeLinecap="round" />
    </>
  ),
  body: () => (
    <>
      <path d="M62 222 C56 186 68 152 100 150 C132 152 144 186 138 222 Z" fill={C_WHITE} />
      <path d="M70 200 C68 180 76 166 90 166 C94 180 88 200 76 206 Z" fill={C_ORANGE} />
      <path d="M118 190 C128 184 136 192 137 206 C130 212 120 208 118 190 Z" fill={C_GREY} />
      <path d="M62 222 C56 186 68 152 100 150 C132 152 144 186 138 222 Z" fill="none" {...outline} />
      <rect x="80" y="184" width="17" height="38" rx="8.5" fill={C_WHITE} {...outline} />
      <rect x="103" y="184" width="17" height="38" rx="8.5" fill={C_WHITE} {...outline} />
      <path d="M86 216 L86 221 M91 216 L91 221 M109 216 L109 221 M114 216 L114 221" stroke={C_INK} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M68 150 Q100 162 132 150 L100 188 Z" fill="#FF6F61" {...outline} />
      <circle cx="94" cy="166" r="2.4" fill="#fff" />
      <circle cx="107" cy="170" r="2.4" fill="#fff" />
      <circle cx="100" cy="178" r="2" fill="#fff" />
      <circle cx="100" cy="154" r="5.5" fill="#E8554A" {...outline} strokeWidth={2} />
    </>
  ),
  earL: (
    <>
      <path d="M48 86 L54 22 L94 58 Z" fill={C_ORANGE} {...outline} />
      <path d="M57 74 L60 38 L84 59 Z" fill="#F7A8B8" />
    </>
  ),
  earR: (
    <g transform={MIRROR}>
      <path d="M48 86 L54 22 L94 58 Z" fill={C_GREY} {...outline} />
      <path d="M57 74 L60 38 L84 59 Z" fill="#C98C9A" />
    </g>
  ),
  head: (
    <>
      <path d={calicoHead} fill={C_WHITE} />
      <path d="M50 90 C49 68 64 57 86 60 C92 74 90 96 77 106 C63 108 52 102 50 90 Z" fill={C_ORANGE} />
      <path d="M112 54 C132 52 150 62 154 82 C140 85 120 77 112 54 Z" fill={C_GREY} />
      <path d={calicoHead} fill="none" {...outline} />
    </>
  ),
  eye: ([cx, cy], [lx, ly]) => (
    <>
      <path
        d={`M${cx - 13} ${cy} C${cx - 8} ${cy - 11} ${cx + 8} ${cy - 11} ${cx + 13} ${cy} C${cx + 8} ${cy + 11} ${cx - 8} ${cy + 11} ${cx - 13} ${cy} Z`}
        fill="#fff"
        stroke={C_INK}
        strokeWidth="2"
      />
      <circle cx={cx + lx} cy={cy + ly} r="6.5" fill="#47B36B" />
      <ellipse cx={cx + lx} cy={cy + ly} rx="2.6" ry="5" fill={C_INK} />
      <circle cx={cx + lx - 2.2} cy={cy + ly - 2.8} r="1.8" fill="#fff" />
    </>
  ),
  noseAndWhiskers: (
    <>
      <path d="M95 114 L105 114 L100 120 Z" fill="#F07C98" stroke={C_INK} strokeWidth="1.5" strokeLinejoin="round" />
      <g stroke={C_INK} strokeWidth="1.6" opacity="0.55" strokeLinecap="round">
        <line x1="72" y1="120" x2="30" y2="112" />
        <line x1="72" y1="125" x2="30" y2="131" />
        <line x1="128" y1="120" x2="170" y2="112" />
        <line x1="128" y1="125" x2="170" y2="131" />
      </g>
    </>
  ),
};

/* Lavender: huge eyes, a cowlick and a >_ screen badge. */
const L_FUR = "#B8A5F0", L_DARK = "#8F78DE", L_LIGHT = "#EEE8FF", L_PINK = "#FF9EC4", L_INK = "#2E2348";
const lavenderEar = (
  <>
    <path d="M44 80 C38 50 48 36 61 40 C72 44 82 54 90 64 Z" fill={L_FUR} />
    <path d="M53 70 C50 53 55 46 62 48 C69 51 75 57 80 63 Z" fill={L_PINK} />
  </>
);
const lavenderTuft = <path d="M40 104 L26 111 L39 116 L28 125 L46 122 Z" fill={L_FUR} />;
const lavender: Design = {
  ink: L_INK, brow: "#6E58C2", mouthFill: "#4A2A5E", tongue: "#FF8FB8",
  eyes: [[72, 97], [128, 97]], eyeR: [21.5, 21.5], lookMax: [4.5, 4], lid: [L_FUR, L_FUR],
  mouth: [100, 121], cheeks: [[55, 122], [145, 122]], cheekColor: L_PINK, cheekBase: 0.35,
  extra: [164, 44], extraColor: "#6E58C2", tailOrigin: [0, 1],
  tail: (
    <>
      <path d="M146 206 C188 204 196 164 176 140" stroke={L_DARK} strokeWidth="25" fill="none" strokeLinecap="round" />
      <path d="M146 206 C188 204 196 164 176 140" stroke={L_FUR} strokeWidth="18" fill="none" strokeLinecap="round" />
      <path d="M185 162 C183 152 181 146 176 140" stroke={L_LIGHT} strokeWidth="9" fill="none" strokeLinecap="round" />
    </>
  ),
  body: (idle) => (
    <>
      <path d="M54 222 C48 182 70 146 100 146 C130 146 152 182 146 222 Z" fill={L_FUR} />
      <ellipse cx="100" cy="200" rx="31" ry="23" fill={L_LIGHT} />
      <ellipse cx="80" cy="220" rx="15" ry="9" fill={L_LIGHT} />
      <ellipse cx="120" cy="220" rx="15" ry="9" fill={L_LIGHT} />
      <path d="M75 218 L75 224 M85 218 L85 224 M115 218 L115 224 M125 218 L125 224" stroke={L_DARK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M72 150 Q100 166 128 150" stroke={L_INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="83" y="160" width="34" height="23" rx="6" fill={L_INK} />
      {/* ">" drawn as a stroke */}
      <path d="M89.5 167 L95.5 171.5 L89.5 176" stroke="#5EF2B5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Cursor x={99} y={173.5} w={8} h={2.6} fill="#5EF2B5" idle={idle} />
    </>
  ),
  earL: lavenderEar,
  earR: <g transform={MIRROR}>{lavenderEar}</g>,
  head: (
    <>
      {lavenderTuft}
      <g transform={MIRROR}>{lavenderTuft}</g>
      <path d="M88 54 C83 38 96 30 101 42 C106 31 121 36 113 54 Z" fill={L_FUR} />
      <ellipse cx="100" cy="98" rx="64" ry="52" fill={L_FUR} />
      <ellipse cx="100" cy="121" rx="36" ry="23" fill={L_LIGHT} />
    </>
  ),
  eye: ([cx, cy], [lx, ly]) => (
    <>
      <circle cx={cx} cy={cy} r="20" fill="#fff" stroke={L_INK} strokeWidth="2.5" />
      <circle cx={cx + lx} cy={cy + ly} r="15" fill="#FFC93C" />
      <circle cx={cx + lx} cy={cy + ly} r="9" fill={L_INK} />
      <circle cx={cx + lx - 5} cy={cy + ly - 6} r="4.5" fill="#fff" />
      <circle cx={cx + lx + 5} cy={cy + ly + 5} r="2" fill="#fff" />
    </>
  ),
  noseAndWhiskers: (
    <>
      <path d="M95 111 Q100 107 105 111 Q100 118 95 111 Z" fill={L_PINK} />
      <g stroke={L_DARK} strokeWidth="1.8" fill="none" strokeLinecap="round">
        <path d="M66 120 Q52 115 40 118" />
        <path d="M66 126 Q53 127 42 132" />
        <path d="M134 120 Q148 115 160 118" />
        <path d="M134 126 Q147 127 158 132" />
      </g>
    </>
  ),
};

const DESIGNS: Readonly<Record<CatId, Design>> = { peach, calico, lavender };

/* The mood parts, shared by every cat. */
const TILT: Readonly<Record<Mood, { r: number; y: number }>> = {
  curious: { r: 3, y: 0 },
  thinking: { r: -8, y: 0 },
  confused: { r: 10, y: 0 },
  happy: { r: 0, y: -3 },
  proud: { r: -5, y: -5 },
  sleepy: { r: 7, y: 6 },
};
const EAR_L: Readonly<Record<Mood, number>> = { curious: 0, thinking: -4, confused: -20, happy: 4, proud: 0, sleepy: -18 };
const EAR_R: Readonly<Record<Mood, number>> = { curious: 0, thinking: 4, confused: 6, happy: -4, proud: 0, sleepy: 18 };
/** The moods with open, round eyes: only these blink. */
const OPEN_EYES: ReadonlySet<Mood> = new Set<Mood>(["curious", "thinking", "confused"]);

function lidPath([cx, cy]: Pt, [rx, ry]: Pt, f: number) {
  const y0 = cy - ry + 2 * ry * f;
  const w = rx * Math.sqrt(Math.max(0, 1 - ((y0 - cy) / ry) ** 2));
  return { d: `M${cx - w} ${y0} A${rx} ${ry} 0 ${f > 0.5 ? 1 : 0} 1 ${cx + w} ${y0} Z`, y0, w };
}

function Eyes({ d, mood, blink, pointer: given }: { d: Design; mood: Mood; blink: boolean; pointer?: Pt | LookSource }) {
  const pointer = useLook(given);
  const w = Math.min(d.eyeR[0], 15);
  const state = blink ? "closed" : "open";
  if (mood === "happy" || mood === "sleepy") {
    const curve = mood === "happy" ? (cx: number, cy: number) => `M${cx - w} ${cy + 4} Q${cx} ${cy - w} ${cx + w} ${cy + 4}` : (cx: number, cy: number) => `M${cx - w} ${cy} Q${cx} ${cy + w * 0.75} ${cx + w} ${cy}`;
    return (
      <g data-part="eyes" data-blink={state}>
        {d.eyes.map(([cx, cy]) => (
          <path key={cx} d={curve(cx, cy)} stroke={d.ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
        ))}
      </g>
    );
  }
  // `pointer` (each part -1 to 1) turns the open eyes towards the pointer; thinking and proud keep their own look.
  const look: Pt =
    mood === "thinking" ? [-d.lookMax[0] * 0.8, -d.lookMax[1]] : mood === "proud" ? [0, 1] : pointer ? [pointer[0] * d.lookMax[0], pointer[1] * d.lookMax[1]] : [0, 0];
  return (
    <g data-part="eyes" data-blink={state}>
      {d.eyes.map((c, i) => {
        const small = mood === "confused" && i === 0;
        const lid = mood === "proud" ? lidPath(c, [d.eyeR[0] + 1.5, d.eyeR[1] + 1.5], 0.55) : undefined;
        return (
          <g key={c[0]} transform={small ? `translate(${c[0]} ${c[1]}) scale(0.78) translate(${-c[0]} ${-c[1]})` : undefined}>
            {d.eye(c, look)}
            {lid && (
              <>
                <path d={lid.d} fill={d.lid[i]} />
                <line x1={c[0] - lid.w} y1={lid.y0} x2={c[0] + lid.w} y2={lid.y0} stroke={d.ink} strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}
            {OPEN_EYES.has(mood) && (
              <motion.ellipse
                cx={c[0]}
                cy={c[1]}
                rx={d.eyeR[0] + 1.5}
                ry={d.eyeR[1] + 1.5}
                fill={d.lid[i]}
                style={{ originY: 0 }}
                initial={false}
                animate={{ scaleY: blink ? 1 : 0 }}
                transition={{ duration: 0.07 }}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

function Brows({ d, mood }: { d: Design; mood: Mood }) {
  const arc = ([cx, cy]: Pt, lift: number) => {
    const by = cy - d.eyeR[1] - 8 - lift;
    return <path d={`M${cx - 10} ${by + 2} Q${cx} ${by - 6} ${cx + 10} ${by + 2}`} stroke={d.brow} strokeWidth="3.5" fill="none" strokeLinecap="round" />;
  };
  const flat = ([cx, cy]: Pt, slope: number) => {
    const by = cy - d.eyeR[1] - 7;
    return <path d={`M${cx - 10} ${by - slope} L${cx + 10} ${by + slope}`} stroke={d.brow} strokeWidth="3.5" strokeLinecap="round" />;
  };
  const [l, r] = d.eyes;
  switch (mood) {
    case "curious":
      return <>{arc(l, 3)}{arc(r, 3)}</>;
    case "thinking":
      return <>{arc(l, 6)}{flat(r, 0)}</>;
    case "confused":
      return <>{arc(l, 7)}{flat(r, -3)}</>;
    case "proud":
      return <>{arc(l, 1)}{arc(r, 1)}</>;
    default:
      return null;
  }
}

function Mouth({ d, mood }: { d: Design; mood: Mood }) {
  const [x, y] = d.mouth;
  const line = { stroke: d.ink, strokeWidth: 2.6, fill: "none", strokeLinecap: "round" as const };
  switch (mood) {
    case "curious":
      return <path d={`M${x - 10} ${y} Q${x - 5} ${y + 6} ${x} ${y} Q${x + 5} ${y + 6} ${x + 10} ${y}`} {...line} />;
    case "thinking":
      return <circle cx={x + 6} cy={y + 4} r="3.6" fill={d.mouthFill} />;
    case "confused":
      return <path d={`M${x - 12} ${y + 5} Q${x - 6} ${y - 1} ${x} ${y + 5} Q${x + 6} ${y + 11} ${x + 12} ${y + 5}`} {...line} />;
    case "happy":
      return (
        <>
          <path d={`M${x - 13} ${y} Q${x} ${y + 23} ${x + 13} ${y} Z`} fill={d.mouthFill} />
          <ellipse cx={x} cy={y + 10} rx="6" ry="3.6" fill={d.tongue} />
        </>
      );
    case "proud":
      return <path d={`M${x - 11} ${y + 2} Q${x + 2} ${y + 10} ${x + 13} ${y - 3}`} {...line} />;
    case "sleepy":
      return <path d={`M${x - 7} ${y} Q${x - 3.5} ${y + 4} ${x} ${y} Q${x + 3.5} ${y + 4} ${x + 7} ${y}`} {...line} />;
  }
}

const HEART = "M0 3 C0 -1 5 -2 6 2 C7 -2 12 -1 12 3 C12 7 6 10 6 13 C6 10 0 7 0 3 Z";
/** A "z" of height `s`, drawn from its top left corner. */
const zee = (s: number) => `M0 0 H${s * 0.8} L0 ${s} H${s * 0.8}`;
/** A "?" around its own centre. */
const QUESTION = "M-7 -10 C-7 -19 8 -19 8 -10 C8 -4 1 -3 1 4";

/** The little signs around her head: z, ?, thought dots, hearts, a sparkle. Drawings, not words. */
function Extras({ d, mood, idle }: { d: Design; mood: Mood; idle: boolean }) {
  const [ex, ey] = d.extra;
  const loop = (duration: number, delay = 0) => (idle ? { repeat: Infinity, duration, delay, ease: "easeInOut" as const } : { duration: 0 });
  switch (mood) {
    case "sleepy":
      return (
        <>
          {[0, 1, 2].map((i) => (
            // The place across her head is a static transform; only y and opacity are animated, so the
            // looping transition never slides the sign in from the left edge.
            <g key={i} transform={`translate(${ex - 10 + i * 10} 0)`}>
              <motion.path
                d={zee(9 + i * 3)}
                stroke={d.extraColor}
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                initial={idle ? undefined : false}
                animate={idle ? { y: [ey + 6, ey - 26 - i * 6], opacity: [0, 1, 0] } : { y: ey - 10 - i * 12, opacity: 0.85 }}
                transition={loop(2.6, i * 0.8)}
              />
            </g>
          ))}
        </>
      );
    case "confused":
      return (
        // Static place across her head, as for the "z" signs: the loop moves only y and rotate.
        <g transform={`translate(${ex + 4} 0)`}>
          <motion.g
            stroke={d.extraColor}
            fill="none"
            strokeWidth="4.5"
            strokeLinecap="round"
            initial={idle ? undefined : false}
            animate={idle ? { y: [ey - 8, ey - 15, ey - 8], rotate: [0, 10, 0] } : { y: ey - 8 }}
            transition={loop(1.3)}
          >
            <path d={QUESTION} />
            <circle cx="1" cy="11" r="1.2" />
          </motion.g>
        </g>
      );
    case "thinking":
      return (
        <>
          {([[0, 10, 3], [9, 0, 4.5], [20, -12, 6.5]] as const).map(([dx, dy, r], i) => (
            <motion.circle
              key={i}
              cx={ex - 10 + dx}
              cy={ey + dy}
              r={r}
              fill={d.extraColor}
              initial={idle ? undefined : false}
              animate={{ opacity: idle ? [0.25, 0.9, 0.25] : 0.7 }}
              transition={loop(1.5, i * 0.25)}
            />
          ))}
        </>
      );
    case "happy":
      return (
        <>
          {[0, 1].map((i) => (
            <motion.path
              key={i}
              d={HEART}
              fill="#FF7A9A"
              initial={idle ? undefined : false}
              animate={
                idle
                  ? { x: [ex - 6 + i * 16, ex - 2 + i * 16], y: [ey + 8, ey - 22], opacity: [0, 1, 0] }
                  : { x: ex - 6 + i * 16, y: ey - 6 * i, opacity: 0.9 }
              }
              transition={loop(1.8, i * 0.9)}
            />
          ))}
        </>
      );
    case "proud":
      return (
        <motion.g
          stroke={d.extraColor}
          strokeWidth="3"
          strokeLinecap="round"
          initial={idle ? undefined : false}
          animate={{ opacity: idle ? [0.3, 1, 0.3] : 1 }}
          transition={loop(1.6)}
        >
          <line x1={ex - 4} y1={ey + 2} x2={ex + 4} y2={ey - 8} />
          <line x1={ex + 6} y1={ey + 10} x2={ex + 18} y2={ey + 6} />
          <line x1={ex - 14} y1={ey - 4} x2={ex - 14} y2={ey - 16} />
        </motion.g>
      );
    default:
      return null;
  }
}

/** One drawing of one cat in one mood. `idle` runs her idle life; without it nothing moves. */
function Drawing({ cat, mood, idle, blink, pointer }: { cat: CatId; mood: Mood; idle: boolean; blink: boolean; pointer?: Pt | LookSource }) {
  const d = DESIGNS[cat];
  const tilt = TILT[mood];
  const rep = (duration: number) => (idle ? { repeat: Infinity, duration, ease: "easeInOut" as const } : { duration: 0 });
  const tail = mood === "happy" ? [0, 14, -8, 14, 0] : mood === "sleepy" ? [0, 3, 0] : [0, 9, -4, 0];
  const twitching = idle && mood !== "sleepy";
  const twitch = (side: 1 | -1, duration: number) => ({
    animate: { rotate: twitching ? [0, 0, 10 * side, 0] : 0 },
    transition: twitching ? { repeat: Infinity, duration, times: [0, 0.86, 0.92, 1] } : { duration: 0 },
  });
  const cheek = mood === "happy" || mood === "proud" ? 0.7 : d.cheekBase;
  const spring = idle ? { type: "spring" as const, stiffness: 140, damping: 11 } : { duration: 0 };
  const breath = mood === "sleepy" ? 4.2 : 3;
  return (
    <svg viewBox="0 0 200 230" width="100%" height="100%" aria-hidden="true" focusable="false" overflow="visible">
      <ellipse cx="100" cy="224" rx="60" ry="6" fill="#000" opacity="0.1" />
      <motion.g
        data-part="tail"
        style={{ originX: d.tailOrigin[0], originY: d.tailOrigin[1] }}
        initial={idle ? undefined : false}
        animate={{ rotate: idle ? tail : 0 }}
        transition={rep(mood === "happy" ? 0.9 : mood === "sleepy" ? 4 : 2.6)}
      >
        {d.tail}
      </motion.g>
      <motion.g
        data-part="body"
        style={{ originY: 1 }}
        initial={idle ? undefined : false}
        animate={{ scaleY: idle ? [1, 1.03, 1] : 1, scaleX: mood === "proud" ? 1.03 : 1 }}
        transition={{ scaleY: rep(breath), scaleX: spring }}
      >
        {d.body(idle)}
      </motion.g>
      <motion.g
        data-part="head"
        style={{ originX: 0.5, originY: 0.9 }}
        initial={false}
        animate={{ rotate: tilt.r, y: tilt.y }}
        transition={spring}
      >
        <motion.g initial={idle ? undefined : false} animate={{ y: idle ? [0, 1.6, 0] : 0 }} transition={rep(breath)}>
          <motion.g style={{ originX: 0.85, originY: 1 }} initial={false} animate={{ rotate: EAR_L[mood] }} transition={spring}>
            <motion.g style={{ originX: 0.85, originY: 1 }} initial={idle ? undefined : false} {...twitch(-1, 4.6)}>
              {d.earL}
            </motion.g>
          </motion.g>
          <motion.g style={{ originX: 0.15, originY: 1 }} initial={false} animate={{ rotate: EAR_R[mood] }} transition={spring}>
            <motion.g style={{ originX: 0.15, originY: 1 }} initial={idle ? undefined : false} {...twitch(1, 5.3)}>
              {d.earR}
            </motion.g>
          </motion.g>
          {d.head}
          <g data-part="face">
            {d.cheeks.map(([cx, cy]) => (
              <ellipse key={cx} cx={cx} cy={cy} rx="9" ry="7" fill={d.cheekColor} opacity={cheek} />
            ))}
            <motion.g
              key={mood}
              style={{ originX: 0.5, originY: 0.5 }}
              initial={idle ? { scale: 0.9 } : false}
              animate={{ scale: 1 }}
              transition={spring}
            >
              <Eyes d={d} mood={mood} blink={blink} pointer={pointer} />
              <Brows d={d} mood={mood} />
            </motion.g>
            {d.noseAndWhiskers}
            <Mouth d={d} mood={mood} />
          </g>
          <Extras d={d} mood={mood} idle={idle} />
        </motion.g>
      </motion.g>
    </svg>
  );
}

/** Blinks every 2.2 to 5.2 seconds, the eyes closed for 130 ms, while `active`. */
function useBlink(active: boolean): boolean {
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (!active) return;
    let next: ReturnType<typeof setTimeout> | undefined;
    let reopen: ReturnType<typeof setTimeout> | undefined;
    const loop = () => {
      next = setTimeout(() => {
        setBlink(true);
        reopen = setTimeout(() => setBlink(false), 130);
        loop();
      }, 2200 + Math.random() * 3000);
    };
    loop();
    return () => {
      clearTimeout(next);
      clearTimeout(reopen);
      setBlink(false);
    };
  }, [active]);
  return blink;
}

const LOOK = `
.kt-kitty { display: inline-grid; box-sizing: border-box; width: 100%; aspect-ratio: 200 / 230; }
.kt-kitty-layer { grid-area: 1 / 1; display: block; width: 100%; height: 100%; }
.kt-kitty-layer > svg { display: block; overflow: visible; }
`;

/** KI-tty, `cat` in `mood`. Outside calm mode she is alive; in calm mode she is still and a change fades. */
/**
 * False while she is out of view (scrolled away, the tab hidden): her endless loops then stop (P7), so a hidden cat
 * costs no frames. Without IntersectionObserver (old browsers, tests) she counts as seen.
 */
function useSeen(ref: { readonly current: Element | null }): boolean {
  const [inView, setInView] = useState(true);
  const [shown, setShown] = useState(() => typeof document === "undefined" || document.visibilityState !== "hidden");
  useEffect(() => {
    const el = ref.current;
    const onVis = () => setShown(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", onVis);
    let io: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((list) => {
        const last = list[list.length - 1];
        if (last) setInView(last.isIntersecting);
      });
      io.observe(el);
    }
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, [ref]);
  return inView && shown;
}

export function KiTty({ cat, mood, look }: { cat: CatId; mood: Mood; look?: Pt | LookSource }) {
  const { calm } = useCalmMode();
  const box = useRef<HTMLSpanElement>(null);
  const seen = useSeen(box);
  const blink = useBlink(!calm && seen && OPEN_EYES.has(mood));
  return (
    <span ref={box} role="img" aria-label={APP_NAME} className="kt-kitty" data-cat={cat} data-mood={mood}>
      <style href="ki-tty-kitty" precedence="default">
        {LOOK}
      </style>
      {calm ? (
        <AnimatePresence initial={false}>
          <motion.span
            key={`${cat}-${mood}`}
            className="kt-kitty-layer"
            data-layer=""
            data-mood={mood}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "tween", ease: "easeOut", duration: 0.3 }}
          >
            <Drawing cat={cat} mood={mood} idle={false} blink={false} />
          </motion.span>
        </AnimatePresence>
      ) : (
        <span className="kt-kitty-layer" data-layer="" data-mood={mood}>
          <Drawing cat={cat} mood={mood} idle={seen} blink={blink} pointer={look} />
        </span>
      )}
    </span>
  );
}
