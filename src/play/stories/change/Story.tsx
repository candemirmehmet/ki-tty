// B02 Rückgeld am Kiosk: KI-tty's quick 27 is caught on the number line, Opa counts up from the price to a round
// number and on to the note, and counting up turns out to be the same as subtracting. Then she is the seller.
import { useEffect, useRef, useState } from "react";
import {
  Actions,
  Hint,
  JudgeButtons,
  MathCard,
  Person,
  PractiseButton,
  Scene,
  StartButton,
  TitleCard,
  WhyChooser,
  money,
  sfx,
  useHelp,
  useKitty,
  useSteps,
} from "../../kit/index.ts";
import type { Band, StepDef } from "../../kit/index.ts";
import { GiftFor, KioskSvg, LOOK, NotePic, Slip, Tagged } from "./art.tsx";
import { ComicPart } from "./Comic.tsx";
import { BothWays, CARDS, CountPart, NOTE, PRICE, SamePart, TestPart } from "./Count.tsx";
import { NextButton, useFocusWhen } from "./parts.tsx";
import { ChangePractice } from "./Practice.tsx";
import { T } from "./text.ts";

type Step = "intro" | "claim" | "test" | "count" | "same" | "why" | "comic" | "idea" | "practice";

// Lines of the show steps are said from onEnter (two in a row, or the part's own); the why prompt by WhyChooser.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro.line, mood: "curious", help: T.intro.help },
  { id: "claim", kind: "decide", mood: "proud", help: T.claim.help },
  { id: "test", kind: "show", help: T.test.help },
  { id: "count", kind: "show", help: T.count.help },
  { id: "same", kind: "decide", help: T.same.help },
  { id: "why", kind: "why", help: T.why.help },
  { id: "comic", kind: "show", help: T.comic.help },
  { id: "idea", kind: "show", mood: "proud", help: T.idea.help },
  { id: "practice", kind: "practice" },
];

/** Steps whose tray or zoom holds one language's money: a language switch starts them again. */
const RESTART: ReadonlySet<Step> = new Set(["count", "comic"]);

