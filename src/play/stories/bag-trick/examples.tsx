import { useEffect, useState } from "react";
import {
  Actions,
  BasketSvg,
  BigButton,
  CoinSvg,
  Hint,
  KIT,
  MoreExamples,
  NumberChoices,
  Person,
  Scene,
  Txt,
  celebrate,
  randInt,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { ClothBagSvg, PurseSvg } from "./art.tsx";
import { BagTrickLook, NutRow, OpenBag, TrickCards, Trails } from "./parts.tsx";
import { exBOptions, exCLine, exCOptions } from "./draws.ts";
import { Round } from "./practice.tsx";
import { T } from "./text.ts";
import { pictureTrail, unitsFor } from "./trick.ts";

export const EXAMPLE_COUNT = 3;

/**
 * The three examples after the idea: A, her own trick for Mama (hands on, she predicts first);
 * B, Opa's purse (money, prediction only); C, Oma thinks 100 (the end is known without moving a nut).
 */
export function ExampleScene({
  idx,
  backLine,
  onBack,
  onMore,
  onPractise,
}: {
  idx: number;
  backLine: Bi;
  onBack: () => void;
  onMore?: () => void;
  onPractise: () => void;
}) {
  const [done, setDone] = useState(false);
  const [s] = useState(() => randInt(4, 12));
  return (
    <>
      {idx === 0 ? (
        <Round spec={{ kind: "normal", who: "mama", s, k: 0, choose: true }} prefix="exA" endLine={T.hintIdea} doneHelp={T.helpExDone} onDone={() => setDone(true)} />
      ) : idx === 1 ? (
        <PurseExample onDone={() => setDone(true)} />
      ) : (
        <OmaExample onDone={() => setDone(true)} />
      )}
      {/* One 72 px row until the example is done: the round's board needs the height. Done, the hint and the row
          below the board are gone, so the three buttons may take two rows. */}
      <Actions compact={!done}>
        {done && onMore && (
          <MoreExamples line={T.exMore} quiet guide onClick={onMore} />
        )}
        {done && (
          // Hand-made without the ▶ that PractiseButton adds: its label stays (FT47).
          <BigButton tone="go" quiet guide={!onMore} onClick={onPractise}>
            <Txt line={KIT.practise} />
          </BigButton>
        )}
        {/* Small and last, so the two buttons KI-tty names keep the first row. */}
        <span className="bt-small">
          <BigButton tone="plain" quiet onClick={onBack}>
            ◀ <Txt line={backLine} />
          </BigButton>
        </span>
      </Actions>
      <BagTrickLook />
    </>
  );
}

/** Example B: Opa's purse. She only predicts; a not-yet tip gets a gentle line and she picks again. */
function PurseExample({ onDone }: { onDone: () => void }) {
  const k = useKitty();
  const [pick, setPick] = useState<number | null>(null);
  const [options] = useState(() => exBOptions());
  const done = pick === 3;
  useHelp(done ? T.helpExDone : T.helpPurse);
  useEffect(() => {
    k.say(T.exBScene, { mood: "curious" });
    // Mount only: the example's opening line, once.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the example's opening line

  const choose = (n: number) => {
    k.cut();
    setPick(n);
    if (n === 3) {
      celebrate(k, "step");
      onDone();
      k.say(T.exBRight, { mood: "proud", then: () => k.say(T.hintIdea) });
      return;
    }
    k.react("wrongPick");
    k.say(T.exBTip);
  };

  return (
    <Scene>
      <div className="bt-board">
        <TrickCards
          cards={[T.card.double, T.card.addFr(6), T.card.halve, T.card.awayPurse]}
          active={-1}
          pics={{ 1: <span><CoinSvg size={18} value={1} /><CoinSvg size={18} value={1} /></span> }}
        />
        <Trails numbers={done ? [35, 70, 76, 38, 3] : null} pictures={null} tip={pick} />
        <div className="bt-purse-row">
          <Person who="dede" size={80} />
          <span role="img" aria-label={T.label.purse[k.lang]}>
            <PurseSvg size={90} open={done} />
          </span>
        </div>
        <div className="bt-under">
          <NumberChoices options={options} onPick={choose} picked={pick} label={T.label.tipRow} disabled={done} />
        </div>
        {!done && <Hint line={T.hintPredict} />}
      </div>
    </Scene>
  );
}

const OMA = { open: false, n: 100, copies: 1, add: 10, units: unitsFor(10, 2), last: "away" } as const;

/** Example C: Oma thinks 100. The picture trail is drawn at once; she knows the end and no nut moves. */
function OmaExample({ onDone }: { onDone: () => void }) {
  const k = useKitty();
  const [pick, setPick] = useState<number | null>(null);
  const [options] = useState(() => exCOptions());
  const done = pick === 5;
  useHelp(done ? T.exLastDo : T.helpExC);
  useEffect(() => {
    k.say(T.exCScene, { mood: "curious" });
    // Mount only: the example's opening line, once.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the example's opening line

  const choose = (n: number) => {
    k.cut();
    setPick(n);
    if (n === 5) {
      celebrate(k, "task");
      onDone();
      k.say(T.exCRight, { mood: "proud", then: () => k.say(T.exLastDo) });
      return;
    }
    k.react("wrongPick");
    k.say(T[exCLine(n)]);
  };

  const chips = pictureTrail(OMA);
  return (
    <Scene>
      <div className="bt-board">
        <TrickCards cards={[T.card.double, T.card.add(10), T.card.halve, T.card.away]} active={-1} />
        <Trails numbers={done ? [100, 200, 210, 105, 5] : null} pictures={done ? chips : chips.slice(0, 4)} ask={!done} tip={pick} />
        <div className="bt-purse-row">
          <Person who="babaanne" size={80} />
          {done ? <OpenBag n={100} size={70} /> : <ClothBagSvg size={70} />}
          <span className="bt-korb bt-slot" role="img" aria-label={T.label.korb[k.lang]}>
            <span className="bt-on">
              <span className="bt-korb-full">
                <NutRow n={18} size={12} cols={6} />
              </span>
            </span>
            <BasketSvg />
          </span>
        </div>
        <div className="bt-under">
          <NumberChoices options={options} onPick={choose} picked={pick} label={T.label.tipRow} disabled={done} />
        </div>
        {!done && <Hint line={T.hintPredict} />}
      </div>
    </Scene>
  );
}
