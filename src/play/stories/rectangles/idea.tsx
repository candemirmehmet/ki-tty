import { useState } from "react";
import type { ReactNode } from "react";
import { Actions, BackArrow, BigButton, Card, Hint, KIT, MoreExamples, NumberChoices, Person, PractiseButton, Scene, Txt, at, celebrate, pick as pickLine, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { ChairSvg, GipfeliSvg, PhotoSvg } from "./art.tsx";
import { cardsOf, lengthsOf } from "./logic.ts";
import { ChipRow, PlanCard, RectLook } from "./parts.tsx";
import type { PlanCardData } from "./parts.tsx";
import { T } from "./text.ts";

const asCards = (n: number): PlanCardData[] => cardsOf(n).map(([a, b]) => ({ a, b, rows: a, cols: b, seq: -1 }));

interface Example {
  readonly who: "mama" | "dede" | "babaanne";
  readonly n: number;
  readonly pic: ReactNode;
  readonly line: Bi;
  /** The right count sits in the middle, then largest, then smallest. */
  readonly options: readonly number[];
}

const EXAMPLES: readonly Example[] = [
  { who: "mama", n: 18, pic: <GipfeliSvg size={72} />, line: T.exMama, options: [3, 6, 9] },
  { who: "dede", n: 24, pic: <ChairSvg size={64} />, line: T.exOpa, options: [4, 6, 8] },
  { who: "babaanne", n: 16, pic: <PhotoSvg size={72} />, line: T.exOma, options: [5, 6, 8] },
];

/** A plan book in small: the stone count and its cards. */
function SmallBook({ n, ring }: { n: number; ring?: number }) {
  return (
    <div className="rect-row">
      <span className="rect-numchip">{n}</span>
      {asCards(n).map((c) => (
        <span key={c.a} className={c.a === ring ? "rect-ring" : undefined}>
          <PlanCard card={c} small />
        </span>
      ))}
    </div>
  );
}

/** The idea: three plan books and the row lengths of 36; inside it, three examples (index 0 to 2). */
export function IdeaBoard({ onPractise }: { onPractise: () => void }) {
  const k = useKitty();
  const [ex, setEx] = useState(-1);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(false);
  const cur = ex >= 0 ? at(EXAMPLES, ex, "rectangles example") : null;
  const last = ex === EXAMPLES.length - 1;
  useHelp(cur === null ? null : right ? (last ? T.helpExDoneLast : T.helpExDone) : T.exHelp);

  // BackArrow plays its own page sound; the "Noch ein Beispiel" buttons play it before calling this.
  const open = (i: number) => {
    k.cut();
    setEx(i);
    setPick(null);
    setRight(false);
    if (i >= 0) k.say(at(EXAMPLES, i, "rectangles example").line, { mood: "curious" });
  };

  const choose = (x: number) => {
    k.cut();
    if (cur === null) return;
    const lens = lengthsOf(cur.n);
    if (x === lens.length) {
      celebrate(k, "step");
      setRight(true);
      setPick(x);
      k.say(pickLine(T.exRight, cur.n), { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    setPick(x);
    // She counted every card twice: the square card brings only one length.
    const lonely = Number.isInteger(Math.sqrt(cur.n)) && x === 2 * cardsOf(cur.n).length;
    k.say(pickLine(lonely ? T.exCardsLonely : T.exCards, cur.n));
  };

  if (cur === null)
    return (
      <>
        <Scene>
          <Card className="rect-col">
            <SmallBook n={12} />
            <SmallBook n={13} />
            <SmallBook n={36} ring={6} />
            <ChipRow values={lengthsOf(36)} ring={[6]} />
          </Card>
          <div className="rect-hint">
            <Hint line={T.hintIdea} />
          </div>
        </Scene>
        <Actions compact>
          <MoreExamples
            quiet
            guide
            line={T.exMore}
            onClick={() => {
              sfx.page();
              open(0);
            }}
          />
          <PractiseButton onClick={onPractise} />
        </Actions>
        <RectLook />
      </>
    );

  return (
    <>
      <Scene>
        <Card className="rect-col">
          <div className="rect-row">
            <Person who={cur.who} size={72} />
            {cur.pic}
            <span className="rect-numchip">{cur.n}</span>
          </div>
          <NumberChoices options={cur.options} picked={pick} onPick={choose} disabled={right} size={64} />
          {pick !== null && (
            <div className="rect-row">
              {asCards(cur.n).map((c) => (
                <PlanCard key={c.a} card={c} small />
              ))}
            </div>
          )}
        </Card>
        <div className="rect-hint">
          <Hint key={ex} line={right ? (last ? T.hintPractise : T.hintIdea) : T.hintPick} />
        </div>
      </Scene>
      <Actions compact>
        <BackArrow label={KIT.back} onClick={() => open(ex - 1)} />
        {!last && (
          <BigButton tone="sun" quiet guide={right}
            onClick={() => {
              sfx.page();
              open(ex + 1);
            }}
          >
            {/* No ▶ here: with the back arrow and Jetzt üben the German row is wider than 660 px. So this stays a
                hand-made button; MoreExamples would add the ▶ (FT47). */}
            <Txt line={T.exMore} />
          </BigButton>
        )}
        <PractiseButton onClick={onPractise} guide={right && last} />
      </Actions>
      <RectLook />
    </>
  );
}
