// Step 8's two checks, shared with the steep practice: pour two plates onto the counter (a carry), and empty the
// Kässeli and let the seller swap (P106). After the pour or swap the bowl numbers light, never a tag; her tag lights
// only when it matches, and on a mismatch she compares the bowls with the tags and picks again (UX B01-8).
import { useState } from "react";
import type { ReactNode } from "react";
import { Hint, MoneyPic, NumberChoices, Piece, Spot, celebrate, fewestPieces, money, stacksOf, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, MoneyPiece } from "../../kit/index.ts";
import { GoodSvg, PiggySvg, PlateMoney } from "./art.tsx";
import type { Good } from "./art.tsx";
import { CounterView, PriceTag, addToBowls, useCounter } from "./Counter.tsx";
import { EMPTY_BOWLS, SMALL, bowlsFor, swapAll, tidyFranken } from "./counter.ts";
import { FOCUS, useFocusTo } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "pick" | "pour" | "show" | "again" | "done";

const tagText = (minor: number): Bi => ({ de: money("de", minor), tr: money("tr", minor) });

/** What every check renders into: the scene part and the actions part, placed by the caller. */
export interface CheckView {
  readonly scene: ReactNode;
  readonly actions: ReactNode;
  readonly done: boolean;
}

export interface PourProps {
  readonly plates: readonly { readonly id: string; readonly pieces: readonly MoneyPiece[]; readonly good?: Good }[];
  readonly total: number;
  readonly options: readonly number[];
  readonly help: Bi;
  readonly right: Bi;
  /** Said after `right`, queued (example 1's "Fertig!"). */
  readonly after?: Bi;
  readonly onDone?: () => void;
  /** Start finished (a practice round kept over a language switch, B2): the total lies as the fewest pieces. */
  readonly done?: boolean;
}

export function usePourCheck({ plates, total, options, help, right, after, onDone, done = false }: PourProps): CheckView {
  const k = useKitty();
  const lang = k.lang;
  const [phase, setPhase] = useState<Phase>(done ? "done" : "pick");
  const [picked, setPicked] = useState<number | null>(done ? total : null);
  const [poured, setPoured] = useState<readonly string[]>(() => (done ? plates.map((p) => p.id) : []));
  const c = useCounter({ lang, source: "plates", swap: true, start: done ? bowlsFor(total, lang) : undefined });
  useHelp(phase === "done" ? (after ?? T.practice.doneHelp) : help);
  // Every part change takes away what had focus (the picked tag, a poured plate): focus goes to the next live part.
  const focusTo = useFocusTo();

  const finish = () => {
    setPhase("done");
    celebrate(k, "step");
    k.say(right, { mood: "happy", queue: true, then: after ? () => k.say(after) : undefined });
    onDone?.();
  };
  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (phase === "pick") {
      setPhase("pour");
      focusTo(FOCUS.plate);
      k.say(T.examples.pour);
      return;
    }
    if (n === total) finish();
    else {
      k.react("wrongPick");
      k.say(T.examples.look);
    }
  };
  const onPlace = (pieceId: string, spotId: string): boolean | void => {
    if (spotId !== "theke" || !pieceId.startsWith("plate:")) return c.place(pieceId, spotId);
    const id = pieceId.slice("plate:".length);
    const plate = plates.find((p) => p.id === id);
    if (!plate || poured.includes(id)) return undefined;
    k.cut();
    const now = [...poured, id];
    setPoured(now);
    const last = now.length === plates.length;
    if (last) setPhase("show");
    // The next plate; after the last one the Franken bowl, where the seller's swap lands (it then takes the focus).
    focusTo(last ? FOCUS.bowl(0) : FOCUS.plate);
    c.lay(addToBowls(c.bowls, plate.pieces), () => {
      if (!last) return;
      if (picked === total) finish();
      else {
        setPhase("again");
        setPicked(null);
        focusTo(FOCUS.choice);
        k.say(T.examples.look, { queue: true });
      }
    });
    return true;
  };

  const lit = phase === "again" || phase === "done";
  const pour = phase === "pour";
  const scene = (
    <CounterView
      c={c}
      lang={lang}
      onPlace={onPlace}
      top={
        <div className="mp-pour-plates">
          {plates.map((p) => {
            const amount = p.pieces.reduce((s, x) => s + x.value, 0);
            const look = (
              <span className="mp-pour-plate">
                {p.good && <GoodSvg good={p.good} size={44} />}
                <PlateMoney lang={lang} pieces={p.pieces} size={30} />
              </span>
            );
            if (poured.includes(p.id)) return <span key={p.id} className="mp-pour-gone" />;
            return pour ? (
              <Piece key={p.id} id={`plate:${p.id}`} label={T.label.plate(amount, amount)} className="mp-plate-piece">
                {look}
              </Piece>
            ) : (
              <span key={p.id} role="img" aria-label={T.label.plate(amount, amount)[lang]}>
                {look}
              </span>
            );
          })}
        </div>
      }
      tag={picked !== null && phase !== "again" ? <PriceTag lang={lang} amount={picked} lit={phase === "done"} small /> : null}
      below={
        pour ? (
          <Spot id="theke" label={T.label.theke} className="mp-theke">
            <span aria-hidden="true">⬇</span>
          </Spot>
        ) : null
      }
      accepts={{ franken: false, rappen: false }}
      locked={!pour}
      lit={lit}
    />
  );
  const actions =
    phase === "pick" || phase === "again" ? (
      <>
        <NumberChoices options={options} onPick={pick} text={tagText} label={T.label.tags} size={56} />
        <Hint line={T.examples.pickHint} />
      </>
    ) : phase === "pour" ? (
      <Hint line={T.examples.pourHint} />
    ) : null;
  return { scene, actions, done: phase === "done" };
}

