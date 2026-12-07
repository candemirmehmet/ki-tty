// The routines and their pictures. Every scene is one SVG (viewBox 0 0 240 150): a backdrop, then one
// layer per step in the order the steps ran, so a step done too late lands visibly on top of the others.
import type { ReactNode } from "react";
import type { Bi, Who } from "../../kit/index.ts";
import { T } from "./text.ts";

export type Box = readonly [x: number, y: number, w: number, h: number];

export interface StepDef {
  readonly id: string;
  readonly label: Bi;
  /** What KI-tty says when the step goes as planned. */
  readonly say: Bi;
  /** Steps that must have run before; each with its own line for when it has not. */
  readonly needs?: Readonly<Record<string, Bi>>;
  /** Steps that must not have run yet; each with its own line for when one has. */
  readonly late?: Readonly<Record<string, Bi>>;
  /** A need counts only if it went as planned (the cat finds an empty bowl after a failed spoonful). */
  readonly needsOk?: boolean;
  /** The card picture: a crop of the layer, unless `icon` draws its own. */
  readonly box: Box;
  readonly icon?: { readonly box: Box; readonly pic: ReactNode };
  /** `miss` is the need or late step that went wrong; `n` counts repeats (only for the repeat target). */
  readonly draw: (ok: boolean, n: number, miss?: string) => ReactNode;
}

export interface Routine {
  readonly id: string;
  readonly title: Bi;
  readonly intro: Bi;
  readonly done: Bi;
  readonly who?: Who;
  readonly backdrop: ReactNode;
  readonly steps: readonly StepDef[];
  /** The step the "3 mal" card is for, in Steiler. */
  readonly repeat?: { readonly target: string; readonly goal: Bi };
  /** Steps from other routines that clearly do not belong here: [routine id, step id]. */
  readonly odd: readonly (readonly [string, string])[];
}

// Small shapes used in several scenes.
const drop = (x: number, y: number, key?: string | number) => (
  <path key={key} d={`M${x} ${y} q6 8 0 11 q-6 -3 0 -11 Z`} fill="#4FA3E0" stroke="#2b6ca3" strokeWidth="1" />
);
const steam = (x: number, y: number, key?: string | number) => (
  <path key={key} d={`M${x} ${y} q-6 -6 0 -12 q6 -6 0 -12`} fill="none" stroke="#b8c4d2" strokeWidth="3" strokeLinecap="round" />
);
const sparkle = (x: number, y: number, key?: string | number) => (
  <path key={key} d={`M${x} ${y - 8} Q${x} ${y} ${x + 8} ${y} Q${x} ${y} ${x} ${y + 8} Q${x} ${y} ${x - 8} ${y} Q${x} ${y} ${x} ${y - 8} Z`} fill="#FFD43B" stroke="#F4B942" strokeWidth="1" />
);
const TABLE = (
  <g>
    <rect x="0" y="120" width="240" height="30" fill="#E8C9A0" />
    <rect x="0" y="117" width="240" height="4" fill="#D4A373" />
  </g>
);

// ---------- Sandwich ----------
const PLATE = (
  <g>
    <ellipse cx="120" cy="118" rx="72" ry="13" fill="#fff" stroke="#c9d3df" strokeWidth="3" />
    <ellipse cx="120" cy="116" rx="50" ry="7" fill="none" stroke="#e3e9f0" strokeWidth="2" />
  </g>
);
const BREAD = (
  <g>
    <rect x="72" y="96" width="96" height="20" rx="9" fill="#E9B872" stroke="#B9803F" strokeWidth="3" />
    <rect x="78" y="100" width="84" height="10" rx="5" fill="#F7DCA8" />
  </g>
);
const CHEESE = (
  <g>
    <rect x="80" y="77" width="40" height="13" rx="2" fill="#FFC93C" stroke="#E09F1F" strokeWidth="2" />
    <circle cx="90" cy="83" r="2.5" fill="#E09F1F" />
    <circle cx="108" cy="85" r="2" fill="#E09F1F" />
  </g>
);
const slice = (cx: number) => (
  <g key={cx}>
    <circle cx={cx} cy="82" r="9" fill="#F25F5C" stroke="#C0392B" strokeWidth="2" />
    <circle cx={cx - 3} cy="80" r="1.6" fill="#FFE3B3" />
    <circle cx={cx + 3} cy="84" r="1.6" fill="#FFE3B3" />
  </g>
);
const TOMATO = (
  <g>
    {slice(136)}
    {slice(156)}
  </g>
);

