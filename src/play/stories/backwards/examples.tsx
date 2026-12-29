import { useState } from "react";
import { BigButton, KIT, MoreExamples, Txt } from "../../kit/index.ts";
import type { Bi, Practice } from "../../kit/index.ts";
import { makeChain } from "./chain.ts";
import type { Chain } from "./chain.ts";
import { Round } from "./practice.tsx";
import type { K } from "./draws.ts";
import { T } from "./text.ts";

/** Examples 1 to 3 after the school morning, each walked back the same way. With the main day, every family member appears. */
export const EXAMPLES: readonly Chain[] = [
  // Mamas Geldbeutel: 15, 11, 21, 14.
  makeChain(1, 15, [
    { op: "take", n: 4, who: "mama" },
    { op: "add", n: 10, who: "babaanne" },
    { op: "take", n: 7, who: "mama" },
  ]),
  // Opas Murmelsäckli: 18, 12, 21.
  makeChain(2, 18, [
    { op: "take", n: 6, who: "dede" },
    { op: "add", n: 9, who: "babaanne" },
  ]),
  // Papas Apfelkorb: 8, 1, 13, 11. Passes through 1, so a wrong undo at Opa meets "too small".
  makeChain(3, 8, [
    { op: "take", n: 7, who: "dede" },
    { op: "add", n: 12, who: "babaanne" },
    { op: "take", n: 2, who: "papa" },
  ]),
];

/** One example: predict, walk back, check. A back button always; more examples or practice once done. */
export function ExampleScene({
  ex,
  backLine,
  onBack,
  onMore,
  practice,
}: {
  ex: Chain;
  backLine: Bi;
  onBack: () => void;
  onMore?: () => void;
  practice: Practice<K>;
}) {
  const [done, setDone] = useState(false);
  const doneLine = onMore ? T.helpExDone : T.helpExDoneLast;
  return (
    <Round
      chain={ex}
      band="normal"
      same
      doneHelp={doneLine}
      doneHint={doneLine}
      onDone={() => setDone(true)}
      back={
        <BigButton tone="plain" quiet onClick={onBack}>
          ◀ <Txt line={backLine} />
        </BigButton>
      }
      after={
        done && (
          <>
            {onMore && (
              <MoreExamples line={T.exMore} onClick={onMore} quiet guide />
            )}
            {/* Hand-made without the ▶ that PractiseButton adds: its label stays (FT47). */}
            <BigButton tone="go" quiet guide={!onMore} onClick={() => practice.next()}>
              <Txt line={KIT.practise} />
            </BigButton>
          </>
        )
      }
    />
  );
}
