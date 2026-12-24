// P01 Einmaleins-Strassen: each row draws its own picture on the hundred board. Every step part mounts fresh per visit
// (key s.visit) and builds its board as if the earlier steps were done (Review Focus 3).
import { motion } from "motion/react";
import { useRef, useState } from "react";
import {
  Actions,
  GridAt,
  HundredBoard,
  Hint,
  JudgeButtons,
  PractiseButton,
  Scene,
  StartButton,
  Txt,
  WhyChooser,
  multiplesOf,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, BoardLayer, HundredBoardProps, Kitty, StepDef } from "../../kit/index.ts";
import { COLOR, DigitStrip, Oma, PencilSvg, RowSign, TrickCard, WayPicture } from "./art.tsx";
import { PracticeView, useTimesPractice } from "./Practice.tsx";
import { FillButton, NextButton, Stage, useActionsFocus, useIdleTap, useKeys, useLanding } from "./stage.tsx";
import { T } from "./text.ts";

type Step = "intro" | "two" | "five" | "nine" | "four" | "both" | "why" | "idea" | "practice";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro.line, mood: "curious", help: T.intro.help },
  { id: "two", kind: "show", line: T.two.watch, help: T.two.help },
  { id: "five", kind: "show", line: T.five.do, help: T.five.help },
  { id: "nine", kind: "show", line: T.nine.watch, help: T.nine.help },
  { id: "four", kind: "decide", line: T.four.claim, mood: "proud", help: T.four.help },
  { id: "both", kind: "show", line: T.both.look, help: T.both.judgeHelp },
  { id: "why", kind: "why", help: T.why.help },
  { id: "idea", kind: "show", mood: "proud", help: T.idea.help },
  { id: "practice", kind: "practice", help: T.practice.help },
];

type Paint = NonNullable<HundredBoardProps["paint"]>;
type Hop = NonNullable<HundredBoardProps["hop"]>;
type Rings = NonNullable<HundredBoardProps["ringSeq"]>;
type Focus = NonNullable<HundredBoardProps["focus"]>;

const fill = (id: string, cells: readonly number[], color: string = COLOR.row): BoardLayer => ({ id, cells, look: "fill", color, state: T.cell.painted });
const rim = (id: string, cells: readonly number[], color: string = COLOR.second): BoardLayer => ({ id, cells, look: "rim", color, state: T.cell.rim });
const dots = (cells: readonly number[]): BoardLayer => ({ id: "two", cells, look: "dots", color: COLOR.dots, state: T.cell.dots });
// Only step two's sign lists numbers (2, 4, 6: KI-tty's three hops). Five and nine show the row name alone, so none of
// her landings is printed beside the board (script steps 3 and 4).
const sign = (r: number) => <RowSign name={T.practice.rowLabel[r]} nums={r === 2 ? [2, 4, 6] : undefined} />;
const onlyTwo = multiplesOf(2).filter((n) => n % 4 !== 0);

/** Closures made at mount (a show's onDone) speak through this, so they use KI-tty as she is when they run. */
function useLive(k: Kitty): { readonly current: Kitty } {
  const r = useRef(k);
  r.current = k;
  return r;
}

export function TimesBoardStory() {
  const k = useKitty();
  const practice = useTimesPractice();
  const sayIdea = () => k.say(T.idea.idea, { mood: "proud", then: () => k.say(T.idea.idea2, { then: () => k.say(T.idea.useful) }) });
  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      if (id === "idea") sayIdea();
      if (id === "practice") practice.start();
    },
  });
  const next = () => s.next();
  switch (s.step) {
    case "intro":
      return (
        <IntroPart
          key={s.visit}
          onStart={() => {
            sfx.meow();
            s.go("two");
          }}
        />
      );
    case "two":
      return <TwoPart key={s.visit} onNext={next} />;
    case "five":
      return <FivePart key={s.visit} onNext={next} />;
    case "nine":
      return <NinePart key={s.visit} onNext={next} />;
    case "four":
      return <FourPart key={s.visit} onNext={next} />;
    case "both":
      return <BothPart key={s.visit} onNext={next} />;
    case "why":
      return (
        <WhyPart
          key={s.visit}
          onRight={() => {
            s.to("idea");
            k.say(T.why.right, { mood: "happy", then: sayIdea });
          }}
        />
      );
    case "idea":
      return <IdeaPart key={s.visit} onPractise={() => s.go("practice")} />;
    case "practice":
      return <PracticeView key={s.visit} p={practice} onBack={() => s.go("idea")} />;
  }
}