export const SANDWICH: Routine = {
  id: "sandwich",
  title: T.sandwich.title,
  intro: T.intro,
  done: T.sandwichDone,
  who: "babaanne",
  backdrop: TABLE,
  odd: [],
  steps: [
    { id: "plate", ...T.sandwich.plate, box: [44, 100, 152, 34], draw: () => PLATE },
    { id: "bread", ...T.sandwich.bread, box: [66, 90, 108, 30], draw: () => BREAD },
    {
      id: "butter",
      ...T.sandwich.butter,
      box: [74, 86, 92, 16],
      icon: {
        box: [80, 72, 110, 34],
        pic: (
          <g>
            <rect x="84" y="78" width="40" height="22" rx="4" fill="#FFE066" stroke="#E8B923" strokeWidth="3" />
            <rect x="128" y="86" width="40" height="6" rx="3" fill="#c9d3df" stroke="#8a97a8" />
            <rect x="164" y="83" width="22" height="12" rx="5" fill="#6C7BD9" />
          </g>
        ),
      },
      draw: (ok, _n, miss) =>
        ok ? (
          <rect x="76" y="90" width="88" height="8" rx="4" fill="#FFE066" stroke="#E8B923" strokeWidth="2" />
        ) : miss === "bread" ? (
          <g>
            <ellipse cx="184" cy="124" rx="24" ry="5" fill="#FFE066" stroke="#E8B923" strokeWidth="2" />
            <ellipse cx="204" cy="120" rx="8" ry="3" fill="#FFE066" />
          </g>
        ) : (
          <rect x="76" y="74" width="92" height="12" rx="6" fill="#FFE066" stroke="#E8B923" strokeWidth="2" opacity="0.92" />
        ),
    },
    {
      id: "cheese",
      ...T.sandwich.cheese,
      box: [76, 73, 48, 20],
      draw: (ok) => (ok ? CHEESE : <g transform="translate(-58 34) rotate(-24 100 84)">{CHEESE}</g>),
    },
    {
      id: "tomato",
      ...T.sandwich.tomato,
      box: [124, 70, 44, 24],
      draw: (ok) => (ok ? TOMATO : <g transform="translate(56 36)">{TOMATO}</g>),
    },
  ],
};

/** The finished sandwich, for the home tile and the title card. */
export function SandwichSvg({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.5} viewBox="40 66 160 72" aria-hidden="true">
      {PLATE}
      {BREAD}
      <rect x="76" y="90" width="88" height="8" rx="4" fill="#FFE066" stroke="#E8B923" strokeWidth="2" />
      {CHEESE}
      {TOMATO}
    </svg>
  );
}

// ---------- Getting dressed (a teddy) ----------
const TEDDY = (
  <g>
    <circle cx="102" cy="18" r="8" fill="#C68B59" stroke="#8C5A33" strokeWidth="2" />
    <circle cx="138" cy="18" r="8" fill="#C68B59" stroke="#8C5A33" strokeWidth="2" />
    <ellipse cx="94" cy="70" rx="8" ry="16" fill="#C68B59" stroke="#8C5A33" strokeWidth="2" transform="rotate(20 94 70)" />
    <ellipse cx="146" cy="70" rx="8" ry="16" fill="#C68B59" stroke="#8C5A33" strokeWidth="2" transform="rotate(-20 146 70)" />
    <rect x="104" y="90" width="14" height="40" rx="7" fill="#C68B59" stroke="#8C5A33" strokeWidth="2" />
    <rect x="122" y="90" width="14" height="40" rx="7" fill="#C68B59" stroke="#8C5A33" strokeWidth="2" />
    <ellipse cx="120" cy="74" rx="24" ry="24" fill="#C68B59" stroke="#8C5A33" strokeWidth="2" />
    <ellipse cx="120" cy="78" rx="13" ry="13" fill="#E8C09A" />
    <circle cx="120" cy="34" r="20" fill="#C68B59" stroke="#8C5A33" strokeWidth="2" />
    <ellipse cx="120" cy="41" rx="7" ry="5" fill="#E8C09A" />
    <circle cx="113" cy="31" r="2.5" fill="#333" />
    <circle cx="127" cy="31" r="2.5" fill="#333" />
    <circle cx="120" cy="39" r="2.5" fill="#333" />
    <rect x="0" y="136" width="240" height="14" fill="#E8DCCB" />
  </g>
);
const sock = (x: number, y: number) => (
  <g key={x}>
    <rect x={x} y={y} width="14" height="20" rx="5" fill="#F25F5C" stroke="#C0392B" strokeWidth="1.5" />
    <rect x={x} y={y + 4} width="14" height="3" fill="#fff" />
  </g>
);

