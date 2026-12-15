import { useEffect, useState } from "react";
import {
  Actions,
  BigButton,
  Card,
  Hint,
  KIT,
  MathCard,
  Person,
  Scene,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  shuffle,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Reason } from "../../kit/index.ts";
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
        <BigButton pop onClick={onStart}>
          <Txt line={KIT.start} /> ▶
        </BigButton>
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
  const [order] = useState<Judge[]>(() => shuffle(["same", "fewer"]));
  const [shown, setShown] = useState(false);
  // KI-tty's trick fades three quarters of the tray: her show, so the judge buttons wait for it.
  const [fading, setFading] = useState(false);
  useWatch(fading);
  useEffect(() => {
    if (!fading) return;
    const t = window.setTimeout(() => setFading(false), GHOST_MS);
    return () => window.clearTimeout(t);
  }, [fading]);
  useHelp(shown ? T.helpJudge : null);

  const show = () => {
    k.cut();
    setShown(true);
    if (!k.calm) setFading(true);
    k.say(T.claimDone, { mood: "proud" });
  };
  const judge = (j: Judge) => {
    k.cut();
    if (j === "fewer") {
      sfx.group();
      k.setMood("happy");
      onFewer();
      return;
    }
    // The count starts when the line is over: a line said by the count's `then` would cut it.
    k.say(T.claimCount, {
      mood: "curious",
      then: () => c.run("bright", 2, { say: (i) => String(15 * i), then: () => k.say(T.claimAgreeAsk) }),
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
          <div className="hd-judge">
            {order.map((j) => (
              <BigButton key={j} tone="plain" pop onClick={() => judge(j)}>
                <Txt line={j === "same" ? T.btnSame : T.btnFewer} />
              </BigButton>
            ))}
          </div>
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

  const pick = (id: string) => {
    k.cut();
    if (id === "halfDouble") {
      k.react("cheer");
      setSolved(true);
      k.say(T.whyYes, { mood: "happy" });
      k.say(T.goOn, { queue: true });
      return;
    }
    if (id === "smaller") {
      k.say(T.gentleSmaller, {
        mood: "curious",
        then: () => c.run("bottom", 2, { say: (i) => String(15 * i), then: () => k.say(T.gentleFind) }),
      });
      return;
    }
    k.say(T.gentleAlways, {
      mood: "curious",
      then: () => c.run("top", 4, { say: (i) => String(30 * i), then: () => k.say(T.gentleFind) }),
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
          <WhyChooser reasons={REASONS} onPick={pick} prompt={null} />
        </div>
      </Scene>
      <Actions>
        {solved && (
          <BigButton pop guide onClick={onNext}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
      </Actions>
      <HdLook />
    </>
  );
}