function IntroPart({ onStart }: { onStart: () => void }) {
  return (
    <>
      <Scene>
        <Stage col={<Oma size={110} />}>{(pitch) => <HundredBoard pitch={pitch} label={T.board.label} />}</Stage>
      </Scene>
      <Actions compact>
        <StartButton guide onClick={onStart} />
      </Actions>
    </>
  );
}

/** Steps two and five: paint the row, predict the last line, "Fertig malen". Five then shows the 10 row as a rim. */
type RowPhase = "watch" | "tap" | "predict" | "fill" | "paint" | "see" | "ten" | "done";

function RowPart({ r, onNext }: { r: 2 | 5; onNext: () => void }) {
  const k = useKitty();
  const live = useLive(k);
  const count = useCounting();
  const key = useKeys();
  const idle = useIdleTap();
  const two = r === 2;
  const L = two ? T.two : T.five;
  const upTo = two ? 20 : 30;
  const [phase, setPhase] = useState<RowPhase>(two ? "watch" : "tap");
  const [painted, setPainted] = useState<readonly number[]>(two ? [2, 4, 6] : []);
  const [ten, setTen] = useState<readonly number[]>([]);
  // Step two opens with KI-tty's three hops; the step's line says what she does.
  const [hop, setHop] = useState<Hop | null>(() =>
    two
      ? {
          key: key(),
          layer: "row",
          path: [2, 4, 6],
          onDone: () => {
            setPhase("tap");
            live.current.say(T.two.do, { queue: true });
          },
        }
      : null,
  );
  const [paint, setPaint] = useState<Paint | null>(null);
  const [focus, setFocus] = useState<Focus>(() => ({ key: key() }));
  const landing = useLanding({
    r,
    upTo,
    painted,
    setPainted,
    gentle: L.gentle,
    gentleStart: two ? undefined : T.five.gentleStart,
    count,
    done: () => {
      setPhase("predict");
      k.say(L.predict);
    },
  });
  useHelp(phase === "predict" ? L.predictHelp : phase === "fill" ? T.any.fillHint : phase === "done" ? T.any.next : null);

  const onTap = (n: number) => {
    if (phase === "tap") {
      landing.tap(n);
      return;
    }
    if (phase === "done" || phase === "see") {
      idle(phase === "done" ? T.any.next : null);
      return;
    }
    if (phase !== "predict") return;
    k.cut();
    if (n % r === 0) {
      sfx.place();
      setPainted((p) => [...p, n]);
      setPhase("fill");
      k.say(T.any.predictRight);
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(L.predictGentle);
  };
  const paintAll = () => {
    k.cut();
    const all = multiplesOf(r);
    setPainted(all);
    setPaint({
      key: key(),
      layer: "row",
      cells: all.filter((n) => !painted.includes(n)),
      // The picture is named once it is painted (script step 2 flow 4, step 3 flow 3).
      onDone: () => {
        if (two) {
          setPhase("done");
          live.current.say(T.two.see, { then: () => live.current.say(T.any.next) });
          return;
        }
        setPhase("see");
        live.current.say(T.five.see, {
          then: () => {
            // The 10 row hops on as a rim over the 5 colour, both visible.
            const tens = multiplesOf(10);
            setTen(tens);
            setHop({ key: key(), layer: "ten", path: tens, onDone: () => setPhase("done") });
            setPhase("ten");
            live.current.say(T.five.ten, { queue: true, then: () => live.current.say(T.any.next) });
          },
        });
      },
    });
    setPhase("paint");
    setFocus({ key: key() });
  };

  // Fill: no cell counts, so the board is closed and a tap gets the help and the hand from the kit.
  const open = phase === "watch" || phase === "tap" ? (n: number) => n <= upTo : phase === "predict" ? (n: number) => n >= 91 : phase === "fill" ? () => false : undefined;
  const hint: Bi | null = phase === "tap" ? L.hint : phase === "predict" ? T.any.predictHint : null;
  return (
    <>
      <Scene>
        <Stage
          sign={sign(r)}
          col={
            <>
              {hint && <Hint line={hint} />}
              {phase === "fill" && <Hint line={T.any.fillHint} silent />}
              {phase === "done" && <Hint line={T.any.next} silent />}
            </>
          }
        >
          {(pitch) => (
            <HundredBoard
              pitch={pitch}
              label={T.board.label}
              layers={[fill("row", painted), rim("ten", ten)]}
              glow={landing.glow}
              open={open}
              onTap={onTap}
              hop={hop}
              paint={paint}
              focus={focus}
            />
          )}
        </Stage>
      </Scene>
      <Actions compact>
        {phase === "fill" && <FillButton onClick={paintAll} />}
        {phase === "done" && <NextButton onClick={onNext} />}
      </Actions>
    </>
  );
}

function TwoPart({ onNext }: { onNext: () => void }) {
  return <RowPart r={2} onNext={onNext} />;
}

function FivePart({ onNext }: { onNext: () => void }) {
  return <RowPart r={5} onNext={onNext} />;
}

type NinePhase = "watch" | "tap" | "way" | "fill" | "paint" | "ones" | "done";
type WayId = "left" | "right" | "two";

/** The paw's slow dotted way from 18 to 27 after a wrong path picture (not in calm mode: there the two cells ring). */
function DottedWay({ pitch, onDone }: { pitch: number; onDone: () => void }) {
  const pts = Array.from({ length: 6 }, (_, i) => ({ x: (1.5 - i / 5) * pitch, y: (0.5 + i / 5) * pitch }));
  return (
    <GridAt at={{ r: 1, c: 6, rows: 2, cols: 2 }}>
      <svg className="tb-dotted" width={2 * pitch} height={2 * pitch} aria-hidden="true">
        {pts.map((p, i) => (
          <motion.circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={Math.max(3, pitch * 0.09)}
            fill="#6c7bd9"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.25, duration: 0.2 }}
            onAnimationComplete={i === pts.length - 1 ? onDone : undefined}
          />
        ))}
      </svg>
    </GridAt>
  );
}