const DRESS: Routine = {
  id: "dress",
  title: T.dress.title,
  intro: T.dress.intro,
  done: T.dress.done,
  backdrop: TEDDY,
  odd: [
    ["tea", "boil"],
    ["cat", "can"],
    ["seed", "earth"],
  ],
  steps: [
    {
      id: "socks",
      ...T.dress.socks,
      box: [98, 106, 44, 28],
      draw: (ok) => (
        <g>
          {sock(104, ok ? 110 : 120)}
          {sock(122, ok ? 110 : 120)}
        </g>
      ),
    },
    {
      id: "pants",
      ...T.dress.pants,
      box: [96, 78, 48, 48],
      draw: () => <path d="M100 82 H140 V122 H124 V98 H116 V122 H100 Z" fill="#4FA3E0" stroke="#2b6ca3" strokeWidth="2" />,
    },
    {
      id: "shoes",
      ...T.dress.shoes,
      box: [94, 120, 52, 18],
      draw: () => (
        <g>
          <ellipse cx="111" cy="130" rx="12" ry="6" fill="#6B4226" stroke="#3d2414" strokeWidth="2" />
          <ellipse cx="129" cy="130" rx="12" ry="6" fill="#6B4226" stroke="#3d2414" strokeWidth="2" />
        </g>
      ),
    },
    {
      id: "hat",
      ...T.dress.hat,
      box: [94, 2, 52, 36],
      draw: () => (
        <g>
          <path d="M100 30 A20 20 0 0 1 140 30 Z" fill="#7BC86C" stroke="#4f9a42" strokeWidth="2" />
          <rect x="98" y="26" width="44" height="7" rx="3" fill="#5fae52" />
          <circle cx="120" cy="10" r="5" fill="#fff" stroke="#ddd" />
        </g>
      ),
    },
  ],
};

// ---------- Brushing teeth ----------
const GLASS = <path d="M182 90 H214 L210 136 H186 Z" fill="#EAF6FF" stroke="#9AD0F5" strokeWidth="3" />;
const WATER = <path d="M185 104 H211 L209 134 H187 Z" fill="#4FA3E0" opacity="0.85" />;
const BRUSH = (
  <g>
    <rect x="6" y="132" width="62" height="7" rx="3" fill="#6C7BD9" />
    <rect x="64" y="126" width="30" height="8" rx="3" fill="#fff" stroke="#6C7BD9" strokeWidth="2" />
  </g>
);
const PASTE = (
  <g>
    <path d="M66 122 q5 -7 10 0 q5 -7 10 0 q4 -6 8 0" fill="none" stroke="#6FC3E8" strokeWidth="7" strokeLinecap="round" />
    <path d="M66 122 q5 -7 10 0 q5 -7 10 0 q4 -6 8 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </g>
);
const BRUSH_AT_MOUTH = (
  <g transform="rotate(-12 110 72)">
    <rect x="122" y="70" width="70" height="7" rx="3" fill="#6C7BD9" />
    <rect x="96" y="66" width="28" height="11" rx="3" fill="#fff" stroke="#6C7BD9" strokeWidth="2" />
  </g>
);
const FOAM: readonly (readonly [number, number, number])[] = [
  [78, 58, 6],
  [142, 60, 5],
  [92, 96, 5],
  [130, 94, 6],
  [112, 54, 4],
  [66, 78, 5],
  [156, 80, 4],
];
const SPARKLES: readonly (readonly [number, number])[] = [
  [60, 36],
  [160, 36],
  [110, 20],
  [48, 104],
  [172, 104],
];
const scrubPic = (n: number) => (
  <g>
    {FOAM.map(([x, y, r]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#fff" stroke="#cfe8f7" strokeWidth="1.5" />
    ))}
    {BRUSH_AT_MOUTH}
    {SPARKLES.slice(0, Math.min(n, SPARKLES.length)).map(([x, y]) => sparkle(x, y, `${x}${y}`))}
  </g>
);

