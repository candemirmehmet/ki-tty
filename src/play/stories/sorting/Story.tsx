import { useRef, useState } from "react";
import {
  Actions,
  BackPill,
  BigButton,
  CountBadge,
  Hint,
  JudgeButtons,
  KIT,
  Person,
  PracticeBar,
  SHOW_BEAT,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  celebrate,
  pick as pickLine,
  sfx,
  useCounting,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { BubbleBoard } from "./Bubble.tsx";
import { IdeaPicture } from "./Idea.tsx";
import { EXAMPLES, SortExample } from "./Example.tsx";
import { MergeTree } from "./Merge.tsx";
import { LOOK, Shelf, ThingSvg } from "./parts.tsx";
import { AFTER1, MERGE, REPLAY, SORTED, START } from "./shelves.ts";
import { KINDS, PRACTICE } from "./draws.ts";
import type { Item } from "./draws.ts";
import { SortRound } from "./Round.tsx";
import { T, pairKey } from "./text.ts";

type Step = "intro" | "walk" | "decide" | "why" | "finish" | "merge" | "idea" | "examples" | "practice";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "walk", kind: "show", line: T.walkIntro },
  { id: "decide", kind: "decide", help: T.helpDecide }, // the claim and the question come from onEnter
  { id: "why", kind: "why", help: T.helpWhy }, // WhyChooser asks on mount
  { id: "finish", kind: "show", line: T.finishGo },
  { id: "merge", kind: "show", line: T.mergeIntro },
  // no kind: PracticeBar stays here under FT47 (helpChoose text.ts:154)
  { id: "idea", help: T.helpChoose }, // the idea, its use and the ways on come from onEnter
  // no kind: PracticeBar stays here under FT47 (helpChoose text.ts:154)
  { id: "examples", help: T.helpChoose }, // the example says its own opening line
  { id: "practice", kind: "practice", help: T.helpChoose }, // the round says its own opening line
];

interface ExNav {
  readonly seq: number;
  readonly start: number;
  readonly from: "idea" | "practice";
}
type PBack = { readonly kind: "idea" } | { readonly kind: "examples"; readonly nav: ExNav };
const EX0: ExNav = { seq: 0, start: 0, from: "idea" };
const PBACK0: PBack = { kind: "examples", nav: EX0 };

