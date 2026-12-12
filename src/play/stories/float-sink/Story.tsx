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
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Bi, Practice, StepDef } from "../../kit/index.ts";
import { LumpSvg, ShipSvg, ThingPic } from "./art.tsx";
import type { ThingId } from "./art.tsx";
import { EXAMPLES, FsExample } from "./Example.tsx";
import { Lab, labHint } from "./Lab.tsx";
import type { Guess, LabPhase } from "./Lab.tsx";
import { LOOK, MAIN, THINGS } from "./parts.tsx";
import { FsRound, PRACTICE } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "test" | "decide" | "clay" | "why" | "idea" | "examples" | "practice";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpStart },
  { id: "test" }, // KI-tty's rule and the task come from onEnter; the Lab gives the help
  { id: "decide", help: T.helpDecide },
  { id: "clay", line: T.clayIntro }, // help: useHelp in the story, only before the press
  { id: "why", help: T.helpWhy }, // WhyChooser asks on mount
  { id: "idea", help: T.helpIdea },
  { id: "examples", help: T.helpIdea }, // the example says its own opening line
  { id: "practice", help: T.helpIdea }, // the round says its own opening line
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
  const [labPhase, setLabPhase] = useState<LabPhase>("guess");
  // The flooded boat in why "c" is her show: the reason cards are locked until it is over.
  useWatch(flood);
  const pendEx = useRef(0);
  const pendBand = useRef<Band | null>(null);

  const sayIdea = () =>
    k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy", then: () => k.say(T.moreOrPractice) }) });

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      count.clear();
      k.setHat(null);
      setHi(null);
      setFixed(false);
      setPressed(false);
      setFlood(false);
      setLabPhase("guess");
      if (id === "test") k.say(T.claim, { mood: "proud", then: () => k.say(T.doGuess, { mood: "curious" }) });
      if (id === "decide") k.say(T.decideQ, { mood: "proud" });
      if (id === "idea") sayIdea();
      if (id === "examples") setExSeq(pendEx.current);
      if (id === "practice") {
        practice.next(pendBand.current ?? undefined);
        pendBand.current = null;
      }
    },
  });
  // Before the press only: once the boat is in, the Lab is done and KI-tty's closing line moves on in its
  // `then`, which a help line (k.say) on the button would drop.
  useHelp(s.step === "clay" && !pressed ? T.helpPress : null);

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
  // Inside practice: a new round must not hear the last round's pending lines.
  const newRound: Practice<"a" | "b" | "c" | "d"> = {
    ...practice,
    next: (band) => {
      k.cut();
      practice.next(band);
    },
  };
  // One of several ways on, so the show-me hand must not ring it as "the only big button":
  // the kit's finder skips buttons inside .pl-practice.
  const moreBtn = (seq: number) => (
    <span className="pl-practice">
      <BigButton tone="plain" onClick={() => goEx(seq)}>
        <Txt line={T.moreBtn} />
      </BigButton>
    </span>
  );

  const decide = (fits: boolean) => {
    k.cut();
    setHi(null);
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
    k.cut();
    sfx.clack();
    k.react("squash");
    setPressed(true);
    k.say(T.pressed, { mood: "curious" });
  };

  const why = (id: string) => {
    k.cut();
    setFlood(false);
    if (id === "a") {
      k.react("cheer");
      sfx.done();
      sfx.page();
      s.to("idea");
      k.say(T.right, { mood: "happy", then: sayIdea });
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
        <PracticeBar practice={newRound} />
        {moreBtn(0)}
      </FsRound>
    );
  }

  const step = s.step;
  const hint = labHint(labPhase, "each");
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
            teach
            onPhase={setLabPhase}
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
              onPhase={setLabPhase}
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
        {(step === "test" || (step === "clay" && pressed)) && hint && <Hint line={hint} silent />}
        {step === "decide" && !fixed && (
          <>
            <BigButton tone="same" onClick={() => decide(true)}>
              <Txt line={T.fits} />
            </BigButton>
            <BigButton tone="diff" onClick={() => decide(false)}>
              <Txt line={T.fitsNot} />
            </BigButton>
            <Hint line={T.hintDecide} silent />
          </>
        )}
        {step === "clay" && !pressed && (
          <BigButton tone="sun" onClick={press}>
            <Txt line={T.pressBtn} />
          </BigButton>
        )}
        {step === "clay" && !pressed && <Hint line={T.hintPress} silent />}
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
        {step === "why" && <Hint line={T.hintWhy} silent />}
        {step === "idea" && (
          <>
            {moreBtn(0)}
            <PracticeBar practice={toPractice} />
            <Hint line={T.hintIdea} silent />
          </>
        )}
      </Actions>
      <style href="ki-tty-float-sink" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