const TEETH: Routine = {
  id: "teeth",
  title: T.teeth.title,
  intro: T.teeth.intro,
  done: T.teeth.done,
  backdrop: (
    <g>
      <ellipse cx="110" cy="72" rx="60" ry="38" fill="#E36F6F" />
      <ellipse cx="110" cy="72" rx="50" ry="28" fill="#7a1f2b" />
      <ellipse cx="110" cy="90" rx="24" ry="8" fill="#F28B95" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={`t${i}`} x={76 + i * 12} y="46" width="11" height="13" rx="3" fill="#fff" stroke="#e6e6e6" />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={`b${i}`} x={82 + i * 12} y="86" width="11" height="11" rx="3" fill="#fff" stroke="#e6e6e6" />
      ))}
      {GLASS}
      {BRUSH}
    </g>
  ),
  repeat: { target: "scrub", goal: T.teeth.goal },
  odd: [
    ["dress", "shoes"],
    ["seed", "earth"],
    ["cat", "call"],
  ],
  steps: [
    {
      id: "cup",
      ...T.teeth.cup,
      box: [178, 86, 40, 54],
      icon: {
        box: [178, 86, 40, 54],
        pic: (
          <g>
            {GLASS}
            {WATER}
          </g>
        ),
      },
      draw: () => WATER,
    },
    {
      id: "paste",
      ...T.teeth.paste,
      box: [2, 110, 96, 32],
      icon: {
        box: [2, 110, 96, 32],
        pic: (
          <g>
            {BRUSH}
            {PASTE}
          </g>
        ),
      },
      draw: () => PASTE,
    },
    {
      id: "scrub",
      ...T.teeth.scrub,
      box: [56, 14, 140, 92],
      icon: { box: [56, 14, 140, 92], pic: scrubPic(2) },
      draw: (ok, n) => (ok ? scrubPic(n) : BRUSH_AT_MOUTH),
    },
    {
      id: "rinse",
      ...T.teeth.rinse,
      box: [80, 100, 70, 28],
      icon: {
        box: [140, 50, 80, 90],
        pic: (
          <g>
            {GLASS}
            {WATER}
            {drop(158, 66)}
            {drop(172, 56)}
            {drop(186, 66)}
          </g>
        ),
      },
      draw: (ok, _n, miss) =>
        !ok && miss === "cup" ? (
          <g fill="#dcdcdc">
            <circle cx="100" cy="112" r="6" />
            <circle cx="110" cy="108" r="7" />
            <circle cx="120" cy="112" r="6" />
          </g>
        ) : (
          <g>
            {drop(86, 102, 1)}
            {drop(104, 108, 2)}
            {drop(122, 108, 3)}
            {drop(140, 102, 4)}
          </g>
        ),
    },
  ],
};

// ---------- Planting a seed ----------
const POT = (
  <g>
    <path d="M90 90 H150 L143 136 H97 Z" fill="#E07A4F" stroke="#A9502C" strokeWidth="3" />
    <rect x="86" y="80" width="68" height="12" rx="3" fill="#E8895E" stroke="#A9502C" strokeWidth="3" />
  </g>
);
const EARTH = (
  <g>
    <ellipse cx="120" cy="84" rx="31" ry="6" fill="#6B4226" />
    <circle cx="108" cy="82" r="2" fill="#8B5A3C" />
    <circle cx="132" cy="84" r="2" fill="#8B5A3C" />
  </g>
);
const CAN_W = (
  <g>
    <path d="M40 40 H76 V66 H40 Z" fill="#7BC86C" stroke="#4f9a42" strokeWidth="3" />
    <path d="M76 46 L100 34 L103 38 L78 54 Z" fill="#7BC86C" stroke="#4f9a42" strokeWidth="2" />
    <path d="M40 46 Q26 53 40 62" fill="none" stroke="#4f9a42" strokeWidth="3" />
  </g>
);
const SPROUT = (
  <g>
    <path d="M120 84 C120 72 119 64 120 52" stroke="#4f9a42" strokeWidth="4" fill="none" strokeLinecap="round" />
    <ellipse cx="110" cy="56" rx="10" ry="5" fill="#7BC86C" transform="rotate(-25 110 56)" />
    <ellipse cx="130" cy="54" rx="10" ry="5" fill="#7BC86C" transform="rotate(25 130 54)" />
  </g>
);