function NinePart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const live = useLive(k);
  const count = useCounting();
  const key = useKeys();
  const idle = useIdleTap();
  const [phase, setPhase] = useState<NinePhase>("watch");
  const [painted, setPainted] = useState<readonly number[]>([9, 18]);
  const [hop] = useState<Hop>(() => ({
    key: key(),
    layer: "row",
    path: [9, 18],
    onDone: () => {
      setPhase("tap");
      live.current.say(T.nine.do, { queue: true });
    },
  }));
  const [paint, setPaint] = useState<Paint | null>(null);
  const [rings, setRings] = useState<Rings | null>(null);
  const [dotted, setDotted] = useState(0);
  // The dotted way is KI-tty's show: taps are nudges until its last dot is drawn.
  const [dotting, setDotting] = useState(false);
  useWatch(dotting && !k.calm);
  const [ringOnes, setRingOnes] = useState(0);
  const [focus, setFocus] = useState<Focus>(() => ({ key: key() }));
  const landing = useLanding({
    r: 9,
    upTo: 45,
    painted,
    setPainted,
    gentle: T.nine.gentle,
    speakCount: true,
    count,
    done: () => {
      setPhase("way");
      k.say(T.nine.askWay);
    },
  });
  useHelp(phase === "way" ? T.nine.wayHelp : phase === "fill" ? T.any.fillHint : phase === "ones" ? T.nine.onesHelp : phase === "done" ? T.any.next : null);

  const way = (id: WayId) => {
    k.cut();
    if (id === "left") {
      setPhase("fill");
      setFocus({ key: key() });
      k.say(T.nine.wayRightAns);
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    // Normal: the paw's dotted way and the two rings; calm: only the two cells ring (script step 4 flow 3).
    if (!k.calm) {
      setDotted(key());
      setDotting(true);
    }
    setRings({ key: key(), cells: [18, 27] });
    k.say(T.nine.wayGentle);
  };
  const paintAll = () => {
    k.cut();
    const all = multiplesOf(9);
    setPainted(all);
    setPaint({
      key: key(),
      layer: "row",
      cells: all.filter((n) => n > 45),
      onDone: () => {
        setPhase("ones");
        live.current.say(T.nine.digits);
      },
    });
    setRings(null);
    setDotted(0);
    setDotting(false);
    setPhase("paint");
    setFocus({ key: key() });
  };
  const ones = (id: "down" | "up") => {
    k.cut();
    if (id === "down") {
      setRings({ key: key(), cells: [90, 99] });
      setPhase("done");
      setFocus({ key: key() });
      k.say(T.nine.onesRight, { then: () => k.say(T.nine.ninety, { then: () => k.say(T.any.next) }) });
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    setRingOnes((x) => x + 1);
    k.say(T.nine.onesGentle);
  };

  const strip = phase === "ones" || phase === "done";
  // Fill: the Hint speaks "Klick auf Fertig malen", as in steps two, five and four.
  const hint: Bi | null = phase === "tap" ? T.nine.hint : phase === "way" ? T.nine.wayHint : phase === "fill" ? T.any.fillHint : phase === "ones" ? T.nine.onesHint : null;
  return (
    <>
      <Scene>
        <Stage
          sign={sign(9)}
          col={
            <>
              {hint && <Hint line={hint} />}
              {strip && <DigitStrip ringOnes={ringOnes} calm={k.calm} />}
            </>
          }
        >
          {(pitch) => (
            <HundredBoard
              pitch={pitch}
              label={T.board.label}
              layers={[fill("row", painted)]}
              glow={landing.glow}
              open={phase === "watch" || phase === "tap" ? (n) => n <= 50 : phase === "way" || phase === "fill" ? () => false : undefined}
              onTap={(n) => {
                if (phase === "tap") landing.tap(n);
                else if (phase === "ones") idle(T.nine.onesHelp);
                else if (phase === "done") idle(T.any.next);
              }}
              hop={hop}
              paint={paint}
              ringSeq={rings}
              focus={focus}
            >
              {dotted > 0 && !k.calm && <DottedWay key={dotted} pitch={pitch} onDone={() => setDotting(false)} />}
            </HundredBoard>
          )}
        </Stage>
      </Scene>
      <Actions compact>
        {phase === "way" && (
          <JudgeButtons
            size="compact"
            choices={[
              { id: "left", line: T.nine.wayLeft, picture: <WayPicture way="left" /> },
              { id: "right", line: T.nine.wayRight, picture: <WayPicture way="right" /> },
              { id: "two", line: T.nine.wayTwo, picture: <WayPicture way="two" /> },
            ]}
            onPick={way}
          />
        )}
        {phase === "fill" && <FillButton onClick={paintAll} />}
        {phase === "ones" && (
          <JudgeButtons
            size="compact"
            choices={[
              { id: "down", line: T.nine.onesDown },
              { id: "up", line: T.nine.onesUp },
            ]}
            onPick={ones}
          />
        )}
        {phase === "done" && <NextButton onClick={onNext} />}
      </Actions>
    </>
  );
}

type FourPhase = "verdict" | "tap" | "fill" | "paint" | "done";

function FourPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const live = useLive(k);
  const count = useCounting();
  const key = useKeys();
  const idle = useIdleTap();
  const [phase, setPhase] = useState<FourPhase>("verdict");
  const said = useRef<"yes" | "no">("yes");
  const [painted, setPainted] = useState<readonly number[]>([]);
  const [paint, setPaint] = useState<Paint | null>(null);
  const [rings, setRings] = useState<Rings | null>(null);
  const [focus, setFocus] = useState<Focus>(() => ({ key: key() }));
  const landing = useLanding({
    r: 4,
    upTo: 40,
    painted,
    setPainted,
    gentle: T.four.gentle,
    gentleStart: T.four.gentleStart,
    count,
    done: () => setPhase("fill"),
  });
  useHelp(phase === "tap" ? T.four.tapHelp : phase === "fill" ? T.any.fillHint : phase === "done" ? T.any.next : null);

  const pick = (id: "yes" | "no") => {
    k.cut();
    said.current = id;
    setPhase("tap");
    setFocus({ key: key() });
    k.say(id === "yes" ? T.four.checkYes : T.four.checkNo);
  };
  const paintAll = () => {
    k.cut();
    const all = multiplesOf(4);
    setPainted(all);
    setPaint({
      key: key(),
      layer: "row",
      cells: all.filter((n) => n > 40),
      onDone: () => {
        const kk = live.current;
        setPhase("done");
        setRings({ key: key(), cells: [4, 14, 24] });
        kk.react("tumble", { item: <PencilSvg size={40} /> });
        kk.say(T.four.oops, {
          mood: "confused",
          then: () =>
            kk.say(said.current === "no" ? T.four.youRight : T.four.weBoth, {
              mood: "happy",
              then: () => kk.say(T.four.picture, { then: () => kk.say(T.any.next) }),
            }),
        });
      },
    });
    setPhase("paint");
    setFocus({ key: key() });
  };

  const hint: Bi | null = phase === "verdict" ? T.four.hint : phase === "tap" ? T.four.tapHint : phase === "fill" ? T.any.fillHint : null;
  return (
    <>
      <Scene>
        <Stage
          sign={<RowSign name={T.practice.rowLabel[4]} />}
          col={
            <>
              {hint && <Hint line={hint} />}
              {(phase === "verdict" || phase === "done") && <Oma size={96} />}
            </>
          }
        >
          {(pitch) => (
            <HundredBoard
              pitch={pitch}
              label={T.board.label}
              layers={[fill("row", painted)]}
              glow={landing.glow}
              open={phase === "tap" ? (n) => n <= 40 : phase === "verdict" || phase === "fill" ? () => false : undefined}
              onTap={(n) => {
                if (phase === "tap") landing.tap(n);
                else if (phase === "done") idle(T.any.next);
              }}
              paint={paint}
              ringSeq={rings}
              focus={focus}
            />
          )}
        </Stage>
      </Scene>
      <Actions compact>
        {phase === "verdict" && (
          <JudgeButtons
            size="compact"
            choices={[
              { id: "yes", line: T.four.yes },
              { id: "no", line: T.four.no },
            ]}
            onPick={pick}
          />
        )}
        {phase === "fill" && <FillButton onClick={paintAll} />}
        {phase === "done" && <NextButton onClick={onNext} />}
      </Actions>
    </>
  );
}

