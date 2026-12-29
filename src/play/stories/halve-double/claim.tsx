import { useEffect, useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Card,
  Hint,
  JudgeButtons,
  MathCard,
  NextButton,
  Person,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  celebrate,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Reason } from "../../kit/index.ts";
import { BrotliSvg } from "./art.tsx";
import { GHOST_MS, HdLook, TRAY_W, Top, TrayGrid } from "./parts.tsx";
import type { Placed } from "./parts.tsx";
import { T } from "./text.ts";
import { freshTray } from "./tray.ts";

/** Mama's tray after cutting and sliding: 4 rows of 30. */
const TRAY_4X30 = freshTray(4, 30);
/** KI-tty's trick halves both numbers: what stays bright is 2 rows of 15. */
const faded = (p: Placed): boolean => p.r >= 2 || p.c >= 15;

export function IntroScene({ onStart }: { onStart: () => void }) {
  return (
    <>
      <Scene>
        <TitleCard title={T.title}>
          <div className="hd-intro">
            <Person who="mama" size={90} />
            <TrayGrid tray={freshTray(8, 15)} pitch={{ x: 19, y: 24 }} kind="bread" label={T.trayAria(8, 15, "bread")} bars={false} />
            <Person who="dede" size={90} />
          </div>
        </TitleCard>
      </Scene>
      <Actions>
        <StartButton pop onClick={onStart} />
      </Actions>
      <HdLook />
    </>
  );
}

type Judge = "same" | "fewer";

/** KI-tty's claim on the 4 x 30 tray: halve both. Her show fades three quarters; she judges. */
export function ClaimBoard({ onFewer }: { onFewer: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [shown, setShown] = useState(false);
  // KI-tty's trick fades three quarters of the tray: her show, so the judge buttons wait for it.
  const [fading, setFading] = useState(false);
  useWatch(fading);
  // Tied to the cells' fade (GHOST_MS), not to a line: an effect timer, so no k.cut can leave the judge buttons locked.
  useEffect(() => {
    if (!fading) return;
    const t = window.setTimeout(() => setFading(false), GHOST_MS);
    return () => window.clearTimeout(t);
  }, [fading]);
  useHelp(shown ? T.helpJudge : null);
  // «gleich viele» while its reaction and count still run: a second tap changes nothing (no line said twice).
  const wrongRun = useRef(false);

  const show = () => {
    k.cut();
    setShown(true);
    if (!k.calm) setFading(true);
    k.say(T.claimDone, { mood: "proud" });
  };
  const judge = (j: Judge) => {
    if (j === "same" && wrongRun.current) return;
    k.cut();
    wrongRun.current = false;
    if (j === "fewer") {
      // She caught KI-tty's own mistake: the one reaction for it (B18).
      k.react("tumble", { item: <BrotliSvg size={44} /> });
      onFewer();
      return;
    }
    k.react("wrongPick");
    wrongRun.current = true;
    const over = () => {
      wrongRun.current = false;
    };
    // The count starts when the line is over: a line said by the count's `then` would cut it.
    k.say(T.claimCount, {
      then: () => c.run("bright", 2, { say: (i) => String(15 * i), then: () => k.say(T.claimAgreeAsk, { then: over }) }),
    });
  };

  return (
    <>
      <Scene>
        <div className="hd-col">
          <Top text="4 × 30 = 120" />
          <div className="hd-board" data-center>
            <div className="hd-claim">
              <TrayGrid
                tray={TRAY_4X30}
                pitch={{ x: TRAY_W / 30, y: 48 }}
                kind="bread"
                label={shown ? T.claimTrayAria : T.trayAria(4, 30, "bread")}
                bars={false}
                decorate={(p) => ({ ghost: shown && faded(p), glow: !faded(p) && p.r < c.shown("bright") })}
              />
              {shown && (
                <div className="hd-second">
                  <MathCard>2 × 15</MathCard>
                </div>
              )}
            </div>
          </div>
          <div className="hd-hint">
            <Hint line={shown ? T.hintJudge : T.hintShow} />
          </div>
        </div>
      </Scene>
      <Actions>
        {shown ? (
          <JudgeButtons<Judge>
            choices={[
              { id: "same", line: T.btnSame },
              { id: "fewer", line: T.btnFewer },
            ]}
            onPick={judge}
          />
        ) : (
          <BigButton pop guide onClick={show}>
            <Txt line={T.btnShow} />
          </BigButton>
        )}
      </Actions>
      <HdLook />
    </>
  );
}

const REASONS: readonly Reason[] = [
  { id: "halfDouble", text: T.whyRight },
  { id: "smaller", text: T.whySmaller },
  { id: "always", text: T.whyAlways },
];

/** Top: cut and slid, 120. Bottom: both halved, 30. Which reason fits the top? */
export function WhyBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [solved, setSolved] = useState(false);
  const pitch = { x: TRAY_W / 30, y: TRAY_W / 30 };
  // A wrong card whose reaction and count still run: a second tap on it changes nothing (no line said twice).
  const wrongRun = useRef<string | null>(null);

  const pick = (id: string) => {
    if (id === wrongRun.current) return;
    k.cut();
    wrongRun.current = null;
    if (id === "halfDouble") {
      celebrate(k, "task");
      setSolved(true);
      k.say(T.whyYes, { mood: "happy" });
      k.say(T.goOn, { queue: true });
      return;
    }
    k.react("wrongPick");
    wrongRun.current = id;
    const over = () => {
      if (wrongRun.current === id) wrongRun.current = null;
    };
    if (id === "smaller") {
      k.say(T.gentleSmaller, {
        then: () => c.run("bottom", 2, { say: (i) => String(15 * i), then: () => k.say(T.gentleFind, { then: over }) }),
      });
      return;
    }
    k.say(T.gentleAlways, {
      then: () => c.run("top", 4, { say: (i) => String(30 * i), then: () => k.say(T.gentleFind, { then: over }) }),
    });
  };

  return (
    <>
      <Scene>
        <div className="hd-why">
          <Card>
            <MathCard>4 × 30 = 120</MathCard>
            <TrayGrid tray={TRAY_4X30} pitch={pitch} kind="bread" label={T.trayAria(4, 30, "bread")} bars={false} decorate={(p) => ({ glow: p.r < c.shown("top") })} />
          </Card>
          <Card>
            <MathCard>2 × 15 = 30</MathCard>
            <TrayGrid
              tray={TRAY_4X30}
              pitch={pitch}
              kind="bread"
              label={T.claimTrayAria}
              bars={false}
              decorate={(p) => ({ ghost: faded(p), glow: !faded(p) && p.r < c.shown("bottom") })}
            />
          </Card>
          <WhyChooser reasons={REASONS} onPick={pick} prompt={null} right="halfDouble" />
        </div>
      </Scene>
      <Actions>
        {solved && <NextButton onClick={onNext} />}
      </Actions>
      <HdLook />
    </>
  );
}