const SEED: Routine = {
  id: "seed",
  title: T.seed.title,
  intro: T.seed.intro,
  done: T.seed.done,
  who: "mama",
  backdrop: (
    <g>
      <rect x="170" y="8" width="62" height="62" rx="4" fill="#DDF1FF" stroke="#A9C7DF" strokeWidth="4" />
      <path d="M201 8 V70 M170 39 H232" stroke="#A9C7DF" strokeWidth="3" />
      <rect x="0" y="136" width="240" height="14" fill="#D4A373" />
      {POT}
    </g>
  ),
  repeat: { target: "water", goal: T.seed.goal },
  odd: [
    ["teeth", "paste"],
    ["tea", "bag"],
    ["cat", "call"],
  ],
  steps: [
    {
      id: "earth",
      ...T.seed.earth,
      box: [84, 74, 72, 20],
      icon: {
        box: [80, 72, 80, 68],
        pic: (
          <g>
            {POT}
            {EARTH}
          </g>
        ),
      },
      draw: () => EARTH,
    },
    {
      id: "seed",
      ...T.seed.seed,
      box: [100, 76, 40, 18],
      icon: {
        box: [96, 72, 48, 24],
        pic: (
          <g fill="#C9A26B" stroke="#7A5A2E" strokeWidth="1.5">
            <ellipse cx="108" cy="84" rx="6" ry="4" />
            <ellipse cx="122" cy="80" rx="6" ry="4" />
            <ellipse cx="134" cy="87" rx="6" ry="4" />
          </g>
        ),
      },
      draw: (ok) =>
        ok ? (
          <g>
            <ellipse cx="120" cy="85" rx="9" ry="3" fill="#4a2c17" />
            <ellipse cx="120" cy="84" rx="5" ry="3" fill="#C9A26B" stroke="#7A5A2E" strokeWidth="1.5" />
          </g>
        ) : (
          <ellipse cx="120" cy="128" rx="6" ry="4" fill="#C9A26B" stroke="#7A5A2E" strokeWidth="1.5" />
        ),
    },
    {
      id: "water",
      ...T.seed.water,
      box: [34, 28, 92, 56],
      icon: {
        box: [34, 28, 92, 56],
        pic: (
          <g>
            {CAN_W}
            {drop(106, 46, 1)}
            {drop(112, 60, 2)}
          </g>
        ),
      },
      draw: (ok, n, miss) => (
        <g>
          {CAN_W}
          {drop(106, 46, 1)}
          {drop(112, 60, 2)}
          {drop(118, 72, 3)}
          {!ok && miss === "earth" && <path d="M96 112 H144 L142 133 H98 Z" fill="#4FA3E0" opacity="0.85" />}
          {ok && n >= 3 && SPROUT}
        </g>
      ),
    },
    {
      id: "sun",
      ...T.seed.sun,
      box: [178, 16, 46, 46],
      draw: () => (
        <g>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line
                key={i}
                x1={201 + Math.cos(a) * 16}
                y1={39 + Math.sin(a) * 16}
                x2={201 + Math.cos(a) * 22}
                y2={39 + Math.sin(a) * 22}
                stroke="#F4B942"
                strokeWidth="3"
                strokeLinecap="round"
              />
            );
          })}
          <circle cx="201" cy="39" r="13" fill="#FFD43B" stroke="#F4B942" strokeWidth="2" />
        </g>
      ),
    },
  ],
};

// ---------- Making tea ----------
const KETTLE = (
  <g>
    <path d="M30 90 Q48 62 66 90" fill="none" stroke="#6b7a8e" strokeWidth="4" />
    <path d="M22 118 Q20 80 48 80 Q76 80 74 118 Z" fill="#c9d3df" stroke="#8a97a8" strokeWidth="3" />
    <path d="M72 98 L90 84 L93 88 L74 106 Z" fill="#c9d3df" stroke="#8a97a8" strokeWidth="2" />
    <circle cx="48" cy="80" r="3" fill="#6b7a8e" />
  </g>
);
const CUP = (
  <g>
    <ellipse cx="123" cy="122" rx="32" ry="5" fill="#fff" stroke="#6C7BD9" strokeWidth="2" />
    <circle cx="149" cy="103" r="8" fill="none" stroke="#6C7BD9" strokeWidth="3" />
    <path d="M100 92 H146 L142 116 Q123 124 104 116 Z" fill="#fff" stroke="#6C7BD9" strokeWidth="3" />
  </g>
);
const BAG = (
  <g>
    <rect x="112" y="90" width="14" height="10" rx="2" fill="#A0522D" />
    <path d="M124 92 L146 80" stroke="#888" strokeWidth="1.5" />
    <rect x="144" y="72" width="12" height="10" rx="2" fill="#F4B942" />
  </g>
);

