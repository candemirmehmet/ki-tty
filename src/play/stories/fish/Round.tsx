// The plate of fish, the counting help card and a normal practice round (guess, feed, see).
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BackPill,
  Card,
  FishSvg,
  Hint,
  MathCard,
  Pile,
  PlateSvg,
  Scene,
  SHOW_BEAT,
  ToKitty,
  WhyChooser,
  calmMotion,
  pick,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Counting } from "../../kit/index.ts";
import { T } from "./text.ts";

export type Help = { kind: "compare"; have: number; want: number } | { kind: "left"; total: number; gone: number };

export function Plate({
  total,
  eaten,
  hatOn,
  canEat,
  onArrive,
}: {
  total: number;
  eaten: readonly number[];
  hatOn: boolean;
  canEat: (eatenSoFar: number) => boolean;
  onArrive: (i: number) => void;
}) {
  const { calm } = useKitty();
  return (
    <div className="fi-plate-area">
      <div className="fi-row">
        {Array.from({ length: total }, (_, i) =>
          eaten.includes(i) ? (
            <span key={`${total}-${i}`} className="fi-slot" />
          ) : (
            <ToKitty key={`${total}-${i}`} label={T.fish} disabled={!canEat(eaten.length)} onArrive={() => onArrive(i)}>
              <FishSvg size={total > 10 ? 52 : 64} />
            </ToKitty>
          ),
        )}
      </div>
      <AnimatePresence>
        {!hatOn && (
          <motion.div className="fi-plate" exit={calm ? { opacity: 0 } : { y: -300, rotate: -60, opacity: 0 }} transition={calmMotion(calm, { duration: 0.6 })}>
            <PlateSvg />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The visual counting help: fish on the plate against the fish she wants, or what is left after eating. */
export function HelpCard({ help, count }: { help: Help; count: Counting }) {
  return (
    <Card className="fi-help">
      {help.kind === "compare" ? (
        <div className="fi-compare" style={{ gridTemplateColumns: `repeat(${Math.max(help.have, help.want)}, auto)` }}>
          <div className="fi-compare-row" style={{ gridColumn: `1 / span ${help.have}` }}>
            <Pile n={help.have} item={<FishSvg size={44} />} shown={count.shown("help")} />
          </div>
          <div className="fi-compare-row" style={{ gridColumn: `1 / span ${help.want}` }}>
            <Pile n={help.want} item={<FishSvg size={44} ghost />} shown={count.shown("want")} />
          </div>
        </div>
      ) : (
        <Pile n={help.total} item={<FishSvg size={44} />} faded={help.gone} shown={count.shown("help")} />
      )}
    </Card>
  );
}

type Outcome = "left" | "exact" | "short";

/** A practice round: guess first, then feed her and see. */
export function FishRound({ have, want, onBack, bar }: { have: number; want: number; onBack: () => void; bar: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const [phase, setPhase] = useState<"guess" | "feed" | "result">("guess");
  const guessRef = useRef<Outcome | null>(null);
  const [eaten, setEaten] = useState<readonly number[]>([]);
  const eatenRef = useRef(eaten);
  eatenRef.current = eaten;
  const [hatOn, setHatOn] = useState(false);
  const [help, setHelp] = useState<Help | null>(null);
  const outcome: Outcome = have > want ? "left" : have === want ? "exact" : "short";
  const stop = Math.min(have, want);

  useEffect(() => {
    k.setHat(null);
    k.say(pick(T.pScene, want), { mood: "thinking" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: a round remounts (key) for new numbers
  useHelp(phase === "guess" ? T.helpGuess : phase === "feed" ? T.helpFeed : T.helpChoose2);

  const result = outcome === "left" ? T.pLeft : outcome === "exact" ? T.pExact : T.pShort;

  const resolve = () => {
    setPhase("result");
    const choose = () => k.say(T.pNext, { mood: "curious" });
    // Her guess reaction first; KI-tty's own plate show (short) on its own beat, just before the result line
    // (script fish.md, decision 4). Only leaving the round drops this `then`, and that unmounts the plate anyway.
    const show = () => {
      if (outcome !== "short") return;
      setHatOn(true);
      k.setHat(<PlateSvg />);
      k.react("squash");
    };
    if (guessRef.current === outcome) {
      k.react("cheer");
      k.say(T.pYes, {
        mood: "happy",
        then: () => {
          show();
          k.say(result, { mood: outcome === "short" ? "confused" : "happy", then: choose });
        },
      });
    } else {
      k.react("wrongPick");
      setHelp({ kind: "compare", have, want });
      k.say(T.pLook, {
        then: () =>
          count.run("help", have, {
            speak: true,
            then: () =>
              count.run("want", want, {
                speak: true,
                then: () => {
                  show();
                  k.say(result, { then: choose });
                },
              }),
          }),
      });
    }
  };

  const arrive = (i: number) => {
    sfx.chomp();
    k.setMood("happy");
    const next = [...eatenRef.current, i];
    eatenRef.current = next;
    setEaten(next);
    k.later(SHOW_BEAT.beat, () => k.setMood("curious"));
    // After the last chomp and KI-tty's happy face (700 ms), the result.
    if (next.length === stop) k.later(700, resolve);
  };

  return (
    <>
      <Scene>
        <Plate total={have} eaten={eaten} hatOn={hatOn} canEat={(n) => phase === "feed" && n < stop} onArrive={arrive} />
        {/* The want is on the board from the start; the result only after feeding, never before her guess. */}
        <div className="fi-eq">
          <MathCard>
            {have} − {want} = {phase === "result" && outcome !== "short" ? have - want : <span className="fi-q">?</span>}
          </MathCard>
        </div>
        {phase === "guess" && (
          <WhyChooser
            prompt={null}
            right={outcome}
            reasons={[
              { id: "left", text: T.guessLeft },
              { id: "exact", text: T.guessExact },
              { id: "short", text: T.guessShort },
            ]}
            onPick={(id) => {
              k.cut();
              sfx.page();
              guessRef.current = id as Outcome;
              setPhase("feed");
              k.say(T.pFeed, { mood: "curious" });
            }}
          />
        )}
        <Hint key={phase} line={phase === "guess" ? T.guessHint : phase === "feed" ? T.doIt : T.afterHint} silent />
        {help && <HelpCard help={help} count={count} />}
      </Scene>
      <Actions compact>
        <BackPill arrowInName onClick={onBack} />
        {bar}
      </Actions>
    </>
  );
}