export interface PiggyProps {
  readonly amount: number;
  readonly options: readonly number[];
  readonly help: Bi;
  readonly right: Bi;
  readonly after?: Bi;
  readonly onDone?: () => void;
  /** Start finished (a practice round kept over a language switch, B2): the amount lies as the fewest pieces. */
  readonly done?: boolean;
}

/** At most 12 coin pictures beside the Kässeli: scenery, the label carries the amount. */
const HEAP = ["c50", "c20", "c10", "c50", "c5", "c20", "c50", "c10"];

export function usePiggyCheck({ amount, options, help, right, after, onDone, done = false }: PiggyProps): CheckView {
  const k = useKitty();
  const lang = k.lang;
  const [phase, setPhase] = useState<Phase>(done ? "done" : "pick");
  const [picked, setPicked] = useState<number | null>(done ? amount : null);
  const c = useCounter({ lang, source: "piggy", swap: false, start: done ? bowlsFor(amount, lang) : undefined });
  useHelp(phase === "done" ? (after ?? T.practice.doneHelp) : help);
  const focusTo = useFocusTo();

  const finish = () => {
    setPhase("done");
    celebrate(k, "step");
    k.say(right, { mood: "happy", queue: true, then: after ? () => k.say(after) : undefined });
    onDone?.();
  };
  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (phase === "pick") {
      setPhase("show");
      // The tag row leaves: focus goes to the Rappen bowl, where the heap lands (the swap then takes it to the Franken).
      focusTo(FOCUS.bowl(1));
      k.say(T.examples.ex2Check);
      const heap = { ...EMPTY_BOWLS, rappen: stacksOf(fewestPieces(amount, SMALL[lang])) };
      const swapped = swapAll(heap, lang);
      const tidy = tidyFranken(swapped, lang);
      // The heap in the Rappen bowl, the swap, then (after one beat) the Franken tidied to 5 and 2.
      c.show(heap, () =>
        c.show(
          swapped,
          () =>
            c.show(tidy, () => {
              if (n === amount) finish();
              else {
                setPhase("again");
                setPicked(null);
                focusTo(FOCUS.choice);
                k.say(T.examples.look, { queue: true });
              }
            }),
          "c100",
        ),
      );
      return;
    }
    if (n === amount) finish();
    else {
      k.react("wrongPick");
      k.say(T.examples.look);
    }
  };

  const lit = phase === "again" || phase === "done";
  const scene = (
    <CounterView
      c={c}
      lang={lang}
      onPlace={c.place}
      top={
        <div className="mp-piggy-row" role="img" aria-label={T.label.piggy(amount)[lang]}>
          <PiggySvg size={100} show={T.label.piggyShow(amount)[lang]} />
          {phase === "pick" && (
            <span className="mp-heap" aria-hidden="true">
              {HEAP.filter((key) => lang === "de" || key !== "c20").map((key, i) => (
                <MoneyPic key={i} lang={lang} piece={{ kind: "coin", value: Number(key.slice(1)) }} size={26} />
              ))}
            </span>
          )}
        </div>
      }
      tag={picked !== null && phase !== "again" ? <PriceTag lang={lang} amount={picked} lit={phase === "done"} small /> : null}
      accepts={{ franken: false, rappen: false }}
      locked
      lit={lit}
    />
  );
  const actions =
    phase === "pick" || phase === "again" ? (
      <>
        <NumberChoices options={options} onPick={pick} text={tagText} label={T.label.tags} size={56} />
        <Hint line={T.examples.pickHint} />
      </>
    ) : null;
  return { scene, actions, done: phase === "done" };
}