const TEA: Routine = {
  id: "tea",
  title: T.tea.title,
  intro: T.tea.intro,
  done: T.tea.done,
  who: "dede",
  backdrop: (
    <g>
      {TABLE}
      {KETTLE}
    </g>
  ),
  odd: [
    ["dress", "socks"],
    ["seed", "earth"],
    ["teeth", "paste"],
  ],
  steps: [
    {
      id: "boil",
      ...T.tea.boil,
      box: [16, 40, 90, 82],
      icon: {
        box: [16, 40, 90, 82],
        pic: (
          <g>
            {KETTLE}
            {steam(94, 80, 1)}
            {steam(102, 76, 2)}
          </g>
        ),
      },
      draw: () => (
        <g>
          {steam(94, 80, 1)}
          {steam(102, 76, 2)}
          <circle cx="36" cy="110" r="3.5" fill="#FF5A4F" />
        </g>
      ),
    },
    { id: "cup", ...T.tea.cup, box: [88, 86, 72, 42], draw: () => CUP },
    {
      id: "bag",
      ...T.tea.bag,
      box: [108, 68, 52, 36],
      draw: (ok) => (ok ? BAG : <g transform="translate(60 26)">{BAG}</g>),
    },
    {
      id: "pour",
      ...T.tea.pour,
      box: [96, 70, 56, 30],
      icon: {
        box: [70, 58, 92, 70],
        pic: (
          <g>
            {CUP}
            <path d="M78 62 Q102 66 114 92" fill="none" stroke="#C77B43" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="123" cy="95" rx="21" ry="4" fill="#A0522D" />
          </g>
        ),
      },
      draw: (ok, _n, miss) =>
        ok ? (
          <g>
            <ellipse cx="123" cy="95" rx="21" ry="4" fill="#A0522D" />
            {steam(116, 86, 1)}
            {steam(130, 84, 2)}
          </g>
        ) : miss === "cup" ? (
          <g>
            <path d="M92 86 Q104 100 110 124" fill="none" stroke="#C77B43" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="124" cy="128" rx="44" ry="6" fill="#C77B43" opacity="0.85" />
          </g>
        ) : (
          <g>
            <ellipse cx="123" cy="95" rx="21" ry="4" fill="#D9A066" />
            <rect x="116" y="88" width="10" height="9" rx="2" fill="#DDF1FF" stroke="#9AD0F5" strokeWidth="1.5" />
          </g>
        ),
    },
  ],
};

// ---------- Feeding the cat ----------
const TIN = (
  <g>
    <rect x="26" y="98" width="30" height="30" rx="4" fill="#9AA9BC" stroke="#6b7a8e" strokeWidth="2" />
    <rect x="26" y="106" width="30" height="12" fill="#F4B942" />
    <ellipse cx="41" cy="98" rx="15" ry="4" fill="#c9d3df" stroke="#6b7a8e" strokeWidth="2" />
  </g>
);
const OPEN_LID = (
  <g>
    <ellipse cx="41" cy="98" rx="13" ry="3" fill="#8B5A3C" />
    <ellipse cx="52" cy="84" rx="15" ry="4" fill="#c9d3df" stroke="#6b7a8e" strokeWidth="2" transform="rotate(-35 52 84)" />
  </g>
);
const BOWL = (
  <g>
    <path d="M92 112 H150 L144 128 H98 Z" fill="#F25F5C" stroke="#C0392B" strokeWidth="3" />
    <ellipse cx="121" cy="112" rx="29" ry="4" fill="#FF8A80" stroke="#C0392B" strokeWidth="2" />
  </g>
);
const catPic = (happy: boolean) => (
  <g>
    <path d="M214 120 Q238 100 226 84" fill="none" stroke="#7d848c" strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="198" cy="112" rx="22" ry="15" fill="#9AA0A8" />
    <path d="M168 88 L170 74 L179 84 Z" fill="#9AA0A8" />
    <path d="M190 88 L188 74 L179 84 Z" fill="#9AA0A8" />
    <circle cx="179" cy="95" r="13" fill="#9AA0A8" />
    {happy ? (
      <g fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round">
        <path d="M171 94 q3 -3 6 0" />
        <path d="M181 94 q3 -3 6 0" />
      </g>
    ) : (
      <g fill="#333">
        <circle cx="174" cy="93" r="2.5" />
        <circle cx="184" cy="93" r="2.5" />
      </g>
    )}
    <circle cx="179" cy="99" r="2" fill="#F28B95" />
    {!happy && (
      <text x="200" y="82" fontSize="22" fontWeight="bold" fill="#6C7BD9">
        ?
      </text>
    )}
  </g>
);

