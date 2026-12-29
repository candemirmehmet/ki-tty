// Worked example (a): find page 37 of 64 by opening in the middle and keeping the front or the back half.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Decision, Hint, KIT, Person, Scene, Txt, pick, sfx, useHelp, useKitty } from "../../kit/index.ts";
import { LOOK, NumberLine, OpenBookSvg, Strip, Tap, last, size } from "./parts.tsx";
import type { Bi } from "../../kit/index.ts";
import type { Mark, Span } from "./parts.tsx";
import { T } from "./text.ts";

const TOTAL = 64;
const PAGE = 37;

type Phase = "open" | "choose" | "found";

/** `back` is always in the bar; `menu` and `after` (her next line) come once the page is found. */
export function BookExample({ back: backBtn, menu, after }: { back: ReactNode; menu: ReactNode; after: Bi }) {
  const k = useKitty();
  const [steps, setSteps] = useState<readonly Span[]>([{ lo: 1, hi: TOTAL }]);
  const [marks, setMarks] = useState<readonly Mark[]>([]);
  const [page, setPage] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("open");
  const span = last(steps);
  useHelp(phase === "open" ? T.bHelpOpen : phase === "choose" ? T.bHelpChoose : T.helpMenu);

  useEffect(() => {
    k.setHat(null);
    k.say(T.bIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: an example remounts (key)

  const openMiddle = () => {
    if (phase !== "open") return;
    k.cut();
    const p = Math.ceil((span.lo + span.hi) / 2);
    sfx.whoosh();
    setPage(p);
    if (p === PAGE) {
      setPhase("found");
      setMarks([...marks, { v: p, dir: "hit" }]);
      setSteps([...steps, { lo: p, hi: p }]);
      k.react("cheer");
      k.say(T.bFound, {
        mood: "proud",
        then: () => k.say(after, { mood: "happy" }),
      });
    } else {
      setPhase("choose");
      k.say(pick(T.bOpened, p), { mood: "thinking" });
    }
  };

  const choose = (back: boolean) => {
    if (phase !== "choose" || page === null) return;
    k.cut();
    if (back !== PAGE > page) {
      k.react("wrongPick");
      k.say(back ? pick(T.bGentleBack, page) : T.bGentleFront);
      return;
    }
    sfx.pop();
    const next = back ? { lo: page + 1, hi: span.hi } : { lo: span.lo, hi: page - 1 };
    setSteps([...steps, next]);
    setMarks([...marks, { v: page, dir: back ? "up" : "down" }]);
    setPhase("open");
    k.say(pick(T.bKept, size(next)), { mood: "happy" });
  };

  return (
    <>
      <Scene>
        <div className="hv-board">
          <div className="hv-bookrow">
            <span className="hv-who">
              <Person who="papa" size={64} />
              <Txt line={KIT.papa} />
            </span>
            <span role="img" aria-label={k.t(T.bPage(page))}>
              <OpenBookSvg page={page} />
            </span>
            <span className="hv-goal">
              <Txt line={T.bGoal} />
            </span>
          </div>
          <NumberLine total={TOTAL} span={span} marks={marks} label={T.pages(span.lo, span.hi)} />
          <Strip total={TOTAL} steps={steps} />
        </div>
      </Scene>
      <Actions>
        {backBtn}
        {phase === "open" && (
          <>
            <Tap>
              <BigButton tone="sun" onClick={openMiddle}>
                <Txt line={T.bOpenBtn} />
              </BigButton>
            </Tap>
            <Hint line={T.bOpenHint} />
          </>
        )}
        {phase === "choose" && (
          <>
            {/* Reading order on purpose: the front half is the left of the open book. */}
            <Decision className="pl-decision hv-halves">
              <BigButton tone="plain" onClick={() => choose(false)}>
                ‹ <Txt line={T.bFront} />
              </BigButton>
              <BigButton tone="plain" onClick={() => choose(true)}>
                <Txt line={T.bBack} /> ›
              </BigButton>
            </Decision>
            <Hint line={T.bChooseHint} />
          </>
        )}
        {phase === "found" && (
          <>
            {menu}
            <Hint line={T.menuHint} />
          </>
        )}
      </Actions>
      <style href="ki-tty-halves" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
