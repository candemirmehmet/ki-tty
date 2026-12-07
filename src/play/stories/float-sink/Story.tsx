import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  CountBadge,
  Hint,
  KIT,
  PracticeBar,
  Scene,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Band, Bi, Practice, StepDef } from "../../kit/index.ts";
import { LumpSvg, ShipSvg, ThingPic } from "./art.tsx";
import type { ThingId } from "./art.tsx";
import { EXAMPLES, FsExample } from "./Example.tsx";
import { LOOK, Lab, MAIN, THINGS } from "./parts.tsx";
import type { Guess } from "./parts.tsx";
import { FsRound, PRACTICE } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "test" | "decide" | "clay" | "why" | "idea" | "examples" | "practice";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious" },
  { id: "test" }, // KI-tty's rule and the task come from onEnter
  { id: "decide" },
  { id: "clay", line: T.clayIntro },
  { id: "why" }, // WhyChooser asks on mount
  { id: "idea" },
  { id: "examples" }, // the example says its own opening line
  { id: "practice" }, // the round says its own opening line
];

type Guesses = Readonly<Partial<Record<ThingId, Guess>>>;
const MAIN_IDS = MAIN.map((t) => t.id);
const CLAY_PAIR = [THINGS.clay, THINGS.boat];
const LUMPS = 5;

