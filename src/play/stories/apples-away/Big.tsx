// Big numbers, the owner's 123 - 14: crates of 100, bags of 10, single apples. Opa needs more single
// apples than she has, so a bag goes on the board and is opened. Then the swap: 14 - 123.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  AppleSvg,
  BigButton,
  Card,
  CountBadge,
  Hint,
  KIT,
  MathCard,
  Person,
  PickPlace,
  Piece,
  Scene,
  Spot,
  Txt,
  WhyChooser,
  sfx,
  useKitty,
} from "../../kit/index.ts";
import { ArrowSvg, BagSvg, BoardSvg, CrateSvg, GhostApple, HoleSvg } from "./art.tsx";
import { T } from "./text.ts";

/** a = 100h + 10at + ao, b = 10bt + bo, with bt < at (a bag is left to open) and bo > ao (one must be opened). */
export interface BigNums {
  readonly h: number;
  readonly at: number;
  readonly ao: number;
  readonly bt: number;
  readonly bo: number;
}

type Phase = "give" | "given" | "swap" | "ghost" | "ask" | "count" | "done";

const times = <X,>(n: number, f: (i: number) => X): X[] => Array.from({ length: Math.max(0, n) }, (_, i) => f(i));

export function BigAway({
  h,
  at,
  ao,
  bt,
  bo,
  mode,
  extra,
  doneExtra,
}: BigNums & { mode: "example" | "practice"; extra?: ReactNode; doneExtra?: ReactNode }) {
  const k = useKitty();
  const a = 100 * h + 10 * at + ao;
  const b = 10 * bt + bo;
  const d = a - b;
  const mb = at - bt - 1;
  const ms = 10 + ao - bo;
  const groups = [...times(h, () => 100), ...times(mb, () => 10), ...times(ms, () => 1)];
  const running = groups.reduce<number[]>((acc, g) => [...acc, (acc[acc.length - 1] ?? 0) + g], []);
  const restParts = T.parts({ h, t: mb, o: ms });

  const [phase, setPhase] = useState<Phase>("give");
  const [bags, setBags] = useState(at);
  const [singles, setSingles] = useState(ao);
  const [gaveBags, setGaveBags] = useState(0);
  const [gaveSingles, setGaveSingles] = useState(0);
  const [gaveAll, setGaveAll] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [counted, setCounted] = useState(0);

  useEffect(() => {
    if (mode !== "practice") return;
    k.setHat(null);
    k.say(T.bIntroP(a, b, T.parts({ h, t: at, o: ao })), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Counts the missing apples on: 100, 101, ... with a ding and the number spoken for each group. */
  const countMissing = (then?: () => void) => {
    setRevealed(true);
    setCounted(0);
    running.forEach((v, i) =>
      k.later((i + 1) * 650, () => {
        setCounted(i + 1);
        sfx.ding(i + 1);
        k.say({ de: String(v), tr: String(v) }, { queue: true });
      }),
    );
    if (then) k.later((running.length + 1) * 650 + 200, then);
  };

  const place = (piece: string, spot: string): boolean | void => {
    if (phase === "give") {
      const isBag = piece.startsWith("bag");
      if (spot === "open") {
        if (!isBag) {
          k.say(T.bOnlyBags, { mood: "thinking" });
          return false;
        }
        if (singles >= bo - gaveSingles) {
          k.say(T.bNotNeeded, { mood: "thinking" });
          return false;
        }
        setBags(bags - 1);
        setSingles(singles + 10);
        sfx.snip();
        k.react("hop");
        k.say(T.bOpened, { mood: "happy" });
        return true;
      }
      if (spot !== "opa") return;
      let nb = gaveBags;
      let ns = gaveSingles;
      if (isBag) {
        if (gaveBags >= bt) {
          k.say(T.bTooManyBags, { mood: "thinking" });
          return false;
        }
        nb += 1;
        setBags(bags - 1);
        setGaveBags(nb);
      } else {
        if (gaveSingles >= bo) {
          k.say(T.bEnoughSingles, { mood: "thinking" });
          return false;
        }
        ns += 1;
        setSingles(singles - 1);
        setGaveSingles(ns);
      }
      if (nb === bt && ns === bo) {
        setPhase("given");
        sfx.group();
        k.react("hop");
        k.later(600, () => k.say(T.bLeft(a, b, d, restParts), { mood: "happy" }));
      }
      return true;
    }
    if (spot !== "opa") return;
    if (phase === "swap" && piece === "all") {
      setGaveAll(true);
      k.later(600, () => {
        k.react("search");
        if (mode === "example") {
          setPhase("ghost");
          k.say(T.bEmpty(d), { mood: "confused" });
        } else {
          setPhase("ask");
          k.say(T.bQuestion, { mood: "thinking" });
        }
      });
      return true;
    }
    if (phase === "ghost" && piece === "ghost") {
      setPhase("count");
      k.react("tumble", { item: <GhostApple size={30} /> });
      countMissing(() =>
        k.say(T.bMissing(b, a, d, restParts), {
          queue: true,
          mood: "thinking",
          then: () => {
            setPhase("done");
            k.react("cheer");
            k.say(T.sameIdea, { mood: "proud" });
          },
        }),
      );
      return true;
    }
  };

  const toSwap = () => {
    sfx.page();
    setPhase("swap");
    k.say(T.bSwap(a, b), { mood: "thinking" });
  };

  const pick = (id: string) => {
    if (id === "d") {
      setPhase("count");
      k.react("cheer");
      countMissing(() => k.say(T.pRight(a, b), { queue: true, mood: "happy", then: () => setPhase("done") }));
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    k.react("tumble");
    k.say(id === "zero" ? T.pGentleZero : T.pGentleA(b), {
      then: () => {
        k.setMood("curious");
        countMissing();
      },
    });
  };

  const swapped = phase !== "give" && phase !== "given";
  const giving = phase === "give" || phase === "swap" || phase === "ghost";
  const needOpen = phase === "give" && singles === 0 && gaveSingles < bo;
  const value = swapped ? (revealed ? -d : gaveAll ? 0 : b) : 100 * h + 10 * bags + singles;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="aa-big">
            <Card active={giving} className="aa-big-side">
              <h3>
                <Txt line={T.yourBasket} />
              </h3>
              {!swapped ? (
                <div className="aa-big-have">
                  <div className="aa-big-row">
                    {times(h, (i) => (
                      <span key={i} className="aa-big-crate" role="img" aria-label={k.t(T.crate)}>
                        <CrateSvg size={58} />
                      </span>
                    ))}
                  </div>
                  <div className="aa-big-row">
                    {times(bags, (i) => (
                      <Piece key={`bag${i}`} id={`bag${i}`} label={T.bag} wiggle={phase === "give"} disabled={phase !== "give"}>
                        <BagSvg size={36} />
                      </Piece>
                    ))}
                  </div>
                  <div className="aa-big-row aa-big-singles">
                    {times(singles, (i) => (
                      <Piece key={`s${i}`} id={`s${i}`} label={T.apple} disabled={phase !== "give"}>
                        <AppleSvg size={24} />
                      </Piece>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="aa-big-have">
                  {!gaveAll && (
                    <Piece id="all" label={T.pGiveAll(b)} wiggle={phase === "swap"} className="aa-bundle">
                      <span className="aa-big-row">
                        {times(bt, (i) => (
                          <BagSvg key={`b${i}`} size={32} />
                        ))}
                        {times(bo, (i) => (
                          <AppleSvg key={`a${i}`} size={20} />
                        ))}
                      </span>
                    </Piece>
                  )}
                  {phase === "ghost" && (
                    <Piece id="ghost" label={T.ghost} wiggle className="aa-ghost">
                      <GhostApple size={44} />
                    </Piece>
                  )}
                </div>
              )}
            </Card>
            {!swapped ? (
              <Spot id="open" label={T.board} accepts={phase === "give"} className="aa-big-board">
                <BoardSvg size={58} />
                <span className="aa-big-board-t">
                  <Txt line={T.boardText} />
                </span>
              </Spot>
            ) : (
              <span className="aa-big-arrow">
                <ArrowSvg />
              </span>
            )}
            <Card className="aa-big-side">
              <div className="aa-dede-head">
                <Person who="dede" size={48} />
                <span className="aa-needs">
                  <Txt line={T.dedeNeeds(swapped ? a : b)} />
                </span>
              </div>
              <Spot id="opa" label={T.dedeBasket} accepts={giving} className="aa-dede-spot">
                {!swapped ? (
                  <>
                    <div className="aa-big-row">
                      {times(bt, (i) => (
                        <BagSvg key={i} size={32} ghost={i >= gaveBags} />
                      ))}
                    </div>
                    <div className="aa-big-row">{times(bo, (i) => (i < gaveSingles ? <AppleSvg key={i} size={20} /> : <GhostApple key={i} size={20} />))}</div>
                  </>
                ) : (
                  <>
                    {gaveAll && (
                      <div className="aa-big-row">
                        {times(bt, (i) => (
                          <BagSvg key={`b${i}`} size={30} />
                        ))}
                        {times(bo, (i) => (
                          <AppleSvg key={`a${i}`} size={18} />
                        ))}
                      </div>
                    )}
                    <div className="aa-big-row">
                      {times(h, (i) => (
                        <CrateSvg key={`c${i}`} size={42} ghost />
                      ))}
                      {times(gaveAll ? mb : at, (i) => (
                        <BagSvg key={`g${i}`} size={28} ghost />
                      ))}
                      {times(gaveAll ? ms : ao, (i) => (
                        <GhostApple key={`o${i}`} size={18} />
                      ))}
                    </div>
                  </>
                )}
              </Spot>
            </Card>
            <div className="aa-big-num" data-cold={value < 0}>
              <Txt line={T.thermo} />
              <strong>
                <Txt line={T.value(value)} />
              </strong>
            </div>
          </div>
          {revealed && (
            <div className="aa-under" data-on="true">
              <span className="aa-under-label">
                <Txt line={T.missing} />
              </span>
              {groups.map((g, i) => (
                <span key={i} className="aa-hole">
                  {g === 100 ? (
                    <span className="aa-big-pit">
                      <CrateSvg size={42} ghost />
                    </span>
                  ) : g === 10 ? (
                    <span className="aa-big-pit">
                      <BagSvg size={28} ghost />
                    </span>
                  ) : (
                    <HoleSvg size={30} />
                  )}
                  {i < counted && <CountBadge n={running[i]!} />}
                </span>
              ))}
            </div>
          )}
        </PickPlace>
        {phase === "give" && <Hint line={needOpen ? T.bOpenHint(bo - gaveSingles) : T.bDo(bt, bo)} />}
        {phase === "swap" && <Hint line={T.bDoAll} />}
        {phase === "ghost" && <Hint line={T.doGhost} silent />}
        {phase === "ask" && (
          <WhyChooser
            reasons={[
              { id: "d", text: T.pOptD(d) },
              { id: "zero", text: T.pOptZero },
              { id: "a", text: T.pOptA(a) },
            ]}
            onPick={pick}
            prompt={null}
          />
        )}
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
      <Actions>
        {extra}
        {phase === "given" && (
          <BigButton onClick={toSwap}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
        {phase === "done" && doneExtra}
      </Actions>
    </>
  );
}

export const BIG_LOOK = `
.aa-big { display: flex; align-items: stretch; justify-content: center; gap: 10px; }
.aa-big-side { flex: 1; max-width: 290px; padding: 10px 12px 10px !important; }
.aa-big-side h3 { font-size: 20px !important; margin-bottom: 4px !important; }
.aa-big-have { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.aa-big-row { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 2px 4px; }
.aa-big-singles { max-width: 270px; }
.aa-big-crate { display: inline-flex; }
.aa-big-board { align-self: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 110px; min-height: 120px; padding: 6px; background: #eef6e8; border: 3px dashed #7bb661; border-radius: 22px; }
.aa-big-board-t { font-size: 16px; font-weight: 600; text-align: center; }
.aa-big-arrow { align-self: center; }
.aa-big-num { align-self: center; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 100px; font-size: 16px; text-align: center; }
.aa-big-num strong { font-size: 24px; color: #c43f30; white-space: nowrap; }
.aa-big-num[data-cold="true"] strong { color: #2f5fb3; }
.aa-big-pit { display: inline-flex; padding: 2px 4px; background: #4a3324; border-radius: 12px; }
`;
