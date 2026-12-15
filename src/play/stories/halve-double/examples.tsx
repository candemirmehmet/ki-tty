// The two worked examples with handles: Opa's seed tray (which number to halve) and Oma's Guetzli (x 5 is half
// of x 10), which ends with the chain of every sum of the story and the ticket example.
import { BigButton, KIT, MathCard, PractiseButton, Txt, useKitty } from "../../kit/index.ts";
import { TicketSvg } from "./art.tsx";
import { HandleBoard } from "./handles.tsx";
import type { HandleConfig } from "./handles.tsx";
import { T } from "./text.ts";

const NONE = { rows: false, len: false } as const;

export function PotsStep({ scope, onNext }: { scope: string; onNext: () => void }) {
  const k = useKitty();
  const cfg: HandleConfig = {
    r: 3,
    L: 18,
    kind: "pot",
    pitchOf: () => ({ x: 31, y: 48 }),
    barsOf: () => false,
    handles: (_t, slides) => (slides === 0 ? { rows: true, len: true } : NONE),
    // No hand before she has tried: the choice is hers. After the split pot, the hand shows the other handle.
    guide: (_t, slides, tried) => (slides === 0 && tried ? "len" : null),
    // The right number sits in the middle.
    options: [27, 54, 64],
    choicesAtOnce: false,
    roomAbove: true,
    practice: false,
    oddLine: () => T.potSplit,
    cutLine: () => T.potCut,
    slidLine: () => T.potAsk,
    onRight: () => {
      k.say(T.potRight, { mood: "proud" });
      k.say(T.goOn, { queue: true });
    },
    missLine: (x) => (x === 27 ? T.missHalf(x, "pot") : T.missNear),
    hint: (m) => (m.done ? T.goOn : m.choices ? T.hintPickOnly : m.tray.phase.kind === "slide" ? T.hintPotSlide : T.hintPots),
    help: (m) => (m.done ? T.goOn : m.choices ? T.helpPickOnly : m.tray.phase.kind === "slide" ? T.helpPotSlide : null),
  };
  return (
    <HandleBoard
      cfg={cfg}
      scope={scope}
      actions={(done) =>
        done && (
          <BigButton pop guide onClick={onNext}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )
      }
    />
  );
}

const CHAIN = ["8 × 15 = 4 × 30 = 120", "4 × 25 = 2 × 50 = 100", "3 × 18 = 6 × 9 = 54", "16 × 5 = 8 × 10 = 80"];

/** Every sum of today, and the same trick with tickets: in Franken in German, in lira in Turkish. */
function IdeaChain() {
  const k = useKitty();
  return (
    <div className="hd-chain">
      {CHAIN.map((s, i) => (
        <MathCard key={s} delay={0.12 * i}>
          {s}
        </MathCard>
      ))}
      <div className="hd-tickets">
        <div className="hd-tickets-row">
          {[0, 1, 2, 3].map((i) => (
            <TicketSvg key={i} label={k.t(T.ticketPrice)} />
          ))}
        </div>
        <MathCard delay={0.5}>
          <Txt line={T.ticketMath} />
        </MathCard>
      </div>
    </div>
  );
}

export function IdeaStep({ scope, onPractise }: { scope: string; onPractise: () => void }) {
  const k = useKitty();
  const cfg: HandleConfig = {
    r: 16,
    L: 5,
    kind: "guetzli",
    pitchOf: () => ({ x: 24, y: 24 }),
    barsOf: () => false,
    handles: (_t, slides) => (slides === 0 ? { rows: true, len: false } : NONE),
    guide: (_t, slides) => (slides === 0 ? "rows" : null),
    // The right number is the largest.
    options: [40, 70, 80],
    choicesAtOnce: false,
    roomAbove: false,
    practice: false,
    oddLine: (_axis, t) => T.pOddLen(t.L, "guetzli"),
    cutLine: () => T.pRowCut,
    slidLine: () => T.ideaAsk,
    onRight: () => {
      k.say(T.ideaRight, { mood: "proud" });
      k.say(T.idea, { queue: true });
      k.say(T.ideaUse, { queue: true });
      k.say(T.ideaPractise, { queue: true });
    },
    missLine: (x) => (x === 40 ? T.missHalf(x, "guetzli") : T.missNear),
    hint: (m) => (m.done ? T.hintPractise : m.choices ? T.hintPickOnly : m.tray.phase.kind === "slide" ? T.hintSlide : T.hintIdea),
    help: (m) => (m.done ? T.helpIdeaDone : m.choices ? T.helpPickOnly : m.tray.phase.kind === "slide" ? T.helpSlide : null),
  };
  return (
    <HandleBoard
      cfg={cfg}
      scope={scope}
      actions={(done) => done && <PractiseButton guide onClick={onPractise} />}
      aside={(done) => done && <IdeaChain />}
    />
  );
}