export function ChangeStory() {
  const k = useKitty();
  const lang = k.lang;
  // Her verdict in step 2, for the praise in step 3. Any step start clears it, so step 3 from the bar praises nothing.
  const verdict = useRef<"yes" | "no" | null>(null);
  // Practice remounts per visit; the band lives here so «Steiler» survives a way out and back.
  const band = useRef<Band>("normal");
  const [whyDone, setWhyDone] = useState(false);
  const whyNext = useRef<HTMLDivElement>(null);
  // The picked card leaves with WhyChooser: focus goes to Weiter, not to the page.
  useFocusWhen(whyDone, whyNext, "button");
  // After the right card the cards are gone: the help says what is on screen, Weiter.
  useHelp(whyDone ? T.shared.next : null);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      verdict.current = null;
      setWhyDone(false);
      if (id === "claim") k.say(T.claim.scene, { then: () => k.say(T.claim.claim, { mood: "proud" }) });
      if (id === "test") k.say(T.test.line);
      if (id === "count") k.say(T.count.line, { mood: "curious" });
      if (id === "same") k.say(T.same.line);
      if (id === "comic") k.say(T.comic.line, { mood: "happy" });
      if (id === "idea") k.say(T.idea.idea, { mood: "proud", then: () => k.say(T.idea.same, { then: () => k.say(T.idea.useful) }) });
    },
  });
  const step = s.step;

  // Child effects run before the provider's own language effect, so the restart waits a tick: its line then cuts the
  // provider's re-said aside instead of being cut by it.
  const lastLang = useRef(lang);
  useEffect(() => {
    if (lastLang.current === lang) return;
    lastLang.current = lang;
    if (!RESTART.has(step)) return;
    const t = window.setTimeout(() => s.go(step), 0);
    return () => window.clearTimeout(t);
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const look = (
    <style href="ki-tty-change" precedence="default">
      {LOOK}
    </style>
  );
  const next = () => {
    sfx.page();
    s.next();
  };

  if (step === "practice") {
    return (
      <>
        <ChangePractice key={s.visit} band={band} onBack={() => s.go("idea")} />
        {look}
      </>
    );
  }
  if (step === "test") {
    return (
      <>
        <TestPart key={s.visit} saidNo={verdict.current === "no"} onNext={next} />
        {look}
      </>
    );
  }
  if (step === "count") {
    return (
      <>
        <CountPart key={s.visit} onNext={next} />
        {look}
      </>
    );
  }
  if (step === "same") {
    return (
      <>
        <SamePart key={s.visit} onNext={next} />
        {look}
      </>
    );
  }
  if (step === "comic") {
    return (
      <>
        <ComicPart key={s.visit} onNext={next} />
        {look}
      </>
    );
  }

  const claim = (id: "yes" | "no") => {
    k.cut();
    sfx.page();
    verdict.current = id;
    s.to("test");
    k.say(id === "yes" ? T.claim.afterYes : T.claim.afterNo, { then: () => k.say(T.test.line) });
  };
  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      k.react("cheer");
      k.say(T.why.right, { mood: "happy", then: () => k.say(T.shared.next) });
      setWhyDone(true);
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(id === "b" ? T.why.gentleB : T.why.gentleC, { mood: "thinking" });
  };

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <KioskSvg size={140} />
            <Person who="dede" size={72} />
          </TitleCard>
        )}
        {step === "claim" && (
          <div className="ch-row change-claim">
            <KioskSvg size={130} />
            <Person who="dede" size={64} />
            <Person who="papa" size={64} />
            <span className="ch-col" role="img" aria-label={T.label.pin(PRICE)[lang]}>
              <Tagged pic={<GiftFor lang={lang} size={52} />} tag={money(lang, PRICE, { trWhole: true })} />
            </span>
            <span role="img" aria-label={T.label.flag(NOTE)[lang]}>
              <NotePic lang={lang} value={NOTE} size={64} />
            </span>
            <span role="img" aria-label={T.label.slip(CARDS.quick)[lang]}>
              <Slip text={money(lang, CARDS.quick, { trWhole: true })} />
            </span>
          </div>
        )}
        {step === "why" && (
          <div className="ch-col change-why">
            <BothWays />
            {/* The hint stands under the line: beside the three cards it squeezed them to one word a line. */}
            {!whyDone && (
              <div className="ch-row">
                <Hint line={T.why.hint} silent />
              </div>
            )}
          </div>
        )}
        {step === "idea" && (
          <div className="ch-col change-idea">
            <div className="ch-row">
              <MathCard>{CARDS.path}</MathCard>
              <MathCard delay={0.4}>{CARDS.jumps}</MathCard>
            </div>
            <div className="ch-row">
              <MathCard delay={0.8}>{CARDS.minus}</MathCard>
            </div>
          </div>
        )}
      </Scene>
      <Actions compact>
        {step === "intro" && (
          <StartButton
            guide
            onClick={() => {
              sfx.meow();
              s.go("claim");
            }}
          />
        )}
        {step === "claim" && (
          <>
            <JudgeButtons
              key={s.visit}
              choices={[
                { id: "yes", line: T.claim.yes },
                { id: "no", line: T.claim.no },
              ]}
              onPick={claim}
              size="compact"
            />
            <Hint line={T.claim.hint} silent />
          </>
        )}
        {step === "why" &&
          (whyDone ? (
            <div ref={whyNext} style={{ display: "contents" }}>
              <NextButton onNext={next} />
            </div>
          ) : (
            <WhyChooser
              key={s.visit}
              reasons={[
                { id: "a", text: T.whyA },
                { id: "b", text: T.whyB },
                { id: "c", text: T.whyC },
              ]}
              onPick={why}
              prompt={T.why.line}
              right="a"
            />
          ))}
        {step === "idea" && (
          <>
            <PractiseButton guide onClick={() => s.go("practice")} />
            <Hint line={T.idea.hint} silent />
          </>
        )}
      </Actions>
      {look}
    </>
  );
}
