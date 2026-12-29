import { useEffect, useRef, useState } from "react";
import { BigButton, KIT, MoreExamples, Person, Txt, afterMisses, celebrate, useKitty, useMisses } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { StampSvg } from "./art.tsx";
import { HomePay, LandPay, YesNo } from "./parts.tsx";
import type { Rel } from "./parts.tsx";
import { KATZEN, POST } from "./money.ts";
import { T } from "./text.ts";

/**
 * Three short scenes: Papa's market purse (the rule wins at home), Oma's letter to Katzenland with stamps
 * 1, 5, 6 (the rule loses), Opa's hat in Katzenland at 8 (the rule wins in a pretend land too).
 */
export const EX_COUNT = 3;

interface ExProps {
  readonly backLine: Bi;
  readonly onBack: () => void;
  readonly onMore?: () => void;
  readonly onPractise: () => void;
}

export function ExampleScene({ idx, ...p }: ExProps & { idx: number }) {
  if (idx === 0) return <MarketEx {...p} />;
  if (idx === 1) return <LetterEx {...p} />;
  return <HatEx {...p} />;
}

/**
 * Back always; "Noch ein Beispiel" and "Jetzt üben" once the example is done. The "◀ ..." text button and
 * "Jetzt üben" without "▶" stay hand-made: the kit's BackArrow and PractiseButton would change what she reads (FT47).
 */
function Nav({ done, backLine, onBack, onMore, onPractise }: ExProps & { done: boolean }) {
  return (
    <div className="coins-acts">
      <BigButton tone="plain" quiet onClick={onBack}>
        ◀ <Txt line={backLine} />
      </BigButton>
      {done && onMore && <MoreExamples line={T.exMore} quiet guide onClick={onMore} />}
      {done && (
        <BigButton tone="go" quiet guide={!onMore} onClick={onPractise}>
          <Txt line={KIT.practise} />
        </BigButton>
      )}
    </div>
  );
}

function MarketEx(p: ExProps) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  useEffect(() => {
    k.setHat(null);
    k.say(T.ex1Scene, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the example's opening line (a new example is a new mount)
  return (
    // Not keyed by language: HomePay keeps Papa's purse through a switch in that language's money (B2).
    <HomePay
      amount={46}
      owner="papa"
      source="bank"
      afterRecipe
      pic={
        <span className="coins-people">
          <Person who="papa" size={40} />
          <Person who="mama" size={40} />
        </span>
      }
      help={T.helpNotes}
      doneHelp={p.onMore ? T.helpExDone : T.helpExDoneLast}
      onDone={(d) => {
        celebrate(k, "step");
        setDone(true);
        k.say(T.ex1Done, { mood: "happy", queue: d.swapped });
      }}
      actions={<Nav done={done} {...p} />}
    />
  );
}

function LetterEx(p: ExProps) {
  const k = useKitty();
  const [ans, setAns] = useState<"yes" | "no" | null>(null);
  const answered = useRef(false);
  const [done, setDone] = useState(false);
  // Her envelopes that were not lighter (B12; the example is one mount).
  const misses = useMisses("letter");
  useEffect(() => {
    k.setHat(null);
    k.say(T.ex2Scene, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the example's opening line

  const answer = (x: "yes" | "no") => {
    // A double tap on the verdict answers once.
    if (answered.current) return;
    answered.current = true;
    k.cut();
    setAns(x);
    k.say(T.ex2Build);
  };
  const onExact = (_list: number[], rel: Rel): boolean => {
    if (rel === "lighter") {
      celebrate(k, "step");
      // Her lighter envelope shows KI-tty's biggest first was not the lightest: KI-tty tumbles (B18).
      k.react("tumble", { item: <StampSvg value={6} width={30} /> });
      setDone(true);
      k.say(T.ex2Done, { mood: "happy", then: () => k.say(ans === "no" ? T.youWereRight : T.goodCheck) });
      return true;
    }
    misses.miss();
    k.say(rel === "same" ? T.same : T.heavier);
    return false;
  };
  return (
    <LandPay
      land={POST}
      amount={10}
      kitty={[6, 1, 1, 1, 1]}
      her="oma"
      open={ans !== null}
      onExact={onExact}
      pic={<Person who="babaanne" size={40} />}
      hint={done ? null : ans === null ? T.hintLightest : T.ex2Build}
      help={done ? (p.onMore ? T.helpExDone : T.helpExDoneLast) : ans === null ? T.ex2Ask : T.ex2Help}
      guideValue={afterMisses(misses.count, undefined, POST.mid)}
      actions={
        <>
          {ans === null && <YesNo onPick={answer} />}
          <Nav done={done} {...p} />
        </>
      }
    />
  );
}

function HatEx(p: ExProps) {
  const k = useKitty();
  const [ans, setAns] = useState<"yes" | "no" | null>(null);
  const answered = useRef(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    k.setHat(null);
    k.say(T.ex3Scene, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the example's opening line

  const answer = (x: "yes" | "no") => {
    if (answered.current) return;
    answered.current = true;
    k.cut();
    setAns(x);
    k.say(T.ex3Build);
  };
  // At 8 biggest first is already the lightest: every exact purse ends the example.
  const onExact = (_list: number[], rel: Rel): boolean => {
    celebrate(k, "step");
    setDone(true);
    k.say(rel === "heavier" ? T.kittyLighter : T.sameLight, {
      then: () => k.say(T.winWhy, { then: () => k.say(ans === "yes" ? T.youWereRight : T.goodCheck) }),
    });
    return true;
  };
  return (
    <LandPay
      land={KATZEN}
      amount={8}
      kitty={[4, 4]}
      her="dede"
      open={ans !== null}
      onExact={onExact}
      pic={<Person who="dede" size={40} />}
      hint={done ? null : ans === null ? T.hintLightest : T.ex3Build}
      help={done ? (p.onMore ? T.helpExDone : T.helpExDoneLast) : ans === null ? T.helpPSteep : T.helpBuild}
      actions={
        <>
          {ans === null && <YesNo onPick={answer} />}
          <Nav done={done} {...p} />
        </>
      }
    />
  );
}
