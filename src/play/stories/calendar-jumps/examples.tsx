// The three examples: KI-tty turns the whole weeks on the wheel, she taps the day the rest leads to.
import { useEffect, useState } from "react";
import { Actions, BackArrow, Hint, KIT, MoreExamples, Person, PractiseButton, Scene, WEEKDAYS, afterMisses, at, pick as pickLine, sfx, useCounting, useHelp, useKitty, useMisses, useWatch } from "../../kit/index.ts";
import type { Bi, Who } from "../../kit/index.ts";
import { SunSvg } from "./art.tsx";
import { BeadBar, Chip, WeekWheel, mod7, useWheel } from "./parts.tsx";
import type { Seg } from "./parts.tsx";
import { T } from "./text.ts";

export interface Example {
  readonly who: Who;
  readonly line: Bi;
  /** Start weekday, 0 Montag. */
  readonly s: number;
  readonly j: number;
}
/** The answers sit at Fr, Mi and Di: three different places on the wheel. */
export const EXAMPLES: readonly Example[] = [
  { who: "dede", line: T.exOpa, s: 3, j: 15 },
  { who: "mama", line: T.exMama, s: 2, j: 21 },
  { who: "papa", line: T.exPapa, s: 5, j: 10 },
];

export const splitSegs = (j: number): Seg[] => [...Array<Seg>(Math.floor(j / 7)).fill("week"), ...Array<Seg>(j % 7).fill("day")];

/** The line for a wrong slice, and whether the rest is counted on the wheel. `misses` counts this one too (B12: the count after `MISS_HELP_AT`). */
export function missFor(p: number, s: number, j: number, misses: number): { line: Bi; count: boolean } {
  const r = j % 7;
  if (r === 0) return { line: T.exMissZero, count: false };
  const count = { line: T.exMissCount, count: true };
  const normal = p === mod7(s) ? { line: T.exMissStart, count: false } : r >= 2 && p === mod7(s + r - 1) ? { line: T.exMissToday, count: false } : count;
  return afterMisses(misses, normal, count);
}

/**
 * Picking a day on the wheel after the rounds: right steps the rest in gold; a wrong slice is outlined and
 * answered. On a counting miss the examples run the count show (the hand steps with dings); with `self`
 * (practice) she steps the rest herself, one slice after the hand per tap, so the slow way stays hers.
 */
export function useDayPick(s: number, j: number, wheel: ReturnType<typeof useWheel>, onRight: (day: number) => void, opts: { readonly self?: boolean } = {}) {
  const k = useKitty();
  const c = useCounting();
  const r = j % 7;
  const answer = mod7(s + j);
  const [tried, setTried] = useState<readonly number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const misses = useMisses(`${s}+${j}`);
  const [counting, setCounting] = useState(false);
  const [counted, setCounted] = useState(false);
  const [stepped, setStepped] = useState<number | null>(null);
  const ticks = counting ? c.shown("rest") : 0;
  // A cut (the hub, the help) clears the counting: keep its end on the wheel, and never hold the watch.
  useEffect(() => {
    if (counting && ticks >= r) setCounted(true);
  }, [counting, ticks, r]);
  const shown = stepped ?? (counted ? r : ticks);
  const live = (counting || stepped !== null) && picked === null;
  useWatch(counting && !counted);
  const base = s + 7 * Math.floor(j / 7);
  return {
    tried,
    picked,
    /** Her own stepping is on: the slice right after the hand is the next one. */
    stepping: stepped !== null && picked === null,
    nextStep: stepped !== null && picked === null ? mod7(base + stepped + 1) : null,
    at: live ? base + shown : undefined,
    extra: live ? Array.from({ length: shown }, (_, i) => base + i + 1) : [],
    tap: (p: number) => {
      k.cut();
      setCounting(false);
      setCounted(false);
      if (picked !== null) return;
      if (p === answer) {
        setStepped(null);
        setPicked(p);
        sfx.group();
        wheel.play(Array<Seg>(r).fill("day"));
        onRight(p);
        return;
      }
      if (stepped !== null) {
        if (p === mod7(base + stepped + 1)) {
          setStepped(stepped + 1);
          sfx.ding(stepped + 1);
        } else {
          k.react("wrongPick");
          k.say(T.hintHop, { mood: "thinking" });
        }
        return;
      }
      setTried(tried.includes(p) ? tried : [...tried, p]);
      // A slice tapped again is not a new miss (the count before B12 was her distinct wrong slices).
      const miss = missFor(p, s, j, tried.includes(p) ? misses.count : misses.miss());
      k.react("wrongPick");
      k.say(miss.line);
      if (!miss.count) return;
      if (opts.self) {
        setStepped(0);
        k.say(T.hintHop, { queue: true });
        return;
      }
      setCounting(true);
      c.run("rest", r);
    },
  };
}

export function ExampleBoard({ ex, first, last, onBack, onMore, onPractise }: { ex: Example; first: boolean; last: boolean; onBack: () => void; onMore: () => void; onPractise: () => void }) {
  const k = useKitty();
  const w = Math.floor(ex.j / 7);
  const wheel = useWheel(ex.s, { show: Array<Seg>(w).fill("week") });
  const [done, setDone] = useState(false);
  const pick = useDayPick(ex.s, ex.j, wheel, (day) => {
    setDone(true);
    k.say(pickLine(T.exRight, mod7(day)), { mood: "happy" });
  });
  useHelp(done ? (last ? T.exLast : T.helpExDone) : T.helpEx);

  return (
    <>
      <Scene>
        <div className="cj-col">
          <div className="cj-card">
            <Person who={ex.who} size={56} />
            <Chip pic={<SunSvg size={28} />} text={T.today(at(WEEKDAYS, ex.s, "weekday").short)} />
            <Chip text={`+${ex.j}`} />
          </div>
          <BeadBar total={ex.j} segs={splitSegs(ex.j)} size={16} split />
          <WeekWheel
            wheel={wheel}
            size={280}
            at={pick.at}
            extra={pick.extra}
            taps={{ onTap: pick.tap, tried: pick.tried, picked: pick.picked, disabled: done }}
            hub={{
              label: KIT.replay,
              guide: !done,
              onTap: () => {
                k.cut();
                k.say(ex.line);
              },
            }}
          />
          <Hint line={done ? (last ? T.exLast : T.helpExDone) : T.hintEx} />
        </div>
      </Scene>
      <Actions compact>
        <div className="cj-actions">
          <BackArrow label={first ? T.toIdea : T.exPrev} onClick={onBack} />
          {!last && (
            <MoreExamples
              line={T.btnMore}
              guide={done}
              onClick={() => {
                k.cut();
                onMore();
              }}
            />
          )}
          <PractiseButton guide={done && last} onClick={onPractise} />
        </div>
      </Actions>
    </>
  );
}
