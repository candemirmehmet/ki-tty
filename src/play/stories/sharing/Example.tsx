// Two shorter worked examples: 20 marbles shared by 5 children (round by round, the totals spoken
// 5, 10, 15, 20) and 17 eggs packed in boxes of 6 (2 boxes, 5 left). No WHY round.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, CountBadge, Hint, MathCard, POP, Scene, Txt, calmMotion, celebrate, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import { EggSvg, KidSvg, Look, MARBLE_COLORS, MarbleSvg } from "./art.tsx";
import { T } from "./text.ts";

export type ExampleId = "marbles" | "eggs";
export const EXAMPLES: readonly ExampleId[] = ["marbles", "eggs"];

const KIDS = 5;
const MARBLES = 20;
const EGGS = 17;
const BOX = 6;

export function SharingExample({ ex, back, children }: { ex: ExampleId; back: ReactNode; children: ReactNode }) {
  const X = T.ex[ex];
  const k = useKitty();
  useEffect(() => {
    k.setHat(null);
    k.say(X.intro, { mood: "curious", then: () => k.say(X.do) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; each example is keyed by its visit
  return ex === "marbles" ? <Marbles back={back}>{children}</Marbles> : <Eggs back={back}>{children}</Eggs>;
}

function Marbles({ back, children }: { back: ReactNode; children: ReactNode }) {
  const X = T.ex.marbles;
  const k = useKitty();
  const [rounds, setRounds] = useState(0);
  const left = MARBLES - rounds * KIDS;
  const done = left === 0;
  useHelp(done ? T.helpChoose : X.help);

  const deal = () => {
    if (done) return;
    k.cut();
    sfx.place();
    const r = rounds + 1;
    setRounds(r);
    if (r * KIDS === MARBLES) {
      celebrate(k, "task");
      k.say(T.num(r * KIDS), { then: () => k.say(X.done, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) }) });
    } else k.say(T.num(r * KIDS), { mood: "happy" });
  };

  return (
    <>
      <Scene>
        <div className="sh-col">
          <div className="sh-ppile" role="img" aria-label={k.t(X.pile(left))}>
            {Array.from({ length: left }, (_, i) => (
              <MarbleSvg key={i} size={22} color={MARBLE_COLORS[i % MARBLE_COLORS.length]} />
            ))}
          </div>
          <div className="sh-kids">
            {Array.from({ length: KIDS }, (_, i) => (
              <div key={i} className="sh-kid" role="img" aria-label={k.t(X.kid(i + 1, rounds))}>
                <KidSvg i={i} size={50} />
                <span className="sh-kid-m">
                  {Array.from({ length: rounds }, (_, j) => (
                    <motion.span
                      key={j}
                      initial={k.calm ? { opacity: 0 } : { y: -30, opacity: 0 }}
                      animate={k.calm ? { opacity: 1 } : { y: 0, opacity: 1 }}
                      transition={calmMotion(k.calm, POP)}
                    >
                      <MarbleSvg size={22} color={MARBLE_COLORS[(j * KIDS + i) % MARBLE_COLORS.length]} />
                    </motion.span>
                  ))}
                </span>
              </div>
            ))}
          </div>
          <div className="sh-ctrl">
            {!done && (
              <span data-guide="tap" className="sh-tap">
                <BigButton tone="sun" onClick={deal}>
                  <Txt line={X.btn} />
                </BigButton>
              </span>
            )}
            {done && (
              <div className="sh-eqs">
                <MathCard delay={0.2}>20 : 5 = 4</MathCard>
                <MathCard delay={0.5}>5 × 4 = 20</MathCard>
              </div>
            )}
          </div>
        </div>
      </Scene>
      <Actions>
        <Hint line={done ? T.hChoose : X.hint} silent />
        {back}
        {done && children}
      </Actions>
      <Look />
    </>
  );
}

function Eggs({ back, children }: { back: ReactNode; children: ReactNode }) {
  const X = T.ex.eggs;
  const k = useKitty();
  const count = useCounting();
  const [boxes, setBoxes] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  // While a box fills, its eggs leave the pile one by one with the counting.
  const filling = busy ? count.shown(`box${boxes - 1}`) : 0;
  const inBoxes = (busy ? boxes - 1 : boxes) * BOX + filling;
  const left = EGGS - inBoxes;
  useHelp(done ? T.helpChoose : X.help);

  const fill = () => {
    if (busy || done) return;
    k.cut();
    const b = boxes + 1;
    setBoxes(b);
    setBusy(true);
    sfx.pop();
    count.run(`box${b - 1}`, BOX, {
      speak: true,
      then: () => {
        setBusy(false);
        sfx.group();
        if (EGGS - b * BOX < BOX) {
          setDone(true);
          celebrate(k, "task");
          k.say(X.done, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
        } else {
          k.react("hop");
          k.say(X.full, { mood: "happy", then: () => k.say(X.again) });
        }
      },
    });
  };

  return (
    <>
      <Scene>
        <div className="sh-col">
          <div className="sh-ppile" role="img" aria-label={k.t(X.pile(left))}>
            {done && (
              <span className="sh-tag">
                <Txt line={T.rest} />
              </span>
            )}
            {Array.from({ length: left }, (_, i) => (
              <EggSvg key={i} size={28} />
            ))}
          </div>
          <div className="sh-boxes">
            {Array.from({ length: boxes }, (_, b) => {
              const n = busy && b === boxes - 1 ? filling : BOX;
              return (
                <div key={b} className="sh-box" role="img" aria-label={k.t(X.box(b + 1, n))}>
                  {Array.from({ length: BOX }, (_, j) => (
                    <span key={j} className="sh-cup">
                      {j < n && <EggSvg size={30} />}
                      {busy && b === boxes - 1 && j < n && <CountBadge n={j + 1} />}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="sh-ctrl">
            {!done && (
              <span data-guide={busy ? undefined : "tap"} className="sh-tap">
                <BigButton tone="sun" onClick={fill} disabled={busy}>
                  <Txt line={X.btn} />
                </BigButton>
              </span>
            )}
            {done && (
              <div className="sh-eqs">
                <MathCard delay={0.2}>17 : 6 = 2 {k.t(T.rest)} 5</MathCard>
                <MathCard delay={0.5}>2 × 6 + 5 = 17</MathCard>
              </div>
            )}
          </div>
        </div>
      </Scene>
      <Actions>
        <Hint line={done ? T.hChoose : X.hint} silent />
        {back}
        {done && children}
      </Actions>
      <Look />
    </>
  );
}
