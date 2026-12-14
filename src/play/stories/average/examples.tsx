import { useEffect } from "react";
import { Actions, BigButton, Hint, KIT, Scene, Txt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { AverageLook, LevelBoard, useLevel } from "./parts.tsx";
import { NOUN, PEOPLE, T } from "./text.ts";
import type { Carrier, ItemKind } from "./text.ts";

/** Three worked examples on the same board: lay the ribbon, then fill the gaps. */
interface Example {
  readonly piles: readonly number[];
  readonly carriers: readonly Carrier[];
  readonly item: ItemKind;
  readonly rows: number;
  readonly t: { readonly scene: Bi; readonly done: Bi };
}
const FAMILY: readonly Carrier[] = PEOPLE.map((who) => ({ who }));
export const EXAMPLES: readonly Example[] = [
  // rows = the tallest pile: a ribbon board never grows past it.
  { piles: [6, 2, 5, 3], carriers: FAMILY, item: "guetzli", rows: 6, t: T.guetzli },
  { piles: [2, 4, 3, 5, 6], carriers: [0, 1, 2, 3, 4].map((day) => ({ day })), item: "box", rows: 6, t: T.read },
  { piles: [2, 3, 8, 3], carriers: FAMILY, item: "tomato", rows: 8, t: T.tomato },
];

export function ExampleScene({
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
  const count = useCounting();
  const lv = useLevel({ start: ex.piles, unit: 1, item: NOUN[ex.item], count, after: T.fillDo, onLevel: finish });
  const done = lv.phase === "done";
  const next = onMore ? T.hintIdea : T.exLastDo;

  function finish() {
    sfx.done();
    k.react("hop");
    k.say(ex.t.done, { mood: "proud", then: () => k.say(next, { mood: "curious" }) });
  }

  useHelp(done ? (onMore ? T.helpExDone : T.helpExDoneLast) : lv.phase === "fill" ? T.helpFill : T.helpRibbon);

  useEffect(() => {
    k.setHat(null);
    k.say(ex.t.scene, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Scene>
        <LevelBoard
          piles={lv.piles}
          unit={1}
          rows={ex.rows}
          carriers={ex.carriers}
          item={ex.item}
          ladder
          ribbon={lv.ribbon}
          phase={lv.phase}
          count={count}
          onPlace={lv.place}
        />
      </Scene>
      <Actions>
        <BigButton tone="plain" quiet label={backLine} onClick={onBack}>
          ◀
        </BigButton>
        {done && onMore && (
          <BigButton tone="sun" quiet guide onClick={onMore}>
            <Txt line={T.exMore} /> ▶
          </BigButton>
        )}
        {done && (
          <BigButton tone="go" quiet guide={!onMore} onClick={onPractise}>
            <Txt line={KIT.practise} /> ▶
          </BigButton>
        )}
        {lv.phase === "place" && <Hint line={T.hintRibbon} />}
        {lv.phase === "fill" && <Hint line={T.hintFill} silent />}
        {done && <Hint line={next} silent />}
      </Actions>
      <AverageLook />
    </>
  );
}
