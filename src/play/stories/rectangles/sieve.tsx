import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Grid, GridTap, Hint, Person, Scene, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { GridCell } from "../../kit/index.ts";
import { isPrime, smallestFactor } from "./logic.ts";
import { RectLook } from "./parts.tsx";
import { T } from "./text.ts";

const COLS = 10;
const at = (v: number) => ({ r: Math.floor((v - 1) / COLS), c: (v - 1) % COLS });
const numBi = (v: number) => ({ de: String(v), tr: String(v) });

/**
 * Steep A, the sieve. Part 0: cards 2 to 30. Part 1: cards 2 to 50, where 2 to 30 arrive already sieved with
 * rings on 2, 3 and 5. She chooses each sieve and taps every multiple herself; the board never strikes out for her.
 */
export function SieveRound({ part, onDone, actions }: { part: number; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  const max = part === 0 ? 30 : 50;
  const all = Array.from({ length: max - 1 }, (_, i) => i + 2);
  const [fallen, setFallen] = useState<ReadonlySet<number>>(() => new Set(part === 0 ? [] : all.filter((v) => v <= 30 && !isPrime(v))));
  const [sieves, setSieves] = useState<readonly number[]>(part === 0 ? [] : [2, 3, 5]);
  const [used, setUsed] = useState<readonly number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  useHelp(done ? T.helpPDone : T.helpSieve);
  useEffect(() => {
    k.setHat(null);
    k.say(part === 0 ? T.sieveIntro : T.sieve50Intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const standing = (v: number, f: ReadonlySet<number> = fallen) => v >= 2 && v <= max && !f.has(v);
  const multiples = (p: number, f: ReadonlySet<number> = fallen) => all.filter((v) => v > p && v % p === 0 && standing(v, f));

  const tap = (v: number) => {
    k.cut();
    if (done) return;
    if (fallen.has(v)) {
      sfx.lookAgain();
      k.say(T.sieveFallen, { mood: "thinking" });
      return;
    }
    if (active !== null) {
      if (v === active) {
        k.say(T.sieveChosen(v, multiples(v)));
        return;
      }
      if (v % active === 0) {
        const f = new Set(fallen).add(v);
        setFallen(f);
        if (multiples(active, f).length === 0) {
          sfx.group();
          setActive(null);
          k.say(T.sieveRowDone(active), { mood: "happy" });
        }
        return;
      }
      sfx.lookAgain();
      k.say(T.sieveOff(v, active), { mood: "thinking" });
      return;
    }
    if (!isPrime(v)) {
      sfx.lookAgain();
      k.say(T.sieveComposite(v), { mood: "thinking" });
      return;
    }
    if (multiples(v).length === 0) {
      // No multiple on the board at all (17 up to 30) is a different fact from "the smaller sieves took them".
      k.say(v * 2 > max ? T.sieveAlone(v, max) : T.sieveNothing(v), { mood: "curious" });
      return;
    }
    setActive(v);
    if (!sieves.includes(v)) setSieves([...sieves, v]);
    if (!used.includes(v)) setUsed([...used, v]);
    k.say(T.sieveChosen(v, multiples(v)), { mood: "curious" });
  };

  const finish = () => {
    k.cut();
    const c = all.find((v) => standing(v) && !isPrime(v));
    if (c !== undefined) {
      sfx.lookAgain();
      const a = smallestFactor(c);
      k.say(T.sieveEarly(c, a, c / a), { mood: "thinking" });
      return;
    }
    setDone(true);
    setActive(null);
    sfx.done();
    k.react("cheer");
    k.say(part === 0 ? T.sieveDone30([...used].sort((x, y) => x - y)) : T.sieveDone50, { mood: "proud" });
    k.say(T.pNextDo, { queue: true });
    onDone();
  };

  // The hand: the active sieve's next standing multiple; else the smallest prime p with p x p up to max that
  // still has a standing multiple (a ringed sieve is tapped again); else "Fertig".
  const guide = done
    ? null
    : active !== null
      ? (multiples(active)[0] ?? null)
      : (all.find((p) => isPrime(p) && p * p <= max && standing(p) && multiples(p).length > 0) ?? null);

  const cells: GridCell[] = [
    { id: "n1", ...at(1), pic: <span className="rect-num is-empty" /> },
    ...all.map((v) => ({
      id: `n${v}`,
      ...at(v),
      pic: <span className="rect-num">{v}</span>,
      ghost: fallen.has(v),
      ring: v === active ? ("strong" as const) : sieves.includes(v) ? ("on" as const) : undefined,
    })),
  ];

  return (
    <>
      <Scene>
        <div className="rect-board" data-sieve="">
          <div className="rect-top">
            <Person who="papa" size={44} />
            <div className="rect-top-mid">
              <Hint line={done ? T.pNextDo : T.hintSieve} silent={done} />
            </div>
          </div>
          <Grid rows={max / COLS} cols={COLS} pitch={{ x: 66, y: 62 }} gap={6} cells={cells}>
            {all.map((v) => (
              <GridTap key={v} at={at(v)} label={numBi(v)} onTap={() => tap(v)} guide={guide === v} />
            ))}
          </Grid>
          <BigButton tone="plain" guide={!done && guide === null} disabled={done} onClick={finish}>
            <Txt line={T.flagLabel} />
          </BigButton>
        </div>
      </Scene>
      <Actions compact>{actions}</Actions>
      <RectLook />
    </>
  );
}