export function SortingStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [fixed, setFixed] = useState(false);
  const [replay, setReplay] = useState<{ row: Item[]; pair: number } | null>(null);
  // KI-tty swaps the pots herself in why "c" (her show). It ends with the replay's last frame, with any new
  // pick (`run` moves on, so the old replay's `later`s do nothing), with onEnter, and on unmount (useWatch).
  const [replaying, setReplaying] = useState(false);
  const run = useRef(0);
  // KI-tty checks the pairs herself after "Ja" (why "b": counts them): the choices lock like her show, so a
  // second tap cannot say the line again and restart the count. Set on the pick, cleared just before her
  // closing line; onEnter clears it too, since a step change drops the count's `then`. The ref also holds
  // a tap that lands before the lock renders.
  const [checking, setChecking] = useState(false);
  const checkingNow = useRef(false);
  const lockCheck = (on: boolean) => {
    checkingNow.current = on;
    setChecking(on);
  };
  useWatch(replaying || checking);
  const [exSeq, setExSeq] = useState(0);
  const exNav = useRef<ExNav>(EX0);
  const pendEx = useRef<ExNav | null>(null);
  const seen = useRef(0);
  const pBack = useRef<PBack>(PBACK0);
  const pendP = useRef<{ back?: PBack; band?: Band } | null>(null);

  const sayDecide = () => {
    k.react("dance");
    k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) });
  };
  const sayIdea = () => {
    sfx.group();
    k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { then: () => k.say(T.moreOrPractice) }) });
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      count.clear();
      setFixed(false);
      setReplay(null);
      run.current += 1;
      setReplaying(false);
      lockCheck(false);
      if (id === "decide") sayDecide();
      if (id === "idea") sayIdea();
      if (id === "examples") {
        const nav = pendEx.current ?? EX0;
        pendEx.current = null;
        exNav.current = nav;
        seen.current = Math.max(seen.current, nav.seq + 1);
        setExSeq(nav.seq);
      }
      if (id === "practice") {
        const p = pendP.current;
        pendP.current = null;
        pBack.current = p ? (p.back ?? pBack.current) : PBACK0;
        practice.next(p?.band);
      }
    },
  });

  const showExample = (nav: ExNav) => {
    pendEx.current = nav;
    s.go("examples");
  };
  const goPractice = (back: PBack | undefined, band?: Band) => {
    pendP.current = { back, band };
    s.go("practice");
  };
  const practiceFrom = (back: PBack | undefined): Practice<"n" | "kind"> => ({ ...practice, next: (band) => goPractice(back, band) });
  // One of several ways on: inside .pl-practice the show-me hand does not take it for the only big button.
  const moreBtn = (onClick: () => void) => (
    <span className="pl-practice">
      <BigButton tone="plain" onClick={onClick}>
        <Txt line={T.moreBtn} />
      </BigButton>
    </span>
  );
  const flowTo = (id: Step, line?: Parameters<typeof k.say>[0]) => {
    sfx.page();
    s.to(id);
    if (line) k.say(line, { mood: "curious" });
  };

  const decide = (choice: "sorted" | "notYet") => {
    if (checkingNow.current) return;
    k.cut();
    if (choice === "notYet") {
      k.react("tumble");
      setFixed(true);
      // The buttons are gone now, so nothing can drop this `then`.
      k.say(T.fixedMe, { mood: "happy", then: () => flowTo("why") });
      return;
    }
    k.react("wrongPick");
    lockCheck(true);
    const ok = (i: number) => (AFTER1[i - 1]?.v ?? 0) < (AFTER1[i]?.v ?? 0);
    k.say(T.gentleYes, {
      then: () =>
        count.run("check", AFTER1.length - 1, {
          step: 1500,
          say: (i) => k.t(pickLine(T.pairCheck, pairKey(i, ok(i)))),
          then: () => {
            lockCheck(false);
            k.say(T.checked, { mood: "curious", queue: true });
          },
        }),
    });
  };

  const why = (id: string) => {
    if (checkingNow.current) return;
    k.cut();
    setReplay(null);
    run.current += 1;
    setReplaying(false);
    if (id === "a") {
      celebrate(k, "task");
      s.to("finish");
      k.say(T.right, { mood: "happy", then: () => k.say(T.finishGo, { mood: "curious" }) });
      return;
    }
    k.react("wrongPick");
    if (id === "b") {
      lockCheck(true);
      k.say(T.gentleB, {
        then: () =>
          count.run("pairs", AFTER1.length - 1, {
            speak: true,
            step: 900,
            then: () => {
              lockCheck(false);
              k.say(T.countedB, { mood: "curious", queue: true });
            },
          }),
      });
      return;
    }
    k.say(T.gentleC, {
      then: () => {
        const mine = run.current;
        setReplaying(true);
        REPLAY.forEach((f, i) =>
          k.later(i * SHOW_BEAT.long, () => {
            if (run.current !== mine) return;
            if (f.pair === REPLAY[i - 1]?.pair) sfx.whoosh();
            else sfx.clack();
            setReplay(f);
          }),
        );
        k.later(REPLAY.length * SHOW_BEAT.long, () => {
          if (run.current === mine) setReplaying(false);
        });
        k.later(REPLAY.length * SHOW_BEAT.long + SHOW_BEAT.short, () => {
          if (run.current === mine) k.say(T.replayed, { mood: "curious" });
        });
      },
    });
  };

  const opa = (
    <span className="so-who">
      <Person who="dede" size={60} />
      <Txt line={KIT.dede} />
    </span>
  );
  const style = (
    <style href="ki-tty-sorting" precedence="default">
      {LOOK}
    </style>
  );

  if (s.step === "walk" || s.step === "finish") {
    const walk = s.step === "walk";
    return (
      <>
        <BubbleBoard
          key={`${s.step}-${s.visit}`}
          kind="pot"
          start={walk ? START : AFTER1}
          walk={walk ? 0 : 1}
          pick
          stopAfterFirst={walk}
          demo={walk}
          // The board is done in both: nothing is left to press that could drop the `then`.
          onWalkEnd={() =>
            k.say(T.walkEnd, {
              mood: "happy",
              then: () => {
                flowTo("decide");
                sayDecide();
              },
            })
          }
          onSorted={() => {
            celebrate(k, "task");
            k.say(T.sortedAll, { mood: "proud", then: () => flowTo("merge", T.mergeIntro) });
          }}
          side={opa}
        />
        {style}
      </>
    );
  }

  if (s.step === "merge") {
    const done = () => {
      celebrate(k, "task");
      k.say(T.mergeDone, {
        mood: "proud",
        then: () => {
          sfx.page();
          s.to("idea");
          sayIdea();
        },
      });
    };
    return (
      <>
        <MergeTree key={s.visit} kind="pot" start={MERGE} scale={0.78} demo onDone={done} side={opa} />
        {style}
      </>
    );
  }

  if (s.step === "examples") {
    const ex = EXAMPLES[exSeq % EXAMPLES.length];
    const nav = exNav.current;
    const back = () => {
      if (nav.seq > nav.start) showExample({ ...nav, seq: nav.seq - 1 });
      else if (nav.from === "practice") goPractice(undefined);
      else s.go("idea");
    };
    if (ex) {
      return (
        <>
          <SortExample key={s.visit} ex={ex} back={<BackPill onClick={back} />}>
            {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
            <PracticeBar practice={practiceFrom({ kind: "examples", nav })} />
          </SortExample>
          {style}
        </>
      );
    }
  }

  if (s.step === "practice" && practice.nums) {
    const back = () => {
      const b = pBack.current;
      if (b.kind === "idea") s.go("idea");
      else showExample(b.nav);
    };
    const kind = KINDS[practice.nums.kind] ?? "pot";
    return (
      <>
        <SortRound key={`${s.visit}-${practice.round}`} n={practice.nums.n} kind={kind} steep={practice.band === "steep"}>
          {(done) => (
            <>
              <BackPill onClick={back} />
              <PracticeBar practice={practiceFrom(undefined)} guide={done} />
              {moreBtn(() => showExample({ seq: seen.current, start: seen.current, from: "practice" }))}
            </>
          )}
        </SortRound>
        {style}
      </>
    );
  }

  const step = s.step;
  const check = count.shown("check");
  const pairs = count.shown("pairs");

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            {[3, 5, 1].map((v) => (
              <ThingSvg key={v} kind="pot" v={v} scale={0.8} />
            ))}
          </TitleCard>
        )}

        {(step === "decide" || step === "why") && (
          <div className="so-board">
            {opa}
            {replay ? (
              <Shelf items={replay.row} kind="pot" on={(i) => i === replay.pair || i === replay.pair + 1} />
            ) : (
              <Shelf
                items={AFTER1}
                kind="pot"
                done={(i) => i === AFTER1.length - 1}
                on={(i) => check > 0 && (i === check - 1 || i === check)}
                under={(i) => (
                  <span className="so-mark" data-on={check === i + 1} style={{ position: "relative" }}>
                    {check > i && <Txt line={(AFTER1[i]?.v ?? 0) < (AFTER1[i + 1]?.v ?? 0) ? T.markOk : T.markTurned} />}
                    {pairs > i && <CountBadge n={i + 1} />}
                  </span>
                )}
              />
            )}
          </div>
        )}

        {step === "idea" && <IdeaPicture sorted={SORTED} merge={MERGE} />}
      </Scene>
      <Actions>
        {step === "intro" && (
          <StartButton
            onClick={() => {
              sfx.meow();
              s.go("walk");
            }}
          />
        )}
        {/* Stays mounted through the pair count after "Ja", so the order holds. */}
        {step === "decide" && !fixed && (
          <>
            <JudgeButtons
              choices={[
                { id: "sorted", line: T.yesBtn },
                { id: "notYet", line: T.notYetBtn },
              ]}
              onPick={decide}
            />
            <Hint line={T.checkHint} silent />
          </>
        )}
        {step === "why" && (
          <WhyChooser
            key={s.visit}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            right="a"
            onPick={why}
          />
        )}
        {step === "why" && <Hint line={T.whyHint} silent />}
        {step === "idea" && (
          <>
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            <PracticeBar practice={practiceFrom({ kind: "idea" })} />
            <Hint line={T.chooseHint} silent />
          </>
        )}
      </Actions>
      {style}
    </>
  );
}
