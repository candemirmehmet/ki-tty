import { useEffect, useState } from "react";
import { Actions, BigButton, Card, Hint, PickPlace, PracticeBar, Scene, Spot, Txt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, Practice } from "../../kit/index.ts";
import { EggSvg, FrankenSvg, MARBLE } from "./art.tsx";
import { Board, Frames, HeapPiece, HelpFrame, MakeTenLook, Steps, Tap } from "./parts.tsx";
import type { Item, Look } from "./parts.tsx";
import type { K } from "./practice.tsx";
import { T } from "./text.ts";
import type { ExampleText, Named } from "./text.ts";

/** Two more worked examples of the same idea. In each, only one pair makes 10, and never the first two as written. */
interface Example {
  readonly piles: readonly Named[];
  readonly look: Look;
  readonly item: Item;
  readonly t: ExampleText;
}
export const EXAMPLES: readonly Example[] = [
  {
    piles: [
      { who: "papa", n: 7 },
      { who: "mama", n: 5 },
      { who: "dede", n: 3 },
    ],
    look: "coin",
    item: (who, size) => <FrankenSvg size={size} color={MARBLE[who]} />,
    t: T.coins,
  },
  {
    piles: [
      { who: "babaanne", n: 8 },
      { who: "mama", n: 6 },
      { who: "dede", n: 2 },
    ],
    look: "egg",
    item: (who, size) => <EggSvg size={size} color={MARBLE[who]} />,
    t: T.eggs,
  },
];

/**
 * One extra worked example: the same idea with coins or eggs. Shorter than the first scene: she
 * fills one box by hand, gets the missing-to-ten help if the first pair is not 10, and no WHY round.
 * A back button is always there; "Noch ein Beispiel" and practice once the box is done.
 */
export function ExampleScene({
  ex,
  backLine,
  onBack,
  onMore,
  practice,
}: {
  ex: Example;
  backLine: Bi;
  onBack: () => void;
  onMore?: () => void;
  practice: Practice<K>;
}) {
  const k = useKitty();
  const count = useCounting();
  const { piles, t, item, look } = ex;
  const [inBox, setInBox] = useState<readonly number[]>([]);
  const [help, setHelp] = useState<{ have: Named; need: number } | null>(null);
  const [done, setDone] = useState(false);
  const v = piles.map((p) => p.n);
  const offPair = !done && inBox.length === 2 && v[inBox[0]] + v[inBox[1]] !== 10;

  useHelp(done ? (onMore ? T.helpExDone : T.helpExDoneLast) : offPair ? t.retryHelp : inBox.length >= 2 ? t.helpLast : t.help);

  useEffect(() => {
    k.setHat(null);
    k.say(t.scene, { mood: "curious", then: () => k.say(t.same, { mood: "proud", then: () => k.say(t.doIt) }) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (piece: string, spot: string): boolean => {
    const i = Number(piece.split(":")[1]);
    if (done || spot !== "box" || inBox.includes(i) || inBox.length >= 3) return false;
    const list = [...inBox, i];
    setInBox(list);
    setHelp(null);
    count.clear();
    const s = list.length >= 2 ? v[list[0]] + v[list[1]] : 0;
    if (list.length === 2) {
      if (s === 10) {
        sfx.group();
        k.react("hop");
        k.say(t.ten(v[list[0]], v[list[1]]), { mood: "happy", then: () => k.say(t.doLast) });
      } else {
        k.setMood("thinking");
        sfx.lookAgain();
        const c = list.find((a) => v.some((x, j) => !list.includes(j) && v[a] + x === 10));
        const p = c === undefined ? -1 : v.findIndex((x, j) => !list.includes(j) && v[c] + x === 10);
        if (c !== undefined && p >= 0) {
          setHelp({ have: piles[c], need: v[p] });
          k.say(T.pMissing(v[c], v[p], 10), { then: () => count.run("help", v[p], { speak: true }) });
        } else k.say(T.pNoPartner);
      }
    }
    if (list.length === 3) {
      setDone(true);
      setHelp(null);
      const total = s + v[list[2]];
      k.say(T.add(s, v[list[2]]), { queue: true });
      if (s === 10) {
        k.later(900, () => k.react("cheer"));
        k.say(t.done(total), { mood: "proud", queue: true });
      } else {
        sfx.done();
        k.say(T.pDoneOther(total), { mood: "curious", queue: true });
      }
      k.say(onMore ? T.exNextDo : T.exLastDo, { queue: true });
    }
    return true;
  };

  const empty = () => {
    sfx.whoosh();
    count.clear();
    setHelp(null);
    setInBox([]);
  };

  const countBox = () => {
    const n = inBox.reduce((a, i) => a + v[i], 0);
    if (n === 0) return;
    count.clear();
    count.run("box", n, { speak: true });
  };

  // The show-me hand takes a heap of the ten pair (the partner of the one already in the box), not just the first.
  const fits = (i: number) => !inBox.includes(i) && v.some((x, j) => j !== i && !inBox.includes(j) && x + v[i] === 10);
  const show =
    inBox.length === 1 ? v.findIndex((x, j) => !inBox.includes(j) && x + v[inBox[0]] === 10) : inBox.length === 0 ? v.findIndex((_, i) => fits(i)) : -1;

  const parts = inBox.map((i) => piles[i]);
  const n = parts.reduce((a, p) => a + p.n, 0);
  const open = !done && inBox.length < 3;
  return (
    <>
      <Scene>
        <Board piles={piles} unit={1} result={done ? v.reduce((a, x) => a + x, 0) : null} />
        <PickPlace onPlace={place}>
          <div className="mt-row mt-prow">
            {piles.map((p, i) =>
              inBox.includes(i) ? (
                <div key={i} className="mt-slot" />
              ) : (
                <HeapPiece
                  key={i}
                  id={`e:${i}`}
                  pile={p}
                  unit={1}
                  disabled={done}
                  wiggle={!done && help?.need === p.n}
                  guide={!done && i === show}
                  item={item}
                  label={t.heap(p.who, p.n)}
                />
              ),
            )}
            {help && <HelpFrame have={help.have} need={help.need} unit={1} shown={count.shown("help")} item={item} look={look} />}
          </div>
          <div className="mt-pbowls" data-n={1}>
            <Card active={open} className="mt-card">
              <h3>
                <Txt line={t.box} />
              </h3>
              <Spot id="box" label={n ? t.full(n) : t.empty} accepts={open} onClick={countBox} className="mt-bowl">
                <Frames parts={parts} unit={1} cell={20} glow={inBox.length >= 2 && v[inBox[0]] + v[inBox[1]] === 10} shown={count.shown("box")} item={item} look={look} />
              </Spot>
              <div className="mt-under">
                <Steps values={parts.map((p) => p.n)} />
                {!done && inBox.length > 0 && (
                  <Tap on={offPair}>
                    <button type="button" className="mt-empty" onClick={empty}>
                      <Txt line={t.clear} />
                    </button>
                  </Tap>
                )}
              </div>
            </Card>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <BigButton tone="plain" quiet onClick={onBack}>
          ◀ <Txt line={backLine} />
        </BigButton>
        {!done && <Hint line={offPair ? t.retry : inBox.length >= 2 ? t.doLast : t.doIt} />}
        {done && (
          <>
            {onMore && (
              <Tap on>
                <BigButton tone="sun" quiet onClick={onMore}>
                  <Txt line={T.exMore} /> ▶
                </BigButton>
              </Tap>
            )}
            <Tap on={!onMore}>
              <PracticeBar practice={practice} />
            </Tap>
          </>
        )}
      </Actions>
      <MakeTenLook />
    </>
  );
}