export function FloatSinkStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const guessed = useRef<Guesses>({});
  const [hi, setHi] = useState<ThingId | null>(null);
  const [fixed, setFixed] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [flood, setFlood] = useState(false);
  const [exSeq, setExSeq] = useState(0);
  const pendEx = useRef(0);
  const pendBand = useRef<Band | null>(null);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      count.clear();
      k.setHat(null);
      setHi(null);
      setFixed(false);
      setPressed(false);
      setFlood(false);
      if (id === "test") k.say(T.claim, { mood: "proud", then: () => k.say(T.doGuess, { mood: "curious" }) });
      if (id === "decide") k.say(T.decideQ, { mood: "proud" });
      if (id === "idea") {
        k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy", then: () => k.say(T.moreOrPractice) }) });
      }
      if (id === "examples") setExSeq(pendEx.current);
      if (id === "practice") {
        practice.next(pendBand.current ?? undefined);
        pendBand.current = null;
      }
    },
  });

  const goEx = (seq: number) => {
    pendEx.current = seq;
    s.go("examples");
  };
  const toPractice: Practice<"a" | "b" | "c" | "d"> = {
    ...practice,
    next: (band) => {
      pendBand.current = band ?? null;
      s.go("practice");
    },
  };
  const moreBtn = (seq: number) => (
    <BigButton tone="plain" onClick={() => goEx(seq)}>
      <Txt line={T.moreBtn} />
    </BigButton>
  );

  const decide = (fits: boolean) => {
    if (!fits) {
      setFixed(true);
      k.react("hop");
      k.say(T.fixedMe, {
        mood: "happy",
        then: () => {
          sfx.page();
          s.go("clay");
        },
      });
      return;
    }
    sfx.lookAgain();
    k.say(T.gentleFits, {
      mood: "thinking",
      then: () => {
        setHi("log");
        k.say(T.logLook, {
          then: () => {
            setHi("stone");
            k.say(T.stoneLook, {
              then: () => {
                setHi(null);
                k.say(T.askAgain, { mood: "curious" });
              },
            });
          },
        });
      },
    });
  };

  const press = () => {
    sfx.clack();
    k.react("squash");
    setPressed(true);
    k.say(T.pressed, { mood: "curious" });
  };

  const why = (id: string) => {
    count.clear();
    if (id === "a") {
      k.react("cheer");
      sfx.done();
      k.say(T.right, {
        mood: "happy",
        then: () => {
          sfx.page();
          s.go("idea");
        },
      });
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    if (id === "b") {
      k.say(T.gentleB, {
        then: () =>
          count.run("ball", LUMPS, {
            speak: true,
            then: () => count.run("boat", LUMPS, { speak: true, then: () => k.say(T.sameLumps, { mood: "curious" }) }),
          }),
      });
    } else {
      k.say(T.gentleC, {
        then: () => {
          sfx.tumble();
          setFlood(true);
          k.later(1300, () => k.say(T.floodSinks, { mood: "curious", then: () => setFlood(false) }));
        },
      });
    }
  };

  if (s.step === "examples") {
    const ex = EXAMPLES[exSeq % EXAMPLES.length] ?? EXAMPLES[0]!;
    return (
      <FsExample key={s.visit} ex={ex}>
        {moreBtn(exSeq + 1)}
        <PracticeBar practice={toPractice} />
      </FsExample>
    );
  }

  if (s.step === "practice" && practice.nums) {
    return (
      <FsRound key={`${s.visit}-${practice.round}`} nums={practice.nums} band={practice.band}>
        <PracticeBar practice={practice} />
        {moreBtn(0)}
      </FsRound>
    );
  }

  const step = s.step;
  const clayGuess: Guesses = guessed.current.clay ? { clay: guessed.current.clay } : {};
  const lumpCard = (key: "ball" | "boat", id: ThingId, word: Bi) => (
    <div className="fs-card" role="img" aria-label={k.t(T.lumps(word))}>
      <ThingPic id={id} size={48} />
      <h3>
        <Txt line={word} />
      </h3>
      <span className="fs-lumps">
        {Array.from({ length: LUMPS }, (_, i) => (
          <span key={i} className="fs-lump">
            <LumpSvg />
            {count.shown(key) > i && <CountBadge n={i + 1} />}
          </span>
        ))}
      </span>
    </div>
  );

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <span className="fs-title">
              <ThingPic id="cork" size={60} />
              <ThingPic id="log" size={60} />
              <ThingPic id="stone" size={60} />
              <ThingPic id="boat" size={60} />
            </span>
          </TitleCard>
        )}
        {step === "test" && (
          <Lab
            key={s.visit}
            things={MAIN}
            mode="each"
            after={(t) => (t.id === "log" ? T.logHuh : t.id === "stone" ? T.stoneHuh : undefined)}
            onDone={(g) => {
              guessed.current = g;
              sfx.group();
              sfx.page();
              s.go("decide");
            }}
          />
        )}
        {step === "decide" && <Lab key={s.visit} things={MAIN} mode="locked" guesses={guessed.current} tested={MAIN_IDS} highlight={hi} />}
        {step === "clay" &&
          (pressed ? (
            <Lab
              key={`${s.visit}-boat`}
              things={CLAY_PAIR}
              mode="each"
              guesses={clayGuess}
              tested={["clay"]}
              after={(t) => (t.id === "boat" ? T.clayFloats : undefined)}
              onDone={() => {
                sfx.group();
                sfx.page();
                s.go("why");
              }}
            />
          ) : (
            <Lab key={s.visit} things={[THINGS.clay]} mode="locked" guesses={clayGuess} tested={["clay"]} />
          ))}
        {step === "why" && (
          <Lab
            key={s.visit}
            things={CLAY_PAIR}
            mode="locked"
            tested={["clay", "boat"]}
            swap={flood ? { boat: "boatFull" } : {}}
            side={
              <div className="fs-side">
                {lumpCard("ball", "clay", T.ball)}
                {lumpCard("boat", "boat", T.boatWord)}
              </div>
            }
          />
        )}
        {step === "idea" && (
          <div className="fs-idea">
            <span role="img" aria-label={k.t(T.ship)}>
              <ShipSvg size={260} />
            </span>
            <p className="fs-rule">
              <Txt line={T.ideaShort} />
            </p>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && (
          <BigButton
            onClick={() => {
              sfx.meow();
              s.go("test");
            }}
          >
            {k.t(KIT.start)} ▶
          </BigButton>
        )}
        {step === "test" && <Hint line={T.doGuess} silent />}
        {step === "decide" && !fixed && (
          <>
            <BigButton tone="same" onClick={() => decide(true)}>
              <Txt line={T.fits} />
            </BigButton>
            <BigButton tone="diff" onClick={() => decide(false)}>
              <Txt line={T.fitsNot} />
            </BigButton>
          </>
        )}
        {step === "clay" && !pressed && (
          <BigButton tone="sun" onClick={press}>
            <Txt line={T.pressBtn} />
          </BigButton>
        )}
        {step === "clay" && pressed && <Hint line={T.doGuessShort} silent />}
        {step === "why" && (
          <WhyChooser
            key={s.visit}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {step === "idea" && (
          <>
            {moreBtn(0)}
            <PracticeBar practice={toPractice} />
          </>
        )}
      </Actions>
      <style href="ki-tty-float-sink" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
