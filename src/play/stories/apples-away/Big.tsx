// Big numbers, the owner's 123 - 14: crates of 100, bags of 10, single apples. Opa needs more single
// apples than she has, so a bag goes on the board and is opened. Then the swap: 14 - 123.
// Giving runs in a fixed order (bags, singles, open a bag, singles), and only the next thing is active.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  AppleSvg,
  BigButton,
  Card,
  CountBadge,
  Hint,
  MathCard,
  NextButton,
  Person,
  PickPlace,
  Piece,
  SHOW_BEAT,
  Scene,
  Spot,
  Txt,
  WhyChooser,
  celebrate,
  joined,
  pick as pickLine,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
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
  onDone,
}: BigNums & { mode: "example" | "practice"; extra?: ReactNode; doneExtra?: ReactNode; onDone?: () => void }) {
  const k = useKitty();
  const count = useCounting();
  const a = 100 * h + 10 * at + ao;
  const b = 10 * bt + bo;
  const d = a - b;
  const mb = at - bt - 1;
  const ms = 10 + ao - bo;
  const groups = [...times(h, () => 100), ...times(mb, () => 10), ...times(ms, () => 1)];
  const running = groups.reduce<number[]>((acc, g) => [...acc, (acc[acc.length - 1] ?? 0) + g], []);

  const [phase, setPhase] = useState<Phase>("give");
  const [bags, setBags] = useState(at);
  const [singles, setSingles] = useState(ao);
  const [gaveBags, setGaveBags] = useState(0);
  const [gaveSingles, setGaveSingles] = useState(0);
  const [gaveAll, setGaveAll] = useState(false);
  const [revealed, setRevealed] = useState(false);
  /** KI-tty opens a bag herself: "busy" while she does, "board" while the bag lies on the board. */
  const [demo, setDemo] = useState<"no" | "busy" | "board">("no");
  const [demoDone, setDemoDone] = useState(false);

  // What she gives next, in this order: bags, then singles; when the singles run out, open a bag.
  const stage =
    phase !== "give" ? null : demo !== "no" ? "watch" : gaveBags < bt ? "bags" : singles === 0 && gaveSingles < bo ? "open" : "singles";

  useHelp(
    stage === "bags"
      ? T.helpBigBags
      : stage === "singles"
        ? T.helpBigSingles
        : stage === "open"
          ? T.helpBigOpen
          : phase === "count"
            ? T.helpWait
            : phase === "given"
              ? T.helpNext
              : phase === "swap"
                ? T.helpBigSwap
                : phase === "ghost"
                  ? T.helpGhost
                  : phase === "ask"
                    ? T.helpAsk
                    : phase === "done"
                      ? mode === "example"
                        ? T.helpBigDone
                        : T.helpPDone
                      : null,
  );
  useWatch(demo !== "no");

  useEffect(() => {
    if (mode !== "practice") return;
    k.setHat(null);
    k.say(T.bIntroP, { mood: "curious" });
    // Mount only: the practice round's opening line, once per round (mode is fixed for the mount).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the practice round's opening line (mode is fixed for the mount)

  /** Counts the missing apples on: 100, 101, ... with a ding and the number spoken for each group. */
  const countMissing = (then?: () => void) => {
    setRevealed(true);
    count.run("missing", running.length, { say: (i) => String(running[i - 1] ?? ""), then });
  };

  /** Schau zu: KI-tty lays a bag on the board and opens it, then it is her turn again. */
  const showOpen = () => {
    setDemo("busy");
    k.setMood("thinking");
    // A show under the badge (her taps are locked): the bag comes when T.bShowOpen is over (B5: `then`, never a
    // guess at the line's length); 1500 ms lets the bag lie on the board before it is cut open.
    k.say(T.bShowOpen, { mood: "thinking", then: () => k.later(SHOW_BEAT.short, layBag) });
  };
  const layBag = () => {
    setBags((n) => n - 1);
    setDemo("board");
    sfx.place();
    k.later(1500, () => {
      sfx.snip();
      setDemo("no");
      setDemoDone(true);
      setSingles((n) => n + 10);
      k.react("hop");
      k.say(T.bOpened, { mood: "happy", queue: true });
      k.say(T.bNowYou, { mood: "curious", queue: true });
    });
  };

  const place = (piece: string, spot: string): boolean | void => {
    if (phase === "give") {
      const isBag = piece.startsWith("bag");
      if (spot === "open") {
        if (stage !== "open") return false;
        k.cut();
        if (!isBag) {
          k.say(T.bOnlyBags, { mood: "thinking" });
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
      k.cut();
      let nb = gaveBags;
      let ns = gaveSingles;
      let left = singles;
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
        left -= 1;
        setSingles(left);
        setGaveSingles(ns);
      }
      if (nb === bt && ns === bo) {
        setPhase("given");
        sfx.group();
        k.react("hop");
        // Example only: in practice d is first named as missing after the swap, and this line would call it left over.
        if (mode === "example") k.later(SHOW_BEAT.beat, () => k.say(joined(T.bLeftLead, d, T.bLeftUnit), { mood: "happy" }));
      } else if (mode === "example" && !demoDone && nb === bt && left === 0) {
        setDemo("busy");
        k.later(SHOW_BEAT.beat, showOpen);
      }
      return true;
    }
    if (spot !== "opa") return;
    // Cut only on a move that counts: a stray drop must not stop the counting that ends in "done".
    if (phase === "swap" && piece === "all") {
      k.cut();
      setGaveAll(true);
      k.later(SHOW_BEAT.beat, () => {
        k.react("search");
        if (mode === "example") {
          setPhase("ghost");
          k.say(T.bEmpty, { mood: "confused" });
        } else {
          setPhase("ask");
          k.say(T.bQuestion, { mood: "thinking", then: () => k.say(T.pChoose, { mood: "curious" }) });
        }
      });
      return true;
    }
    if (phase === "ghost" && piece === "ghost") {
      k.cut();
      setPhase("count");
      k.react("tumble", { item: <GhostApple size={30} /> });
      countMissing(() => {
        // The board first (no fixed wait for the line), the lines follow it.
        setPhase("done");
        k.say(T.bMissing, {
          queue: true,
          mood: "thinking",
          then: () => {
            celebrate(k, "task");
            k.say(T.sameIdea, { mood: "proud", queue: true });
          },
        });
      });
      return true;
    }
  };

  const toSwap = () => {
    k.cut();
    sfx.page();
    setPhase("swap");
    k.say(T.bSwap, { mood: "thinking" });
  };

  const pick = (id: string) => {
    k.cut();
    if (id === "d") {
      setPhase("count");
      celebrate(k, "task");
      countMissing(() => {
        setPhase("done");
        onDone?.();
        k.say(T.pRight, { queue: true, mood: "happy" });
        k.say(T.pDoMore, { queue: true, mood: "curious" });
      });
      return;
    }
    k.react("wrongPick");
    k.say(id === "zero" ? T.pGentleZero : T.pGentleA, {
      then: () => {
        k.setMood("curious");
        countMissing();
      },
    });
  };

  const swapped = phase !== "give" && phase !== "given";
  const giving = phase === "give" || phase === "swap" || phase === "ghost";
  const value = swapped ? (revealed ? -d : gaveAll ? 0 : b) : 100 * h + 10 * bags + singles;
  const bagsOn = stage === "bags" || stage === "open";
  const opaOpen = giving && stage !== "open";

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="aa-big">
            <Card active={giving && stage !== "watch"} className="aa-big-side">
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
                    {times(bags, (i) => {
                      const bag = (
                        <Piece key={`bag${i}`} id={`bag${i}`} label={T.bag} wiggle={bagsOn} disabled={!bagsOn} guide={bagsOn && i === 0}>
                          <BagSvg size={36} />
                        </Piece>
                      );
                      // While KI-tty shows it, the hand shows the same move: this bag to the board.
                      return demo === "busy" && i === 0 ? (
                        <span key={`bag${i}`} data-guide="from" className="aa-tap">
                          {bag}
                        </span>
                      ) : (
                        bag
                      );
                    })}
                  </div>
                  <div className="aa-big-row aa-big-singles">
                    {times(singles, (i) => (
                      <Piece key={`s${i}`} id={`s${i}`} label={T.apple} disabled={stage !== "singles"} guide={stage === "singles" && i === 0}>
                        <AppleSvg size={24} />
                      </Piece>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="aa-big-have">
                  {!gaveAll && (
                    <Piece id="all" label={T.pGiveAll(b)} wiggle={phase === "swap"} disabled={phase !== "swap"} className="aa-bundle">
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
              <Spot
                id="open"
                label={T.board}
                accepts={stage === "open"}
                guide={stage === "open" || demo === "busy"}
                className={`aa-big-board${demo === "board" ? " aa-big-busy" : ""}`}
              >
                {demo === "board" ? <BagSvg size={44} /> : <BoardSvg size={58} />}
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
              <Spot id="opa" label={T.dedeBasket} accepts={opaOpen} guide={opaOpen} className="aa-dede-spot">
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
                    {/* In practice, after she gives all, this row adds up to d: hidden until the count shows it. */}
                    {!(mode === "practice" && gaveAll && !revealed) && (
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
                    )}
                  </>
                )}
              </Spot>
            </Card>
            {/* In practice the live count would give d away before she answers; the empty box keeps the layout still. */}
            {mode === "example" || phase === "done" ? (
              <div className="aa-big-num" data-cold={value < 0}>
                <Txt line={T.thermo} />
                <strong>
                  <Txt line={T.value(value)} />
                </strong>
              </div>
            ) : (
              <div className="aa-big-num" aria-hidden="true" />
            )}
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
                  {i < count.shown("missing") && <CountBadge n={running[i]!} />}
                </span>
              ))}
            </div>
          )}
        </PickPlace>
        <div className="aa-big-acts">
          {stage === "bags" && <Hint line={pickLine(T.bDoBags, bt)} />}
          {stage === "singles" && <Hint line={T.bDoSingles} silent={demoDone} />}
          {stage === "open" && <Hint line={T.bOpenHint} />}
          {stage === "open" && mode === "practice" && (
            <BigButton tone="sun" onClick={showOpen}>
              <Txt line={T.showMe} />
            </BigButton>
          )}
          {phase === "given" && <Hint line={T.pressNext} />}
          {phase === "swap" && <Hint line={T.bDoAll} />}
          {phase === "ghost" && <Hint line={T.doGhost} silent />}
          {phase === "ask" && <Hint line={T.pChoose} silent />}
          {phase === "done" && mode === "practice" && <Hint line={T.pDoMore} silent />}
        </div>
        {phase === "ask" && (
          <WhyChooser
            reasons={[
              { id: "d", text: T.pOptD(d) },
              { id: "zero", text: T.pOptZero },
              { id: "a", text: T.pOptA(a) },
            ]}
            onPick={pick}
            prompt={null}
            right="d"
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
        {/* While KI-tty shows or counts, a lone back button would get the show-me hand. */}
        {!(mode === "example" && (stage === "watch" || phase === "count")) && extra}
        {phase === "given" && (
          <span data-guide="tap" className="aa-tap">
            <NextButton onClick={toSwap} />
          </span>
        )}
        {phase === "done" && doneExtra}
      </Actions>
    </>
  );
}