type BothPhase = "look" | "judge" | "ring" | "ask" | "done";

function BothPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const live = useLive(k);
  const key = useKeys();
  const idle = useIdleTap();
  const four = multiplesOf(4);
  const [phase, setPhase] = useState<BothPhase>("look");
  const [blueRim, setBlueRim] = useState<readonly number[]>([]);
  // The 2 row paints underneath while KI-tty says the step's line; then she judges.
  const [paint] = useState<Paint>(() => ({
    key: key(),
    layer: "two",
    cells: multiplesOf(2),
    onDone: () => {
      setBlueRim(multiplesOf(4));
      setPhase("judge");
      live.current.say(T.both.judge, { queue: true });
    },
  }));
  const [rings, setRings] = useState<Rings | null>(null);
  const [still, setStill] = useState<readonly { n: number; strong?: boolean }[]>([]);
  const [focus, setFocus] = useState<Focus>(() => ({ key: key() }));
  useHelp(phase === "ask" ? T.both.help : phase === "done" ? T.any.next : null);

  // The 4 cells ring one by one (about 11 s; calm: together) under the watch; the ask comes when the rings are over, so
  // her first tap counts (script step 6 flow 2 and 3).
  const judge = (id: "yes" | "no") => {
    k.cut();
    setRings({
      key: key(),
      cells: four,
      onDone: () => {
        setPhase("ask");
        live.current.say(T.both.ask, { queue: true });
      },
    });
    setPhase("ring");
    setFocus({ key: key() });
    k.say(id === "yes" ? T.both.judgeRight : T.both.judgeLook);
  };
  const tap = (n: number) => {
    if (phase === "done") {
      idle(T.any.next);
      return;
    }
    if (phase !== "ask") return;
    k.cut();
    if (n % 2 !== 0) {
      sfx.lookAgain();
      k.react("wrongPick");
      k.say(T.both.gentleWhite);
      return;
    }
    if (n % 4 === 0) {
      sfx.lookAgain();
      k.react("wrongPick");
      k.say(T.both.gentle);
      return;
    }
    sfx.place();
    // The 4 cells keep their rings; her cell rings strong; 6, 10 and 14 ring one by one (the same 6 if she found it).
    setStill([...four.map((x) => ({ n: x })), { n, strong: true }]);
    setRings({ key: key(), cells: [6, 10, 14] });
    setPhase("done");
    k.say(T.both.right, { then: () => k.say(T.both.sum, { then: () => k.say(T.any.next) }) });
  };

  const hint: Bi | null = phase === "judge" ? T.both.judgeHint : phase === "ask" ? T.both.hint : null;
  return (
    <>
      <Scene>
        <Stage
          sign={<RowSign name={T.practice.rowLabel[4]} nums={[4, 8, 12]} />}
          col={
            <>
              {hint && <Hint line={hint} />}
              {phase === "done" && <Hint line={T.any.next} silent />}
            </>
          }
        >
          {(pitch) => (
            <HundredBoard
              pitch={pitch}
              label={T.board.label}
              layers={[dots(multiplesOf(2)), fill("four", four), rim("blue", blueRim, COLOR.dotsRim)]}
              rings={still}
              open={phase === "judge" ? () => false : undefined}
              onTap={tap}
              paint={paint}
              ringSeq={rings}
              focus={focus}
            />
          )}
        </Stage>
      </Scene>
      <Actions compact>
        {phase === "judge" && (
          <JudgeButtons
            size="compact"
            choices={[
              { id: "yes", line: T.both.judgeYes },
              { id: "no", line: T.both.judgeNo },
            ]}
            onPick={judge}
          />
        )}
        {phase === "done" && <NextButton onClick={onNext} />}
      </Actions>
    </>
  );
}

