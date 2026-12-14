// The idea screen and the three family examples (sub-screens of the idea step).
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BackArrow, BigButton, Card, CountBadge, Grid, Hint, NumberChoices, Person, PractiseButton, Scene, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, Who } from "../../kit/index.ts";
import { HeapSvg, PatchSvg, PotSvg, TinSvg, TulipBagSvg, TurtleSvg } from "./art.tsx";
import { CENTRE, LINES, LO_SHU, SOLUTIONS, lineSum } from "./logic.ts";
import { CHIP_RESERVE, LineChips } from "./parts.tsx";
import { T } from "./text.ts";

/** The finished square with all 8 chips lit, the 8 turns and mirrors, the turtle, and 45 shared into 15s. */
export function IdeaScreen({ onMore, onPractise }: { onMore: () => void; onPractise: () => void }) {
  const sums = LINES.map((_, li) => lineSum(LO_SHU, li));
  return (
    <>
      <Scene>
        <Card>
          <div className="magic-square-idea">
            <Grid
              rows={3}
              cols={3}
              pitch={64}
              gap={4}
              cells={LO_SHU.map((n, i) => ({ id: `i${n}`, r: Math.floor(i / 3), c: i % 3, pic: <TulipBagSvg n={n} size={48} /> }))}
              ground={<PatchSvg />}
              reserve={CHIP_RESERVE}
            >
              <LineChips n={3} sums={sums} glow={sums.map(() => true)} labels={(li) => T.lineAria(li, sums[li])} />
            </Grid>
            <div className="magic-square-idea-side">
              <TurtleSvg size={130} />
              <div className="magic-square-idea-share" aria-hidden="true">
                <div style={{ position: "relative", width: 64, height: 52 }}>
                  <HeapSvg />
                  <CountBadge n={45} />
                </div>
                <span data-glow>15</span>
                <span data-glow>15</span>
                <span data-glow>15</span>
              </div>
            </div>
          </div>
          <div className="magic-square-thumbs" aria-hidden="true">
            {SOLUTIONS.map((sol, s) => (
              <div key={s} className="magic-square-thumb">
                {sol.map((n, i) => (
                  <span key={i} data-c={i === CENTRE || undefined}>
                    {n}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Card>
      </Scene>
      <Actions>
        <Hint line={T.hintIdea} />
        <BigButton tone="sun" quiet guide onClick={onMore}>
          <Txt line={T.exMore} /> ▶
        </BigButton>
        <PractiseButton onClick={onPractise} />
      </Actions>
    </>
  );
}

interface Example {
  readonly who: Who;
  readonly line: Bi;
  /** The nine things in the order shown; the answer is never the one in the middle position. */
  readonly things: readonly number[];
  readonly pic: (n: number) => ReactNode;
  readonly badge: number | null;
  readonly options: readonly number[];
  readonly right: number;
  readonly miss: (x: number) => Bi;
  readonly rightLine: Bi;
}

export const EXAMPLES: readonly Example[] = [
  {
    who: "dede",
    line: T.exOpa,
    things: [7, 2, 10, 5, 9, 3, 6, 8, 4],
    pic: (n) => <TulipBagSvg n={n} size={52} />,
    badge: 54,
    options: [15, 18, 54],
    right: 18,
    miss: (x) => (x === 15 ? T.exMiss15 : T.missShare(54, 3)),
    rightLine: T.exRightLine(54, 18),
  },
  {
    who: "mama",
    line: T.exMama,
    things: [30, 80, 10, 60, 90, 20, 70, 40, 50],
    pic: (n) => <TinSvg n={n} size={52} />,
    badge: null,
    options: [50, 90, 150],
    right: 50,
    miss: (x) => (x === 90 ? T.exMissCentrePick(90) : T.exMissTotal),
    rightLine: T.exRightCentre(50),
  },
  {
    who: "papa",
    line: T.exPapa,
    things: [12, 4, 18, 8, 2, 16, 6, 14, 10],
    pic: (n) => <PotSvg n={n} size={52} />,
    badge: 90,
    options: [10, 15, 30],
    right: 30,
    miss: (x) => (x === 15 ? T.exMiss15 : T.missShare(90, 3)),
    rightLine: T.exRightLine(90, 30),
  },
];

export function ExampleScreen({ idx, onBack, onMore, onPractise }: { idx: number; onBack: () => void; onMore?: () => void; onPractise: () => void }) {
  const k = useKitty();
  const ex = EXAMPLES[idx];
  const last = onMore === undefined;
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked === ex.right;
  const doneHelp = useMemo(() => T.helpExDone(last), [last]);
  useHelp(done ? doneHelp : T.exHelp);

  useEffect(() => {
    k.say(ex.line, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (x: number) => {
    k.cut();
    setPicked(x);
    if (x === ex.right) {
      sfx.group();
      k.say(ex.rightLine, { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.say(ex.miss(x), { mood: "thinking" });
  };

  return (
    <>
      <Scene>
        <Card>
          <div className="magic-square-ex">
            <Person who={ex.who} size={84} />
            <div className="magic-square-ex-things">
              {ex.things.map((n) => (
                <span key={n}>{ex.pic(n)}</span>
              ))}
              {ex.badge !== null && <CountBadge n={ex.badge} />}
            </div>
            {done && (
              <div className="magic-square-chip" data-glow data-calm={k.calm || undefined} style={{ position: "relative", width: 64, height: 64, fontSize: 26 }} aria-hidden="true">
                {ex.right}
              </div>
            )}
          </div>
        </Card>
      </Scene>
      <Actions>
        {!done && (
          <>
            <Hint line={T.hintPick} />
            <NumberChoices options={ex.options} picked={picked} onPick={pick} guide />
          </>
        )}
        <div className="magic-square-navrow">
          <BackArrow label={idx === 0 ? T.toIdea : T.exPrev} onClick={onBack} />
          {onMore && (
            <BigButton tone="sun" quiet guide={done} onClick={onMore}>
              <Txt line={T.exMore} /> ▶
            </BigButton>
          )}
          <PractiseButton guide={done && last} onClick={onPractise} />
        </div>
      </Actions>
    </>
  );
}
