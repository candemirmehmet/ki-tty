// German compounds: the main board (three first words onto three last words) and the
// invent example (any two of six cards; KI-tty draws it and says whether it is a real word).
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, PickPlace, Piece, Scene, Spot, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, OnPlace } from "../../kit/index.ts";
import { Compose, CompoundWord, DE_ART, LOOK, Pic, joinWord } from "./art.tsx";
import { GLOSS, T } from "./text.ts";

export const FIRSTS = ["Apfel", "Haus", "Hand"] as const;
export const SECONDS = ["Baum", "Tür", "Schuh"] as const;

/** What KI-tty says about a + b: its own line for a real word, else the funny "a kind of b". */
export function compoundLine(a: string, b: string): Bi {
  const w = joinWord([a, b]);
  return T.real[w] ?? T.joinUnknown(w, b, GLOSS[b] ?? b);
}

/** A word card with its picture (none at size 0); the Turkish meaning shows when Turkish is on. */
export function DeCard({ w, size = 44 }: { w: string; size?: number }) {
  const k = useKitty();
  const pic = DE_ART[w];
  return (
    <>
      {pic && size > 0 && <Pic name={pic} size={size} />}
      <span>{w}</span>
      {k.lang === "tr" && GLOSS[w] && <span className="wp-gloss">{GLOSS[w]}</span>}
    </>
  );
}

/** `joined[last] = first`. */
export function JoinBoard({ joined, onPlace }: { joined: Readonly<Record<string, string>>; onPlace: OnPlace }) {
  const k = useKitty();
  const used = Object.values(joined);
  return (
    <PickPlace onPlace={onPlace}>
      <div className="wp-join">
        <div className="wp-tray">
          {FIRSTS.filter((a) => !used.includes(a)).map((a, i) => (
            <Piece key={a} id={a} label={T.part(a)} wiggle={i === 0} layoutId={k.calm ? undefined : `wp-de-${a}`} className="wp-card">
              <DeCard w={a} />
            </Piece>
          ))}
        </div>
        <div className="wp-targets">
          {SECONDS.map((b) => {
            const a = joined[b];
            return (
              <Spot key={b} id={b} label={a ? T.part(joinWord([a, b])) : T.joinOnto(b)} accepts={!a} className="wp-target">
                {a ? (
                  <>
                    <Compose a={DE_ART[a] ?? ""} b={DE_ART[b] ?? ""} size={84} />
                    <CompoundWord parts={[a, b]} />
                  </>
                ) : (
                  <DeCard w={b} size={64} />
                )}
              </Spot>
            );
          })}
        </div>
      </div>
    </PickPlace>
  );
}

const SIX = ["Schnee", "Ball", "Mann", "Fisch", "Stern", "Hut"] as const;
type Slots = { first?: string; last?: string };

/** Extra example: she invents compounds from six cards, as many as she likes. */
export function InventExample({ back, children }: { back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const [slots, setSlots] = useState<Slots>({});
  const [made, setMade] = useState(0);
  const built = slots.first !== undefined && slots.last !== undefined;
  const half = !built && (slots.first !== undefined || slots.last !== undefined);
  useHelp(built ? T.helpInventDone : T.helpInvent);

  useEffect(() => {
    k.setHat(null);
    k.say(T.inventIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (piece: string, spot: string): boolean => {
    k.cut();
    if ((spot !== "first" && spot !== "last") || slots[spot] || built || Object.values(slots).includes(piece)) {
      k.say(T.taken, { mood: "thinking" });
      return false;
    }
    const next: Slots = { ...slots, [spot]: piece };
    setSlots(next);
    if (next.first && next.last) {
      sfx.group();
      k.react("hop");
      const first = made === 0;
      setMade((m) => m + 1);
      k.say(compoundLine(next.first, next.last), {
        mood: "happy",
        then: first ? () => k.say(T.moreOrPractice, { mood: "curious" }) : undefined,
      });
    }
    return true;
  };

  const again = () => {
    k.cut();
    setSlots({});
    k.say(T.inventAgain, { mood: "curious" });
  };

  const slot = (id: "first" | "last", name: Bi) => {
    const w = slots[id];
    return (
      <Spot id={id} label={w ? T.part(w) : name} accepts={!w && !built} className="wp-slot">
        {w ? <DeCard w={w} size={48} /> : <small><Txt line={name} /></small>}
      </Spot>
    );
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="wp-join">
            <div className="wp-tray">
              {SIX.filter((w) => w !== slots.first && w !== slots.last).map((w) => (
                <Piece key={w} id={w} label={T.part(w)} disabled={built} layoutId={k.calm ? undefined : `wp-inv-${w}`} className="wp-card">
                  <DeCard w={w} size={40} />
                </Piece>
              ))}
            </div>
            <div className="wp-slots">
              {slot("first", T.slotFirst)}
              <span aria-hidden="true">+</span>
              {slot("last", T.slotLast)}
              <span aria-hidden="true">=</span>
              <div className="wp-result" role="img" aria-label={built ? joinWord([slots.first ?? "", slots.last ?? ""]) : undefined}>
                {built && slots.first && slots.last && (
                  <>
                    <Compose key={`${slots.first}${slots.last}`} a={DE_ART[slots.first] ?? ""} b={DE_ART[slots.last] ?? ""} size={96} />
                    <CompoundWord parts={[slots.first, slots.last]} />
                  </>
                )}
              </div>
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {back}
        <Hint line={built ? T.doInventNext : half ? T.doInvent2 : T.doInvent} />
        {built && (
          // One of several ways on (build again, more examples, practice): the hand must not pick it.
          <span className="pl-practice">
            <BigButton tone="sun" onClick={again}>
              <Txt line={T.againBuild} />
            </BigButton>
          </span>
        )}
        {made > 0 && children}
      </Actions>
      <style href="ki-tty-word-patterns" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