const BOTH_LAYERS: readonly BoardLayer[] = [dots(multiplesOf(2)), fill("four", multiplesOf(4)), rim("blue", multiplesOf(4), COLOR.dotsRim)];

function WhyPart({ onRight }: { onRight: () => void }) {
  const k = useKitty();
  const act = useRef<HTMLDivElement>(null);
  // Entered by "Weiter" (the button left): focus goes to the first card, never to the page.
  useActionsFocus(act, "why");
  const pick = (id: string) => {
    k.cut();
    if (id === "a") {
      k.react("cheer");
      onRight();
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(id === "b" ? T.why.gentleB : T.why.gentleC, { then: () => k.say(T.why.once) });
  };
  return (
    <>
      <Scene>
        <Stage shape="small" col={<Hint line={T.why.hint} silent />}>
          {(pitch) => <HundredBoard pitch={pitch} label={T.board.label} layers={BOTH_LAYERS} />}
        </Stage>
      </Scene>
      <Actions>
        <div ref={act} className="tb-act">
          <WhyChooser
            reasons={[
              { id: "a", text: T.why.a },
              { id: "b", text: T.why.b },
              { id: "c", text: T.why.c },
            ]}
            onPick={pick}
            right="a"
          />
        </div>
      </Actions>
    </>
  );
}

const THUMBS: readonly { readonly id: 2 | 5 | 9 | 4; readonly layers: readonly BoardLayer[] }[] = [
  { id: 2, layers: [fill("row", multiplesOf(2))] },
  { id: 5, layers: [fill("row", multiplesOf(5)), rim("ten", multiplesOf(10))] },
  { id: 9, layers: [fill("row", multiplesOf(9))] },
  { id: 4, layers: [dots(onlyTwo), fill("four", multiplesOf(4))] },
];

function IdeaPart({ onPractise }: { onPractise: () => void }) {
  const act = useRef<HTMLDivElement>(null);
  // Entered from a why card or practice's back arrow (both left): focus goes to "Jetzt üben", never to the page.
  useActionsFocus(act, "idea");
  return (
    <>
      <Scene>
        <Stage
          shape="thumbs"
          col={
            <>
              <TrickCard line={T.idea.card} />
              <Hint line={T.idea.hint} />
            </>
          }
        >
          {(pitch) => (
            <div className="tb-thumbs">
              {THUMBS.map((t) => (
                <div key={t.id} className="tb-thumb">
                  <HundredBoard pitch={pitch} numbers={false} label={T.idea.board[t.id]} layers={t.layers} />
                  <span aria-hidden="true">
                    <Txt line={T.idea.board[t.id]} />
                  </span>
                </div>
              ))}
            </div>
          )}
        </Stage>
      </Scene>
      <Actions compact>
        <div ref={act} className="tb-act">
          <PractiseButton guide onClick={onPractise} />
        </div>
      </Actions>
    </>
  );
}