const CAT: Routine = {
  id: "cat",
  title: T.cat.title,
  intro: T.cat.intro,
  done: T.cat.done,
  who: "babaanne",
  backdrop: (
    <g>
      <rect x="0" y="126" width="240" height="24" fill="#E8DCCB" />
      {TIN}
    </g>
  ),
  repeat: { target: "spoon", goal: T.cat.goal },
  odd: [
    ["dress", "hat"],
    ["teeth", "paste"],
    ["tea", "boil"],
  ],
  steps: [
    { id: "bowl", ...T.cat.bowl, box: [88, 104, 66, 28], draw: () => BOWL },
    {
      id: "can",
      ...T.cat.can,
      box: [20, 72, 46, 60],
      icon: {
        box: [20, 72, 50, 60],
        pic: (
          <g>
            {TIN}
            {OPEN_LID}
          </g>
        ),
      },
      draw: () => OPEN_LID,
    },
    {
      id: "spoon",
      ...T.cat.spoon,
      box: [92, 96, 60, 20],
      icon: {
        box: [60, 90, 70, 22],
        pic: (
          <g>
            <ellipse cx="74" cy="100" rx="10" ry="6" fill="#c9d3df" stroke="#8a97a8" strokeWidth="2" />
            <ellipse cx="74" cy="97" rx="7" ry="4" fill="#8B5A3C" />
            <rect x="83" y="98" width="40" height="4" rx="2" fill="#8a97a8" />
          </g>
        ),
      },
      draw: (ok, n, miss) =>
        ok ? (
          n >= 3 ? (
            <g fill="#8B5A3C">
              <ellipse cx="121" cy="108" rx="24" ry="8" />
              <circle cx="110" cy="102" r="6" />
              <circle cx="124" cy="99" r="7" />
              <circle cx="134" cy="103" r="5" />
            </g>
          ) : (
            <ellipse cx="121" cy="109" rx="12" ry="4" fill="#8B5A3C" />
          )
        ) : miss === "can" ? (
          <g>
            <ellipse cx="74" cy="100" rx="7" ry="4" fill="#c9d3df" stroke="#8a97a8" strokeWidth="1.5" />
            <rect x="80" y="98" width="24" height="3" rx="1.5" fill="#8a97a8" />
          </g>
        ) : (
          <g fill="#8B5A3C">
            <ellipse cx="121" cy="134" rx="15" ry="4" />
            <circle cx="102" cy="132" r="2" />
            <circle cx="142" cy="135" r="2.5" />
          </g>
        ),
    },
    {
      id: "call",
      ...T.cat.call,
      needsOk: true,
      box: [160, 66, 80, 64],
      icon: {
        box: [150, 66, 70, 46],
        pic: (
          <g>
            {catPic(true)}
            <path d="M156 84 q-6 8 0 16" fill="none" stroke="#6C7BD9" strokeWidth="3" strokeLinecap="round" />
            <path d="M150 80 q-9 12 0 24" fill="none" stroke="#6C7BD9" strokeWidth="3" strokeLinecap="round" />
          </g>
        ),
      },
      draw: (ok) => catPic(ok),
    },
  ],
};

/** Practice draws from these by index, never the same one twice in a row. */
export const PRACTICE_ROUTINES: readonly Routine[] = [DRESS, TEETH, SEED, TEA, CAT];

export function findStep(routineId: string, stepId: string): StepDef | undefined {
  return PRACTICE_ROUTINES.find((r) => r.id === routineId)?.steps.find((s) => s.id === stepId);
}

// ---------- Extra examples: shorter, KI-tty lays the cards first. Not part of practice. ----------
const COOKIE = (
  <g>
    <circle cx="190" cy="110" r="10" fill="#D9A066" stroke="#A0522D" strokeWidth="2" />
    <circle cx="187" cy="107" r="1.8" fill="#6B4226" />
    <circle cx="193" cy="112" r="1.8" fill="#6B4226" />
    <circle cx="186" cy="114" r="1.6" fill="#6B4226" />
  </g>
);

