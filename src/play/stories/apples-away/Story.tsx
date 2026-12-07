import { motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  Actions,
  AppleSvg,
  BasketSvg,
  BigButton,
  Card,
  CountBadge,
  Hint,
  KIT,
  MathCard,
  Person,
  PickPlace,
  Piece,
  Pile,
  PlateSvg,
  PracticeBar,
  SameOrDifferent,
  Scene,
  Spot,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  usePractice,
} from "../../kit/index.ts";
import type { Counting, PracticeSpec } from "../../kit/index.ts";
import type { ReactNode } from "react";
import { ArrowSvg, GhostApple, GhostGuetzli, GuetzliHole, GuetzliSvg, HoleSvg, Thermo } from "./art.tsx";
import { T } from "./text.ts";

type ExText = (typeof T)["exTen"];
type ExDef = {
  have: number;
  give: number;
  who: "mama" | "babaanne";
  item: (size: number) => ReactNode;
  ghost: (size: number) => ReactNode;
  hole: (size: number) => ReactNode;
  bowl: ReactNode;
  t: ExText;
};

/** The worked examples after the first scene: the owner's 10 apples, and Guetzli for Babaanne. */
const EXAMPLES: readonly ExDef[] = [
  {
    have: 10,
    give: 3,
    who: "mama",
    item: (s) => <AppleSvg size={s} />,
    ghost: (s) => <GhostApple size={s} />,
    hole: (s) => <HoleSvg size={s} />,
    bowl: <BasketSvg />,
    t: T.exTen,
  },
  {
    have: 6,
    give: 4,
    who: "babaanne",
    item: (s) => <GuetzliSvg size={s} />,
    ghost: (s) => <GhostGuetzli size={s} />,
    hole: (s) => <GuetzliHole size={s} />,
    bowl: <PlateSvg />,
    t: T.exGuetzli,
  },
];

type Step = "intro" | "a" | "b" | "claim" | "why" | "done";

const A_IDS = ["a0", "a1", "a2", "a3", "a4"] as const;
const B_IDS = ["b0", "b1"] as const;
const SPRING = { type: "spring", stiffness: 320, damping: 13 } as const;

// At least 2 given and 2 missing, so German never needs "1 Apfel" in the shared lines.
const PRACTICE: PracticeSpec<"a" | "b"> = {
  normal: { a: [4, 10], b: [2, 8] },
  steep: { a: [11, 20], b: [4, 15] },
  where: (n, band) => n.a - n.b >= 2 && n.a - n.b <= (band === "steep" ? 9 : 6),
};

