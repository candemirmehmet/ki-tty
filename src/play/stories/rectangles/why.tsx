import { useState } from "react";
import { Actions, BigButton, Card, Grid, Hint, KIT, Scene, Txt, WhyChooser, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import { StoneSvg } from "./art.tsx";
import { RectLook } from "./parts.tsx";
import { T } from "./text.ts";

/** n stones as rows of L, drawn still; rows below `lit` glow (the counting help). */
function Stones({ n, L, pitch, lit = 0 }: { n: number; L: number; pitch: number; lit?: number }) {
  const rows = n / L;
  return (
    <Grid
      rows={rows}
      cols={L}
      pitch={pitch}
      pic={<StoneSvg size={pitch - 2} />}
      label={T.stonesAria(n, rows, L, 0)}
      cells={Array.from({ length: n }, (_, i) => ({ id: `s${i}`, r: Math.floor(i / L), c: i % L, glow: Math.floor(i / L) < lit }))}
      outlines={[{ id: "frame", at: { r: 0, c: 0, rows, cols: L }, pad: 2 }]}
    />
  );
}

/** WHY: 13 as a long path, 9 as 3 x 3, 15 as 3 x 5; three reasons for KI-tty's rule. */
export function WhyBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [right, setRight] = useState(false);
  useHelp(right ? T.helpNext : T.helpWhy);

  const pick = (id: string) => {
    k.cut();
    if (id === "oddRect") {
      sfx.done();
      k.react("cheer");
      setRight(true);
      k.say(T.whyYes, { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(id === "confirm" ? T.gentleConfirm : T.gentleSock);
    c.run("nine", 3, { say: (i) => String(i * 3) });
  };

  return (
    <>
      <Scene>
        <Card className="rect-col">
          <div className="rect-row">
            <span className="rect-numchip">13</span>
            <Stones n={13} L={13} pitch={24} />
          </div>
          <div className="rect-row">
            <span className="rect-numchip">9</span>
            <Stones n={9} L={3} pitch={32} lit={c.shown("nine")} />
            <span className="rect-numchip">15</span>
            <Stones n={15} L={5} pitch={32} />
          </div>
        </Card>
        {!right && (
          <WhyChooser
            prompt={T.whyAsk}
            onPick={pick}
            right="oddRect"
            reasons={[
              { id: "oddRect", text: T.whyRight },
              { id: "confirm", text: T.whyConfirm },
              { id: "sock", text: T.whySock },
            ]}
          />
        )}
        <div className="rect-hint">
          <Hint line={right ? T.hintNext : T.hintWhy} />
        </div>
      </Scene>
      <Actions compact>
        {right && (
          <BigButton pop guide onClick={onNext}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
      </Actions>
      <RectLook />
    </>
  );
}
