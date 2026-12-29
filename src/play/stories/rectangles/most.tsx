import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Grid, GridAt, GridTap, Hint, NumberChoices, PickPlace, Scene, celebrate, pick as pickLine, useHelp, useKitty } from "../../kit/index.ts";
import { FlagSvg, SackSvg } from "./art.tsx";
import { TerraceBoard } from "./board.tsx";
import { cardsOf, lengthsOf, stopOf } from "./logic.ts";
import { MiniCard, RectLook, Ruler, TopStrip } from "./parts.tsx";
import type { PlanCardData } from "./parts.tsx";
import { T } from "./text.ts";

const asCards = (n: number): PlanCardData[] => cardsOf(n).map(([a, b]) => ({ a, b, rows: a, cols: b, seq: -1 }));
const lens = (n: number) => lengthsOf(n).length;

/** Steep C: which sack has the most row lengths? Papa's ready sack is done; she tests the other two. */
export function MostRound({ sacks, ready, onDone, actions }: { sacks: readonly [number, number, number]; ready: number; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  const [cardsBy, setCardsBy] = useState<Readonly<Record<number, readonly PlanCardData[]>>>(() => ({ [ready]: asCards(ready) }));
  const [flagged, setFlagged] = useState<readonly number[]>([ready]);
  const [cur, setCur] = useState<number | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const asking = flagged.length === 3;
  const busy = cur !== null && !flagged.includes(cur);
  const win = sacks.reduce((a, b) => (lens(b) > lens(a) ? b : a));
  useHelp(done ? T.helpPDone : T.helpMost);
  useEffect(() => {
    k.setHat(null);
    k.say(T.mostIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; each practice round is keyed

  const choose = (x: number) => {
    k.cut();
    setCardsBy((c) => ({ ...c, [x]: c[x] ?? [{ a: 1, b: x, rows: 1, cols: x, seq: -1 }] }));
    setCur(x);
  };

  const answer = (x: number) => {
    k.cut();
    setPick(x);
    if (x === win) {
      setDone(true);
      celebrate(k, "task");
      k.say(pickLine(T.mostRight, x), { mood: "proud" });
      k.say(T.pNextDo, { queue: true });
      onDone();
      return;
    }
    k.react("wrongPick");
    const r = Math.sqrt(x);
    k.say(Number.isInteger(r) ? pickLine(T.mostLonely, r) : T.mostWrong);
  };

  const next = sacks.find((x) => !flagged.includes(x));
  const sackRow = (
    <Grid rows={1} cols={3} pitch={{ x: 220, y: 128 }} cells={[]}>
      {sacks.map((x, c) =>
        x === ready ? (
          <GridAt key={x} at={{ r: 0, c, rows: 0.375 }}>
            <span className="rect-sack-ready" role="img" aria-label={`${k.t(T.stonesCount(x))}, ${k.t(T.flagLabel)}`}>
              <SackSvg size={44} />
              {x}
              <FlagSvg size={26} />
            </span>
          </GridAt>
        ) : (
          <GridTap
            key={x}
            at={{ r: 0, c, rows: 0.375 }}
            label={T.stonesCount(x)}
            onTap={() => choose(x)}
            disabled={busy || flagged.includes(x)}
            pressed={cur === x}
            guide={!busy && !asking && x === next}
            pop
            className="rect-sack"
          >
            <span className="rect-sack-face">
              <SackSvg size={44} />
              {x}
              {flagged.includes(x) && <FlagSvg size={26} />}
            </span>
          </GridTap>
        ),
      )}
      {sacks.map((x, c) => (
        <GridAt key={`m${x}`} at={{ r: 0.4, c, rows: 0.6 }}>
          <span className="rect-minis">
            {(cardsBy[x] ?? []).map((card) => (
              <MiniCard key={card.a} card={card} />
            ))}
          </span>
        </GridAt>
      ))}
    </Grid>
  );

  const question = asking ? (
    <div className="rect-row-q">
      <NumberChoices options={sacks} picked={pick} onPick={answer} disabled={done} size={56} />
    </div>
  ) : undefined;

  if (cur === null)
    return (
      <>
        <Scene>
          <PickPlace onPlace={() => false}>
            <div className="rect-board" data-c="">
              <TopStrip n={null} marker={{ guide: false, disabled: true }} flag={{ guide: false, disabled: true }} />
              {sackRow}
              <span className="rect-empty-field" />
              <Ruler n={0} tested={{}} at={null} flag={null} wash={null} active={false} marked guide={null} />
              <div className="rect-hint">
                <Hint line={T.hintMost} />
              </div>
            </div>
          </PickPlace>
        </Scene>
        <Actions compact>{actions}</Actions>
        <RectLook />
      </>
    );

  const S = stopOf(cur);
  return (
    <TerraceBoard
      key={cur}
      n={cur}
      flagRule="one"
      autoFile
      stop={() => S}
      above={sackRow}
      ruler={question}
      hint={done ? T.pNextDo : asking ? T.hintPick : busy ? T.hintFlag : T.hintMost}
      hintSilent={done}
      help={done ? T.helpPDone : T.helpMost}
      onCards={(cards) => setCardsBy((c) => ({ ...c, [cur]: cards }))}
      onFlagDone={() => {
        const f = [...flagged, cur];
        setFlagged(f);
        if (f.length === 3) k.say(T.mostAsk, { queue: true });
      }}
      actions={actions}
    />
  );
}