export function ApplesAwayStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [step, setStep] = useState<Step>("intro");
  const [aGiven, setAGiven] = useState<readonly string[]>([]);
  const [bGiven, setBGiven] = useState<readonly string[]>([]);
  const [holes, setHoles] = useState(0);
  const [ex, setEx] = useState<number | null>(null);
  const lid = (s: string) => (k.calm ? undefined : s);

  useEffect(() => {
    k.say(T.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (ex !== null) {
    const last = ex + 1 >= EXAMPLES.length;
    return (
      <>
        <Example
          key={ex}
          def={EXAMPLES[ex]!}
          onMore={() => setEx(last ? 0 : ex + 1)}
          onPractice={() => {
            setEx(null);
            practice.next();
          }}
        />
        <style href="ki-tty-apples-away" precedence="default">
          {LOOK}
        </style>
      </>
    );
  }

  const start = () => {
    sfx.meow();
    setStep("a");
    k.say(T.sceneA, { mood: "curious" });
  };

  const toB = () => {
    sfx.whoosh();
    setStep("b");
    k.say(T.sceneB, { mood: "thinking" });
  };

  const toClaim = () => {
    setStep("claim");
    k.setHat(<AppleSvg size={30} />);
    k.react("hop");
    k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "curious" }) });
  };

  const place = (piece: string, spot: string) => {
    if (spot !== "dede") return;
    if (step === "a") {
      if (aGiven.includes(piece)) return;
      if (aGiven.length >= 2) {
        sfx.boing();
        k.say(T.enough);
        return;
      }
      sfx.pop();
      const next = [...aGiven, piece];
      setAGiven(next);
      if (next.length === 2) {
        k.react("hop");
        k.later(700, () => k.say(T.leftA, { mood: "happy" }));
      }
      return;
    }
    if (step !== "b") return;
    if (piece === "ghost") {
      if (holes >= 3) return;
      sfx.boing();
      const n = holes + 1;
      setHoles(n);
      if (n === 1) {
        k.react("search");
        k.say(T.holeOne, { mood: "confused" });
      } else if (n === 2) {
        k.react("squash");
        k.say(T.holeTwo, { mood: "confused" });
      } else {
        k.react("tumble", { item: <GhostApple size={30} /> });
        k.say(T.emptyDone, { mood: "thinking" });
      }
      return;
    }
    if (bGiven.includes(piece)) return;
    sfx.pop();
    const next = [...bGiven, piece];
    setBGiven(next);
    if (next.length === 2) {
      k.later(600, () => {
        k.react("search");
        k.say(T.emptyB, { mood: "confused" });
      });
    }
  };

  const decide = (choice: "same" | "different") => {
    if (choice === "different") {
      sfx.pop();
      setStep("why");
      return;
    }
    k.react("tumble");
    k.say(T.gentleSame, { mood: "thinking" });
    k.later(3200, () => count.run("left", 3, { speak: true, then: () => count.run("holes", 3, { speak: true }) }));
  };

  const why = (id: string) => {
    if (id === "a") {
      k.setHat(null);
      k.react("cheer");
      setStep("done");
      k.say(T.right, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) }) });
      return;
    }
    k.setMood("confused");
    k.react("tumble");
    if (id === "b") {
      k.say(T.gentleB);
      count.run("left", 3, { then: () => count.run("holes", 3) });
    } else {
      k.say(T.gentleC);
      count.run("holes", 3, { speak: true });
    }
    k.later(3000, () => k.setMood("curious"));
  };

  if (practice.nums) {
    return (
      <>
        <AwayRound key={practice.round} a={practice.nums.a} b={practice.nums.b} steep={practice.band === "steep"} />
        <Actions>
          <PracticeBar practice={practice} />
          <BigButton tone="plain" onClick={() => setEx(0)}>
            <Txt line={T.seeExamples} />
          </BigButton>
        </Actions>
        <style href="ki-tty-apples-away" precedence="default">
          {LOOK}
        </style>
      </>
    );
  }

  const inA = step === "a";
  const have = inA ? A_IDS.filter((x) => !aGiven.includes(x)) : B_IDS.filter((x) => !bGiven.includes(x));
  const given = inA ? aGiven : bGiven;
  const want = inA ? 2 : 5;
  const thermo = inA ? 5 - aGiven.length : 2 - bGiven.length - holes;
  const showGhost = step === "b" && have.length === 0 && holes < 3;
  const aReady = inA && aGiven.length === 2;
  const bReady = step === "b" && holes === 3;

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <AppleSvg size={60} />
            <AppleSvg size={60} />
            <GhostApple size={60} />
            <Person who="dede" size={80} />
          </TitleCard>
        )}
        {(step === "a" || step === "b") && (
          <PickPlace onPlace={place}>
            <div className="aa-table">
              <Card active={!aReady && !bReady} className="aa-side">
                <h3>
                  <Txt line={T.yourBasket} />
                </h3>
                <div className="aa-basket">
                  <div className="aa-in">
                    {have.map((id) => (
                      <Piece key={`${step}-${id}`} id={id} label={T.apple} layoutId={lid(`${step}-${id}`)} wiggle={!aReady} disabled={aReady}>
                        <AppleSvg size={44} />
                      </Piece>
                    ))}
                    {showGhost && (
                      <Piece key={`ghost-${holes}`} id="ghost" label={T.ghost} wiggle className="aa-ghost">
                        <GhostApple size={44} />
                      </Piece>
                    )}
                  </div>
                  <BasketSvg />
                </div>
              </Card>
              <ArrowSvg />
              <Card className="aa-side">
                <div className="aa-dede-head">
                  <Person who="dede" size={60} />
                  <span className="aa-needs">
                    <Txt line={T.dedeNeeds(want)} />
                  </span>
                </div>
                <Spot id="dede" label={T.dedeBasket} accepts={!aReady && !bReady} className="aa-dede-spot">
                  <div className="aa-slots">
                    {Array.from({ length: want }, (_, i) =>
                      i < given.length ? (
                        <motion.div key={given[i]} layoutId={lid(`${step}-${given[i]}`)} transition={SPRING}>
                          <AppleSvg size={38} />
                        </motion.div>
                      ) : (
                        <div key={`slot-${i}`} className="aa-slot">
                          <GhostApple size={38} />
                        </div>
                      ),
                    )}
                  </div>
                </Spot>
              </Card>
              <Thermo top={5} bottom={5} value={thermo} height={200} />
            </div>
            <div className="aa-under" data-on={step === "b"}>
              {step === "b" && (
                <>
                  <span className="aa-under-label">
                    <Txt line={T.missing} />
                  </span>
                  {Array.from({ length: holes }, (_, i) => (
                    <motion.span
                      key={i}
                      className="aa-hole"
                      initial={k.calm ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                      animate={k.calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                      transition={k.calm ? undefined : SPRING}
                    >
                      <HoleSvg size={48} />
                      <CountBadge n={i + 1} />
                    </motion.span>
                  ))}
                </>
              )}
            </div>
          </PickPlace>
        )}
        {(step === "claim" || step === "why" || step === "done") && <Compare count={count} done={step === "done"} />}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {inA && !aReady && <Hint line={T.doA} />}
        {step === "b" && !showGhost && !bReady && <Hint line={T.doB} />}
        {showGhost && <Hint line={T.doGhost} />}
        {(aReady || bReady) && (
          <BigButton onClick={aReady ? toB : toClaim}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
        {step === "claim" && (
          <>
            <SameOrDifferent onPick={decide} />
            <p className="aa-small">
              <Txt line={T.countHint} />
            </p>
          </>
        )}
        {step === "why" && (
          <WhyChooser
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {step === "done" && (
          <>
            <BigButton tone="sun" onClick={() => setEx(0)}>
              <Txt line={T.moreExample} /> ▶
            </BigButton>
            <PracticeBar practice={practice} />
          </>
        )}
      </Actions>
      <style href="ki-tty-apples-away" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

/** Both kitchens side by side: 3 apples left over against 3 missing. */
function Compare({ count, done }: { count: Counting; done: boolean }) {
  const k = useKitty();
  return (
    <>
      <div className="aa-compare">
        <Card className="aa-cmp">
          <h3>5 − 2</h3>
          <div className="aa-cmp-row">
            <button type="button" className="aa-count" aria-label={k.t(T.countApples)} onClick={() => count.run("left", 3, { speak: true })}>
              <Pile n={3} item={<AppleSvg size={40} />} shown={count.shown("left")} />
              <BasketSvg />
            </button>
            <Thermo top={5} bottom={5} value={3} height={170} />
          </div>
        </Card>
        <Card className="aa-cmp">
          <h3>2 − 5</h3>
          <div className="aa-cmp-row">
            <div className="aa-cmp-left">
              <div className="aa-empty">
                <BasketSvg />
              </div>
              <button type="button" className="aa-count aa-holes" aria-label={k.t(T.countHoles)} onClick={() => count.run("holes", 3, { speak: true })}>
                <Pile n={3} item={<HoleSvg size={44} />} shown={count.shown("holes")} />
              </button>
            </div>
            <Thermo top={5} bottom={5} value={-3} height={170} />
          </div>
        </Card>
      </div>
      {done && (
        <div className="aa-equations">
          <MathCard delay={0.2}>5 − 2 = 3</MathCard>
          <MathCard delay={0.6}>≠</MathCard>
          <MathCard delay={0.4}>2 − 5 = −3</MathCard>
        </div>
      )}
    </>
  );
}

/** A shorter worked example: give `give` of `have`, then the swap, then one line that it is the same idea. */
function Example({ def, onMore, onPractice }: { def: ExDef; onMore: () => void; onPractice: () => void }) {
  const k = useKitty();
  const count = useCounting();
  const { have: big, give: small, t } = def;
  const d = big - small;
  const [phase, setPhase] = useState<"a" | "b" | "done">("a");
  const [gave, setGave] = useState<readonly string[]>([]);
  const [missing, setMissing] = useState(false);
  const lid = (s: string) => (k.calm ? undefined : s);

  useEffect(() => {
    k.setHat(null);
    k.say(t.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const inA = phase === "a";
  const has = inA ? big : small;
  const want = inA ? small : big;
  const ids = Array.from({ length: has }, (_, i) => `${phase === "done" ? "b" : phase}${i}`);
  const left = ids.filter((x) => !gave.includes(x));
  const aReady = inA && gave.length === small;
  const showGhost = phase === "b" && left.length === 0 && !missing;
  const thermo = inA ? big - gave.length : small - gave.length - (missing ? d : 0);
  const locked = aReady || missing;
  const who = def.who;

  const toB = () => {
    sfx.whoosh();
    setGave([]);
    setPhase("b");
    k.say(t.swap, { mood: "thinking" });
  };

  const place = (piece: string, spot: string) => {
    if (spot !== "to" || locked) return;
    if (piece === "ghost") {
      if (!showGhost) return;
      sfx.boing();
      setMissing(true);
      k.react("tumble", { item: def.ghost(30) });
      count.run("holes", d);
      k.say(t.done, {
        mood: "thinking",
        then: () => {
          setPhase("done");
          k.react("cheer");
          k.say(T.sameIdea, { mood: "proud" });
        },
      });
      return;
    }
    if (gave.includes(piece) || gave.length >= small) return;
    sfx.pop();
    const next = [...gave, piece];
    setGave(next);
    if (next.length < small) return;
    if (inA) {
      k.react("hop");
      k.later(600, () => k.say(t.left, { mood: "happy" }));
    } else {
      k.later(600, () => {
        k.react("search");
        k.say(t.empty, { mood: "confused" });
      });
    }
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="aa-table">
            <Card active={!locked && phase !== "done"} className="aa-side">
              <h3>
                <Txt line={t.yours} />
              </h3>
              <div className="aa-basket aa-ex-basket">
                <div className="aa-in">
                  {left.map((id) => (
                    <Piece key={id} id={id} label={t.item} layoutId={lid(`ex-${id}`)} wiggle={!locked} disabled={locked}>
                      {def.item(34)}
                    </Piece>
                  ))}
                  {showGhost && (
                    <Piece id="ghost" label={t.ghost} wiggle className="aa-ghost">
                      {def.ghost(40)}
                    </Piece>
                  )}
                </div>
                {def.bowl}
              </div>
            </Card>
            <ArrowSvg />
            <Card className="aa-side">
              <div className="aa-dede-head">
                <Person who={who} size={60} />
                <span className="aa-needs">
                  <Txt line={t.needs(want)} />
                </span>
              </div>
              <Spot id="to" label={t.spot} accepts={!locked && phase !== "done"} className="aa-dede-spot">
                <div className="aa-slots">
                  {Array.from({ length: want }, (_, i) =>
                    i < gave.length ? (
                      <motion.div key={gave[i]} layoutId={lid(`ex-${gave[i]}`)} transition={SPRING}>
                        {def.item(30)}
                      </motion.div>
                    ) : (
                      <div key={`slot-${i}`} className="aa-slot">
                        {def.ghost(30)}
                      </div>
                    ),
                  )}
                </div>
              </Spot>
            </Card>
            <Thermo top={big} bottom={Math.max(d, 3)} value={thermo} height={200} label={t.thermo} />
          </div>
          <div className="aa-under" data-on={missing}>
            {missing && (
              <>
                <span className="aa-under-label">
                  <Txt line={T.missing} />
                </span>
                <Pile n={d} item={def.hole(36)} shown={count.shown("holes")} />
                {phase === "done" && (
                  <div className="aa-equations">
                    <MathCard delay={0.2}>
                      {big} − {small} = {d}
                    </MathCard>
                    <MathCard delay={0.6}>≠</MathCard>
                    <MathCard delay={0.4}>
                      {small} − {big} = −{d}
                    </MathCard>
                  </div>
                )}
              </>
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {inA && !aReady && <Hint line={t.do} />}
        {phase === "b" && !showGhost && !missing && <Hint line={t.doB} />}
        {showGhost && <Hint line={t.doGhost} />}
        {aReady && (
          <BigButton onClick={toB}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
        {phase === "done" && (
          <>
            <BigButton tone="sun" onClick={onMore}>
              <Txt line={T.moreExample} /> ▶
            </BigButton>
            <BigButton onClick={onPractice}>
              <Txt line={T.toPractice} /> ▶
            </BigButton>
          </>
        )}
      </Actions>
    </>
  );
}

type Panel = "left" | "right";

/** A practice round: left she has a and Dede needs b, right she has b and Dede needs a. */
function AwayRound({ a, b, steep }: { a: number; b: number; steep: boolean }) {
  const k = useKitty();
  const count = useCounting();
  const d = a - b;
  const [given, setGiven] = useState<Readonly<Record<Panel, boolean>>>({ left: false, right: false });
  const [phase, setPhase] = useState<"fill" | "ask" | "done">("fill");
  const [holesShown, setHolesShown] = useState(false);
  const lid = (s: string) => (k.calm ? undefined : s);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene(a, b), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (piece: string, spot: string) => {
    const panel = piece as Panel;
    if (panel !== spot || phase !== "fill" || given[panel]) return;
    sfx.pop();
    const next = { ...given, [panel]: true };
    setGiven(next);
    if (panel === "right") {
      k.react("search");
      k.say(T.pEmpty, { mood: "confused" });
    } else {
      k.react("hop");
    }
    if (next.left && next.right) {
      k.later(1400, () => {
        setPhase("ask");
        if (steep) {
          k.setHat(<AppleSvg size={30} />);
          k.say(T.pDoubt(d), { mood: "proud" });
        } else {
          k.say(T.pQuestion, { mood: "thinking" });
        }
      });
    }
  };

  const pick = (id: string) => {
    setHolesShown(true);
    if (id === "d") {
      sfx.boing();
      setPhase("done");
      k.setHat(null);
      k.react("cheer");
      count.run("holes", d);
      if (steep) k.say(T.pDoubtFixed, { mood: "happy", then: () => k.say(T.pRight(a, b)) });
      else k.say(T.pRight(a, b), { mood: "happy" });
      return;
    }
    k.setMood("confused");
    k.react("tumble");
    k.say(id === "zero" ? T.pGentleZero : id === "a" ? T.pGentleA(b) : T.pGentleSame);
    count.run("holes", d, { speak: true });
    k.later(3000, () => k.setMood("curious"));
  };

  const appleSize = a > 12 ? 18 : a > 7 ? 22 : 28;
  const reasons = steep
    ? [
        { id: "d", text: T.pOptD(d) },
        { id: "zero", text: T.pOptZero },
        { id: "same", text: T.pOptSame(d) },
      ]
    : [
        { id: "d", text: T.pOptD(d) },
        { id: "zero", text: T.pOptZero },
        { id: "a", text: T.pOptA(a) },
      ];

  return (
    <Scene>
      <div className="aa-rounds">
        {(["left", "right"] as const).map((panel) => {
          const has = panel === "left" ? a : b;
          const want = panel === "left" ? b : a;
          const gave = given[panel];
          const keep = panel === "left" ? a - b : 0;
          const got = gave ? b : 0;
          const value = panel === "left" ? (gave ? d : a) : gave ? (holesShown ? -d : 0) : b;
          return (
            <PickPlace key={panel} onPlace={place}>
              <Card active={phase === "fill" && !gave} className="aa-round">
                <h3 className="aa-round-h">
                  <Txt line={T.pHave(has, want)} />
                </h3>
                <div className="aa-round-row">
                  <div className="aa-round-basket">
                    <div className="aa-round-in">
                      {keep > 0 && <Pile n={keep} item={<AppleSvg size={appleSize} />} />}
                      {!gave && (
                        <Piece
                          id={panel}
                          label={panel === "left" ? T.pGive(b) : T.pGiveAll(b)}
                          layoutId={lid(`r-${panel}`)}
                          wiggle={phase === "fill"}
                          className="aa-bundle"
                        >
                          <Pile n={b} item={<AppleSvg size={appleSize} />} />
                        </Piece>
                      )}
                    </div>
                    <BasketSvg />
                  </div>
                  <Spot id={panel} label={T.dedeBasket} accepts={phase === "fill" && !gave} className="aa-round-dede">
                    <Person who="dede" size={44} />
                    <div className="aa-round-slots">
                      {gave && (
                        <motion.div layoutId={lid(`r-${panel}`)} transition={SPRING} className="aa-bundle-in">
                          <Pile n={got} item={<AppleSvg size={appleSize} />} />
                        </motion.div>
                      )}
                      {want - got > 0 && <Pile n={want - got} item={<GhostApple size={appleSize} />} />}
                    </div>
                  </Spot>
                  <Thermo top={a} bottom={Math.max(d, 3)} value={value} height={150} />
                </div>
                <div className="aa-round-under">
                  {panel === "right" && holesShown && <Pile n={d} item={<HoleSvg size={d > 6 ? 30 : 38} />} shown={count.shown("holes")} />}
                </div>
              </Card>
            </PickPlace>
          );
        })}
      </div>
      {phase === "fill" && <Hint line={T.pDo} />}
      {phase === "ask" && <WhyChooser reasons={reasons} onPick={pick} prompt={null} />}
      {phase === "done" && (
        <div className="aa-equations">
          <MathCard delay={0.2}>
            {a} − {b} = {d}
          </MathCard>
          <MathCard delay={0.6}>≠</MathCard>
          <MathCard delay={0.4}>
            {b} − {a} = −{d}
          </MathCard>
        </div>
      )}
    </Scene>
  );
}

const LOOK = `
.aa-table { display: flex; align-items: center; justify-content: center; gap: 14px; }
.aa-side { flex: 1; max-width: 330px; min-height: 230px; }
.aa-basket { position: relative; padding-top: 70px; }
.aa-in { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; padding: 0 16px; }
.aa-ghost { opacity: 0.9; }
.aa-dede-head { display: flex; align-items: center; justify-content: center; gap: 10px; }
.aa-needs { font-size: 20px; font-weight: 600; }
.aa-dede-spot { display: block; width: 100%; margin-top: 6px; padding: 8px; min-height: 110px; background: #fff7e6; border: 3px dashed #d99a55; border-radius: 24px; }
.aa-slots { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
.aa-slot { opacity: 0.8; }
.aa-thermo { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.aa-thermo-value { font-size: 18px; font-weight: 700; color: #c43f30; white-space: nowrap; }
.aa-thermo-value[data-cold="true"] { color: #2f5fb3; }
.aa-under { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 64px; margin-top: 4px; border-top: 8px solid #b8763a; border-radius: 4px; padding-top: 6px; }
.aa-under[data-on="false"] { border-color: transparent; }
.aa-under-label { font-size: 18px; }
.aa-hole { position: relative; display: inline-flex; }
.aa-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.aa-cmp h3 { font-size: 30px; }
.aa-cmp-row { display: flex; align-items: center; justify-content: center; gap: 10px; }
.aa-cmp-left { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.aa-count { position: relative; flex: 1; min-height: 48px; padding: 4px; border: 0; border-radius: 20px; background: transparent; cursor: pointer; }
.aa-count:focus-visible, .aa-count:hover { background: #fff7d1; }
.aa-count .pl-pile { justify-content: center; }
.aa-holes { background: #f3e7dc; }
.aa-empty { opacity: 0.85; }
.aa-equations { display: flex; justify-content: center; align-items: center; gap: 18px; flex-wrap: wrap; }
.aa-small { flex-basis: 100%; margin: 0; font-size: 17px; text-align: center; }
.aa-rounds { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.aa-round { padding: 10px 12px 8px; }
.aa-round-h { font-size: 20px !important; }
.aa-round-row { display: flex; align-items: center; gap: 8px; }
.aa-round-basket { position: relative; flex: 1; padding-top: 74px; min-width: 120px; }
.aa-round-in { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-wrap: wrap-reverse; justify-content: center; align-items: flex-end; gap: 4px; padding: 0 8px; }
.aa-bundle { padding: 4px 6px; background: #fff7d1; border: 3px solid #ffd23f; border-radius: 16px; max-width: 100%; }
.aa-round-dede { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px; min-height: 120px; background: #fff7e6; border: 3px dashed #d99a55; border-radius: 22px; }
.aa-round-slots { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
.aa-bundle-in { padding: 2px 4px; background: #e6f8f6; border-radius: 12px; }
.aa-round-under { display: flex; justify-content: center; min-height: 44px; }
.aa-ex-basket { padding-top: 112px; }
.aa-under .aa-equations { gap: 10px; margin-left: 12px; }
`;
