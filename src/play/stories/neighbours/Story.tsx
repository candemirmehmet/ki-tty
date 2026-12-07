import { useEffect, useState } from "react";
import { Actions, BigButton, KIT, PickPlace, Scene, TitleCard, Txt, WhyChooser, sfx, useCounting, useKitty } from "../../kit/index.ts";
import { LOOK, PlaceSvg, StreetIcon } from "./art.tsx";
import { digits, makeSum } from "./logic.ts";
import type { Op } from "./logic.ts";
import { NbRound, PracticeControls, useNbPractice } from "./Round.tsx";
import { Street, Written } from "./Street.tsx";
import { T, join } from "./text.ts";
import { Worker } from "./Worker.tsx";

type Step = "intro" | "street" | "add" | "addDone" | "sub1" | "sub1Done" | "wrong" | "why" | "sub2" | "idea" | "done" | "extra";

const STREET = digits(1234);
const WRONG = makeSum(1234, 567, "−");
const KITTY_RES = [3, 3, 3, 1];
const EXTRAS: readonly { a: number; b: number; op: Op }[] = [
  { a: 1000, b: 1, op: "−" },
  { a: 302, b: 157, op: "−" },
  { a: 999, b: 1, op: "+" },
  { a: 4567, b: 2845, op: "+" },
];
const noPlace = () => undefined;

export function NeighboursStory() {
  const k = useKitty();
  const count = useCounting();
  const pr = useNbPractice();
  const [step, setStep] = useState<Step>("intro");
  const [visited, setVisited] = useState<readonly number[]>([]);
  const [extra, setExtra] = useState(0);

  useEffect(() => {
    k.say(T.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    sfx.meow();
    setStep("street");
    k.say(T.scene);
  };

  const visit = (p: number) => {
    count.clear();
    count.run(`h${p}`, STREET[p] ?? 0, { step: 450 });
    const seen = visited.includes(p) ? visited : [...visited, p];
    setVisited(seen);
    const info = T.houseInfo[p] ?? T.houseInfo[0];
    if (seen.length === 4 && visited.length === 3) k.say(info, { mood: "happy", then: () => k.say(T.rule, { mood: "proud" }) });
    else k.say(info, { mood: "happy" });
  };

  const toWrong = () => {
    setStep("wrong");
    k.react("search");
    k.say(T.claim, { mood: "proud", then: () => k.say(T.claimAsk, { mood: "thinking" }) });
  };

  const decide = (agree: boolean) => {
    count.clear();
    if (!agree) {
      sfx.pop();
      setStep("why");
      return;
    }
    k.setMood("thinking");
    k.say(T.gentleYes);
    k.later(1500, () => count.run("h0", 4, { speak: true, then: () => k.say(T.gentleYesAfter, { mood: "curious" }) }));
  };

  const why = (id: string) => {
    count.clear();
    if (id === "a") {
      k.react("cheer");
      setStep("sub2");
      return;
    }
    k.setMood("confused");
    k.react("tumble", { item: <PlaceSvg place={0} s={2.4} /> });
    if (id === "b") {
      k.say(T.gentleB);
      k.later(2600, () => count.run("h1", 3, { speak: true }));
    } else {
      k.say(T.gentleC);
      k.later(3200, () => count.run("h0", 4, { speak: true }));
    }
    k.later(7000, () => k.setMood("curious"));
  };

  const toMenu = () => {
    setStep("done");
    k.say(T.menu, { mood: "curious" });
  };

  const openExtra = (i: number) => {
    sfx.pop();
    setExtra(i);
    setStep("extra");
  };

  if (pr.p.nums) {
    return (
      <NbRound key={`${pr.op}${pr.p.round}`} a={pr.p.nums.a} b={pr.p.nums.b} op={pr.op}>
        <PracticeControls pr={pr} />
      </NbRound>
    );
  }

  const next = (onClick: () => void) => (
    <BigButton onClick={onClick}>
      <Txt line={T.next} /> ▶
    </BigButton>
  );

  if (step === "add" || step === "addDone")
    return (
      <Worker key="add" a={123} b={89} op="+" onDone={() => { setStep("addDone"); k.say(T.addDone, { mood: "happy" }); }}>
        {step === "addDone" && next(() => setStep("sub1"))}
      </Worker>
    );
  if (step === "sub1" || step === "sub1Done")
    return (
      <Worker key="sub1" a={1234} b={534} op="−" onDone={() => { setStep("sub1Done"); k.say(T.sub1Done, { mood: "happy" }); }}>
        {step === "sub1Done" && next(toWrong)}
      </Worker>
    );
  if (step === "sub2" || step === "idea")
    return (
      <Worker
        key="sub2"
        a={1234}
        b={567}
        op="−"
        intro={T.right}
        onDone={() => { setStep("idea"); k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) }); }}
      >
        {step === "idea" && next(toMenu)}
      </Worker>
    );
  if (step === "extra") {
    const ex = EXTRAS[extra] ?? EXTRAS[0];
    if (ex)
      return (
        <Worker key={`extra${extra}`} a={ex.a} b={ex.b} op={ex.op} intro={T.extraIntro[extra]} onDone={() => k.say(T.extraDone, { mood: "happy" })}>
          <BigButton tone="plain" onClick={toMenu}>
            <Txt line={T.back} />
          </BigButton>
        </Worker>
      );
  }

  const showStreet = step === "street" || step === "wrong" || step === "why";

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <StreetIcon />
          </TitleCard>
        )}

        {showStreet && (
          <PickPlace onPlace={noPlace}>
            <div className="nb-wrap">
              <Street
                h={STREET}
                onHouse={step === "street" ? visit : (p) => count.run(`h${p}`, STREET[p] ?? 0, { speak: true })}
                shown={(p) => count.shown(`h${p}`)}
                top={
                  step === "street"
                    ? undefined
                    : (p) => {
                        const g = WRONG.bd[p] ?? 0;
                        return g > 0 ? <span className="nb-bag">− {g}</span> : null;
                      }
                }
              />
              {step !== "street" && <Written sum={WRONG} res={KITTY_RES} />}
            </div>
          </PickPlace>
        )}

        {step === "done" && (
          <div className="nb-menu">
            <h3>
              <Txt line={T.menuTitle} />
            </h3>
            <div className="nb-cards">
              {EXTRAS.map((e, i) => (
                <button key={i} type="button" className="nb-card" onClick={() => openExtra(i)}>
                  {e.a} {e.op} {e.b}
                </button>
              ))}
            </div>
            <p style={{ margin: 0, fontSize: 18 }}>
              <Txt line={T.pChoose} />
            </p>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {step === "street" && (visited.length < 4 ? <p className="pl-hint"><Txt line={T.visitHint} /></p> : next(() => setStep("add")))}
        {step === "wrong" && (
          <div className="nb-row">
            <BigButton tone="plain" onClick={() => decide(true)}>
              <Txt line={T.yes} />
            </BigButton>
            <BigButton tone="sun" onClick={() => decide(false)}>
              <Txt line={T.no} />
            </BigButton>
          </div>
        )}
        {step === "why" && (
          <WhyChooser
            prompt={join(T.caught, KIT.whyPrompt)}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {step === "done" && <PracticeControls pr={pr} />}
      </Actions>
      <style href="ki-tty-neighbours" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