export const OMA_TEA: Routine = {
  id: "omatea",
  title: T.omaTea.title,
  intro: T.omaTea.intro,
  done: T.omaTea.done,
  who: "babaanne",
  backdrop: (
    <g>
      {TABLE}
      {KETTLE}
      {steam(94, 80, 1)}
    </g>
  ),
  odd: [],
  steps: [
    { id: "cup", ...T.omaTea.cup, box: [88, 86, 72, 42], draw: () => CUP },
    {
      id: "bag",
      ...T.omaTea.bag,
      box: [108, 68, 52, 36],
      draw: (ok) => (ok ? BAG : <g transform="translate(60 26)">{BAG}</g>),
    },
    {
      id: "pour",
      ...T.omaTea.pour,
      box: [96, 70, 56, 30],
      icon: {
        box: [70, 58, 92, 70],
        pic: (
          <g>
            {CUP}
            <path d="M78 62 Q102 66 114 92" fill="none" stroke="#9AD0F5" strokeWidth="4" strokeLinecap="round" />
          </g>
        ),
      },
      draw: (ok) =>
        ok ? (
          <g>
            <ellipse cx="123" cy="95" rx="21" ry="4" fill="#A0522D" />
            {steam(116, 86, 1)}
            {steam(130, 84, 2)}
          </g>
        ) : (
          <g>
            <path d="M92 86 Q104 100 110 124" fill="none" stroke="#9AD0F5" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="124" cy="128" rx="44" ry="6" fill="#9AD0F5" opacity="0.85" />
          </g>
        ),
    },
    { id: "cookie", ...T.omaTea.cookie, box: [176, 96, 28, 28], draw: () => COOKIE },
  ],
};

const FLAKES: readonly (readonly [number, number])[] = [
  [20, 20],
  [52, 46],
  [30, 90],
  [198, 24],
  [214, 70],
  [186, 104],
  [70, 14],
  [170, 50],
];
const SNOWFALL = (
  <g>
    <rect x="0" y="0" width="240" height="150" fill="#EAF4FF" />
    {FLAKES.map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#fff" stroke="#c6dcf2" strokeWidth="1" />
    ))}
    {TEDDY}
    <rect x="0" y="136" width="240" height="14" fill="#fff" />
  </g>
);
const SWEATER = (
  <g>
    <path d="M100 56 Q120 50 140 56 L150 82 L141 86 L139 98 H101 L99 86 L90 82 Z" fill="#F25F5C" stroke="#C0392B" strokeWidth="2" />
    <path d="M104 66 H136 M103 74 H137" stroke="#fff" strokeWidth="2.5" />
  </g>
);

export const SNOW: Routine = {
  id: "snow",
  title: T.snow.title,
  intro: T.snow.intro,
  done: T.snow.done,
  backdrop: SNOWFALL,
  odd: [],
  steps: [
    {
      id: "sweater",
      ...T.snow.sweater,
      box: [86, 48, 68, 54],
      draw: (ok) =>
        ok ? (
          SWEATER
        ) : (
          <g>
            <g transform="translate(120 72) scale(1.08 0.86) translate(-120 -72)">{SWEATER}</g>
            <path d="M86 60 l-6 -4 M154 60 l6 -4 M84 70 l-8 0 M156 70 l8 0" stroke="#C0392B" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ),
    },
    {
      id: "jacket",
      ...T.snow.jacket,
      box: [82, 44, 76, 62],
      draw: () => (
        <g>
          <path d="M96 54 Q120 46 144 54 L156 88 L144 92 L142 102 H98 L96 92 L84 88 Z" fill="#4FA3E0" stroke="#2b6ca3" strokeWidth="2" />
          <line x1="120" y1="52" x2="120" y2="102" stroke="#2b6ca3" strokeWidth="2" />
          <circle cx="126" cy="66" r="2.5" fill="#2b6ca3" />
          <circle cx="126" cy="80" r="2.5" fill="#2b6ca3" />
          <circle cx="126" cy="94" r="2.5" fill="#2b6ca3" />
        </g>
      ),
    },
    {
      id: "hat",
      ...T.snow.hat,
      box: [94, 2, 52, 36],
      draw: () => (
        <g>
          <path d="M100 30 A20 20 0 0 1 140 30 Z" fill="#F25F5C" stroke="#C0392B" strokeWidth="2" />
          <rect x="98" y="26" width="44" height="7" rx="3" fill="#fff" stroke="#ddd" />
          <circle cx="120" cy="10" r="6" fill="#fff" stroke="#ddd" />
        </g>
      ),
    },
  ],
};
