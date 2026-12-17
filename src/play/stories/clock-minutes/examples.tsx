// The idea screen (the trick and the three quarters) and the family's three clocks to read.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BackArrow,
  BigButton,
  Card,
  ClockFace,
  GOLD,
  NumberChoices,
  PASSED_COLOR,
  Person,
  PractiseButton,
  Scene,
  pick as pickLine,
  Txt,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, ClockSlice, Who } from "../../kit/index.ts";
import { BusSvg, CarSvg, TrainSvg } from "./art.tsx";
import { ALL, HintBox, Look, chipItems, upTo } from "./parts.tsx";
import { T } from "./text.ts";
import { disp, parts } from "./time.ts";

export type Miss = { readonly kind: "number"; readonly n: number; readonly r: number } | { readonly kind: "hour" | "swap" | "five" } | { readonly kind: "marks"; readonly n: number; readonly r: number };

interface Example {
  readonly who: Who;
  readonly line: Bi;
  readonly art: ReactNode;
  readonly time: number;
  /** What KI-tty says when she picks the time. */
  readonly right: Bi;
  /** The three options; the right one sits in the middle, at the top, at the bottom (largest) in turn. */
  readonly misses: ReadonlyMap<number, Miss>;
}

export const EXAMPLES: readonly Example[] = [
  {
    who: "dede",
    line: T.exOpa,
    art: <TrainSvg width={120} />,
    time: 345,
    right: pickLine(T.exRight, 345),
    misses: new Map<number, Miss>([
      [309, { kind: "number", n: 9, r: 0 }],
      [405, { kind: "hour" }],
    ]),
  },
  {
    who: "mama",
    line: T.exMama,
    art: <BusSvg width={120} />,
    time: 440,
    right: pickLine(T.exRight, 440),
    misses: new Map<number, Miss>([
      [275, { kind: "swap" }],
      [424, { kind: "number", n: 4, r: 0 }],
    ]),
  },
  {
    who: "papa",
    line: T.exPapa,
    art: <CarSvg width={120} />,
    time: 215,
    right: pickLine(T.exRight, 215),
    misses: new Map<number, Miss>([
      [275, { kind: "hour" }],
      [435, { kind: "swap" }],
    ]),
  },
];

/** The idea: the chips light in a wave on the big clock, three small clocks show the quarters. */
export function IdeaScreen({ onExamples }: { onExamples: () => void }) {
  const k = useKitty();
  useHelp(T.helpIdea);
  useEffect(() => {
    k.setHat(null);
    k.say(T.idea, { mood: "proud" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const minis: readonly [number, Bi][] = [
    [195, T.labelQ1],
    [210, T.labelQ2],
    [225, T.labelQ3],
  ];
  return (
    <>
      <Scene>
        <Card>
          <div className="cm-idea">
            <ClockFace size={236} margin={32} value={180} labels={{ face: T.clockLabel }} around={chipItems(180, ALL, { size: 30, waveKey: 1 })} />
            <div className="cm-idea-minis">
              {minis.map(([v, label]) => {
                const slices: ClockSlice[] = [{ id: "past", from: 180, to: v, color: PASSED_COLOR }];
                if (v === 225) slices.push({ id: "missing", from: 225, to: 240, color: GOLD, look: "dashed", opacity: 0.34 });
                return (
                  <div key={v} className="cm-mini">
                    <ClockFace size={100} value={v} labels={{ face: label }} slices={slices} />
                    <span className="cm-mini-label">
                      <Txt line={label} />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </Scene>
      <Actions>
        <HintBox line={T.hintIdea} />
        <BigButton tone="sun" guide onClick={onExamples}>
          <Txt line={T.btnExamples} /> ▶
        </BigButton>
      </Actions>
      <Look />
    </>
  );
}

/**
 * The picture help for a missed read, shared with practice: chips and the blue slice counting up to the
 * hand (fives, then marks), or name tags and gold rings for the hour and swap mistakes.
 */
export function useMissHelp(time: number) {
  const k = useKitty();
  const c = useCounting();
  const [miss, setMiss] = useState<Miss | null>(null);
  const [h, m] = parts(time);
  const hour0 = time - m;
  const f = Math.floor(m / 5);
  const r = m % 5;
  const shown = c.shown("help");

  const show = (x: Miss | null) => {
    setMiss(x);
    if (x === null) return;
    const line: Bi =
      x.kind === "number" ? T.missNumber : x.kind === "marks" ? T.missMarks : x.kind === "hour" ? T.missHour : x.kind === "swap" ? T.missSwap : T.missFive;
    k.say(line, { mood: "thinking" });
    if (x.kind === "hour" || x.kind === "swap") {
      k.say(T.pickAgain, { queue: true });
      return;
    }
    c.run("help", f + r, { say: (i) => String(i <= f ? 5 * i : 5 * f + i - f), then: () => k.say(T.pickAgain, { queue: true }) });
  };

  const counting = miss !== null && miss.kind !== "hour" && miss.kind !== "swap";
  const reached = shown <= f ? 5 * shown : 5 * f + shown - f;
  return {
    show,
    props: {
      around: counting ? chipItems(hour0, upTo(Math.min(shown, f))) : undefined,
      slices: counting && shown > 0 ? [{ id: "count", from: hour0, to: hour0 + reached, color: PASSED_COLOR }] : undefined,
      litMarks: counting && shown > f ? { from: hour0 + 5 * f, to: hour0 + reached } : undefined,
      tags: miss?.kind === "hour" ? { short: T.tagShort } : miss?.kind === "swap" ? { short: T.tagShort, long: T.tagLong } : undefined,
      glowNumbers: miss?.kind === "hour" ? [h, (h % 12) + 1] : undefined,
    },
  };
}

export function ExampleScreen({
  ex,
  backLine,
  onBack,
  onMore,
  onPractise,
}: {
  ex: Example;
  backLine: Bi;
  onBack: () => void;
  onMore?: () => void;
  onPractise: () => void;
}) {
  const k = useKitty();
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const help = useMissHelp(ex.time);
  useHelp(T.helpEx);
  useEffect(() => {
    k.setHat(null);
    k.say(ex.line, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (x: number) => {
    k.cut();
    if (done) return;
    setPicked(x);
    if (x === ex.time) {
      sfx.group();
      help.show(null);
      setDone(true);
      k.say(ex.right, { mood: "happy" });
      if (!onMore) k.say(T.exDone, { queue: true });
      return;
    }
    help.show(ex.misses.get(x) ?? { kind: "five" });
  };

  return (
    <>
      <Scene>
        <Card>
          <div className="cm-ex">
            <Person who={ex.who} size={110} />
            <div className="cm-ex-mid">
              <ClockFace size={280} margin={26} value={ex.time} labels={{ face: T.familyClockLabel }} {...help.props} />
              <NumberChoices
                options={[ex.time, ...ex.misses.keys()]}
                text={disp}
                label={T.optionsLabel}
                picked={picked}
                onPick={pick}
                guide={!done}
              />
            </div>
            {ex.art}
          </div>
        </Card>
      </Scene>
      <Actions>
        <BackArrow label={backLine} onClick={onBack} />
        {!done && <HintBox line={T.hintEx} />}
        {done && onMore && (
          <BigButton tone="sun" guide onClick={onMore}>
            <Txt line={T.btnMore} /> ▶
          </BigButton>
        )}
        {done && !onMore && <PractiseButton guide onClick={onPractise} />}
      </Actions>
      <Look />
    </>
  );
}
