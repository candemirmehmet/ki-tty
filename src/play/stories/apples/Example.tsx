import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  Card,
  CountBadge,
  FLY,
  Hint,
  KIT,
  MathCard,
  Person,
  PickPlace,
  Piece,
  PlateSvg,
  SHOW_BEAT,
  SameOrDifferent,
  Scene,
  Spot,
  Txt,
  calmMotion,
  celebrate,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { BowlSvg, StrawberrySvg, WalnutSvg } from "./art.tsx";
import { T } from "./text.ts";

type Who = "papa" | "mama" | "dede" | "babaanne";
type PanelId = "left" | "right";
export type ExampleId = "walnuts" | "strawberries";

interface ExampleSpec {
  scene1: Bi;
  scene2: Bi;
  doIt: Bi;
  /** What to do, said after scene1 and after scene2. */
  how: readonly [Bi, Bi];
  /** Per giver: KI-tty when the turn changes, the hint under the scene, the help button. */
  turn: Readonly<Partial<Record<Who, Bi>>>;
  hint: Readonly<Partial<Record<Who, Bi>>>;
  help: Readonly<Partial<Record<Who, Bi>>>;
  countHint: Bi;
  decideHelp: Bi;
  right: Bi;
  amounts: Readonly<Partial<Record<Who, number>>>;
  orders: Readonly<Record<PanelId, readonly Who[]>>;
  titles: Readonly<Record<PanelId, Bi>>;
  /** One piece per giver (a handful) instead of one per item, so nine items stay short. */
  grouped: boolean;
  item: (size: number) => ReactNode;
  holder: ReactNode;
  holderLabel: (n: number) => Bi;
  pieceLabel: (who: Who, n: number) => Bi;
  equations: readonly [string, string];
}

export const EXAMPLES: Readonly<Record<ExampleId, ExampleSpec>> = {
  walnuts: {
    scene1: T.nScene1,
    scene2: T.nScene2,
    doIt: T.nDo,
    how: [T.nHow1, T.nHow2],
    turn: T.nTurn,
    hint: T.nHint,
    help: T.nHelp,
    countHint: T.nCount,
    decideHelp: T.nDecideHelp,
    right: T.nRight,
    amounts: { dede: 4, babaanne: 2 },
    orders: { left: ["dede", "babaanne"], right: ["babaanne", "dede"] },
    titles: { left: T.dedeFirst, right: T.babaanneFirst },
    grouped: false,
    item: (size) => <WalnutSvg size={size} />,
    holder: <BowlSvg />,
    holderLabel: T.bowl,
    pieceLabel: () => T.nut,
    equations: ["4 + 2 = 6", "2 + 4 = 6"],
  },
  strawberries: {
    scene1: T.sScene1,
    scene2: T.sScene2,
    doIt: T.sDo,
    how: [T.sHow1, T.sHow2],
    turn: T.sTurn,
    hint: T.sHint,
    help: T.sHelp,
    countHint: T.sCount,
    decideHelp: T.sDecideHelp,
    right: T.sRight,
    amounts: { papa: 2, mama: 3, dede: 4 },
    orders: { left: ["papa", "mama", "dede"], right: ["dede", "papa", "mama"] },
    titles: { left: T.papaFirst, right: T.dedeFirst },
    grouped: true,
    item: (size) => <StrawberrySvg size={size} />,
    holder: <PlateSvg />,
    holderLabel: T.plate,
    pieceLabel: (who, n) => T.handful[who](n),
    equations: ["2 + 3 + 4 = 9", "4 + 2 + 3 = 9"],
  },
};

/** Item ids in the order she must place them, for example ["dede0", "dede1", ..., "babaanne1"]. */
function itemSeq(spec: ExampleSpec, panel: PanelId): string[] {
  return spec.orders[panel].flatMap((who) => Array.from({ length: spec.amounts[who] ?? 0 }, (_, i) => `${who}${i}`));
}
const whoOf = (unit: string) => unit.replace(/\d+$/, "") as Who;

/** A shorter worked example of the same idea: fill both in the two orders, decide, see the sums. No WHY round. */
/** `back` is always on screen (the way she came); `menu` appears when the example is done. */
export function ApplesExample({ id, last, back, menu }: { id: ExampleId; last: boolean; back: ReactNode; menu: ReactNode }) {
  const spec = EXAMPLES[id];
  const k = useKitty();
  const count = useCounting();
  const [step, setStep] = useState<"a" | "b" | "decide" | "done">("a");
  const [placed, setPlaced] = useState<Readonly<Record<PanelId, readonly string[]>>>({ left: [], right: [] });
  const transition = calmMotion(k.calm, FLY);

  useEffect(() => {
    k.setHat(null);
    k.say(spec.scene1, { mood: "curious", then: () => k.say(spec.how[0]) });
    // Mount only: the example's opening lines, once (a new example is a new mount, keyed on its id).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the example's opening lines

  const units = (panel: PanelId): readonly string[] => (spec.grouped ? spec.orders[panel] : itemSeq(spec, panel));
  /** Whose unit comes at place n of a panel; null once the panel is full. */
  const whoAt = (panel: PanelId, n: number): Who | null => {
    const unit = units(panel)[n];
    return unit === undefined ? null : whoOf(unit);
  };
  const total = (list: readonly string[]) =>
    spec.grouped ? list.reduce((s, w) => s + (spec.amounts[w as Who] ?? 0), 0) : list.length;
  const sum = total(units("left"));

  // Whose things are next in the holder she is filling; null when she is not filling.
  const fillPanel: PanelId | null = step === "a" ? "left" : step === "b" ? "right" : null;
  const fillCount = fillPanel ? placed[fillPanel].length : 0;
  const nextWho: Who | null = fillPanel ? whoAt(fillPanel, fillCount) : null;
  useHelp(
    nextWho ? (spec.help[nextWho] ?? spec.doIt) : step === "decide" ? spec.decideHelp : step === "done" ? (last ? T.helpExLast : T.helpExMore) : null,
  );

  const place = (piece: string, spot: string): boolean => {
    const panel = spot as PanelId;
    const [from, unit] = piece.split(":") as [PanelId, string];
    const active = panel === "left" ? "a" : "b";
    if (from !== panel || step !== active) return false;
    const list = placed[panel];
    if (list.includes(unit)) return false;
    k.cut();
    const expected = whoAt(panel, list.length);
    if (expected === null) return false;
    if (whoOf(unit) !== expected) {
      k.react("wrongPick");
      k.say(spec.turn[expected] ?? T.turn[expected]);
      return false;
    }
    const next = [...list, unit];
    setPlaced((p) => ({ ...p, [panel]: next }));
    const after = whoAt(panel, next.length);
    // A new giver's turn is said aloud, so she hears whose turn it is without a wrong try.
    if (after && after !== whoOf(unit)) k.say(spec.turn[after] ?? T.turn[after]);
    if (next.length === units(panel).length) {
      k.later(SHOW_BEAT.short, () => sfx.group());
      k.later(SHOW_BEAT.long, () => {
        sfx.page();
        if (panel === "left") {
          setStep("b");
          k.say(spec.scene2, { then: () => k.say(spec.how[1]) });
        } else {
          setStep("decide");
          k.say(T.exQuestion, { mood: "thinking" });
        }
      });
    }
    return true;
  };

  const countHolder = (panel: PanelId) => {
    const n = total(placed[panel]);
    if (n > 0) count.run(panel, n, { speak: true });
  };

  const decide = (choice: "same" | "different") => {
    k.cut();
    if (choice === "same") {
      setStep("done");
      celebrate(k, "task");
      k.say(spec.right, {
        mood: "happy",
        then: () => k.say(T.sameIdea, { mood: "proud", then: () => k.say(last ? T.exLast : T.exMore) }),
      });
    } else {
      k.react("wrongPick");
      k.say(T.exGentle, {
        mood: "thinking",
        then: () =>
          count.run("left", sum, { speak: true, then: () => count.run("right", sum, { speak: true, then: () => k.say(T.askAgain) }) }),
      });
    }
  };

  const itemSize = spec.grouped ? 24 : 42;
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="ap-panels">
            {(["left", "right"] as const).map((panel) => {
              const active = (panel === "left" && step === "a") || (panel === "right" && step === "b");
              const list = placed[panel];
              const expected = whoAt(panel, list.length);
              const placedWho = spec.orders[panel].filter((w) => list.some((u) => whoOf(u) === w));
              let badge = 0;
              return (
                <motion.div key={panel} animate={{ opacity: panel === "right" && step === "a" ? 0.4 : 1 }} transition={calmMotion(k.calm, undefined)}>
                  <Card active={active}>
                    <h3>
                      <Txt line={spec.titles[panel]} />
                    </h3>
                    {spec.grouped ? (
                      <div className="ap-bags ap-bags-3">
                        {spec.orders[panel].map((w, wi) =>
                          list.includes(w) ? (
                            <div key={w} className="ap-bag-slot" />
                          ) : (
                            <Piece
                              key={w}
                              id={`${panel}:${w}`}
                              label={spec.pieceLabel(w, spec.amounts[w] ?? 0)}
                              layoutId={`${id}-${panel}-${w}`}
                              wiggle={active && expected === w}
                              disabled={!active || expected !== w}
                              className="ap-bag"
                            >
                              <span className="ap-bag-head">
                                <span className="ap-order ap-order-inline">{wi + 1}</span>
                                <Person who={w} size={40} />
                              </span>
                              <span className="ap-name">
                                <Txt line={KIT[w]} />
                              </span>
                              <span className="ap-items">
                                {Array.from({ length: spec.amounts[w] ?? 0 }, (_, i) => (
                                  <span key={i}>{spec.item(itemSize)}</span>
                                ))}
                              </span>
                            </Piece>
                          ),
                        )}
                      </div>
                    ) : (
                      <div className="ap-givers" data-done={list.length === units(panel).length}>
                        {spec.orders[panel].map((w, wi) => (
                          <div key={w} className="ap-giver" data-turn={active && expected === w}>
                            <div className="ap-avatar">
                              <span className="ap-order">{wi + 1}</span>
                              <Person who={w} size={list.length === units(panel).length ? 36 : 46} />
                              <span className="ap-name">
                                <Txt line={KIT[w]} />
                              </span>
                            </div>
                            <div className="ap-apples">
                              {itemSeq(spec, panel)
                                .filter((u) => whoOf(u) === w && !list.includes(u))
                                .map((u) => (
                                  <Piece
                                    key={u}
                                    id={`${panel}:${u}`}
                                    label={spec.pieceLabel(w, 1)}
                                    layoutId={`${id}-${panel}-${u}`}
                                    disabled={!active || expected !== w}
                                    wiggle={active && expected === w}
                                  >
                                    {spec.item(itemSize)}
                                  </Piece>
                                ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <Spot
                      id={panel}
                      label={spec.holderLabel(total(list))}
                      accepts={active}
                      onClick={() => countHolder(panel)}
                      className="ap-basket"
                    >
                      <div className={`ap-pile${spec.grouped ? " ap-pile-groups" : ""}`}>
                        {spec.grouped
                          ? placedWho.map((w) => (
                              <motion.div key={w} layoutId={`${id}-${panel}-${w}`} className="ap-group" data-giver={w} transition={transition}>
                                {Array.from({ length: spec.amounts[w] ?? 0 }, (_, i) => {
                                  const n = ++badge;
                                  return (
                                    <span key={i} className="ap-in">
                                      {spec.item(itemSize)}
                                      {count.shown(panel) >= n && <CountBadge n={n} />}
                                    </span>
                                  );
                                })}
                                {step === "done" && <span className="ap-group-n">{spec.amounts[w]}</span>}
                              </motion.div>
                            ))
                          : list.map((u, i) => (
                              <motion.div key={u} layoutId={`${id}-${panel}-${u}`} className="ap-in" transition={transition}>
                                {spec.item(itemSize)}
                                {count.shown(panel) > i && <CountBadge n={i + 1} />}
                              </motion.div>
                            ))}
                      </div>
                      {spec.holder}
                    </Spot>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </PickPlace>
        {step === "done" && (
          <div className="ap-equations">
            <MathCard delay={0.3}>{spec.equations[0]}</MathCard>
            <MathCard delay={0.9}>=</MathCard>
            <MathCard delay={0.6}>{spec.equations[1]}</MathCard>
          </div>
        )}
      </Scene>
      <Actions>
        {back}
        {nextWho && <Hint line={spec.hint[nextWho] ?? spec.doIt} silent />}
        {step === "decide" && (
          <>
            <SameOrDifferent onPick={decide} />
            <Hint line={spec.countHint} />
          </>
        )}
        {step === "done" && menu}
      </Actions>
    </>
  );
}

/** Extra rules for the examples; the story's LOOK holds the shared ones. */
export const EXAMPLE_LOOK = `
.ap-bags-3 { gap: 8px; }
.ap-bags-3 .ap-bag { max-width: 32%; align-items: center; padding: 4px 6px; }
.ap-bags-3 .ap-bag-slot { width: 32%; }
.ap-bag-head { position: relative; display: flex; justify-content: center; }
.ap-order-inline { top: -4px; left: -14px; }
.ap-bags-3 ~ .ap-basket .ap-pile-groups { gap: 4px 6px; padding: 0 12px; }
.ap-items { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; }
.ap-group { display: flex; flex-wrap: wrap; justify-content: center; }
.ap-group[data-giver="dede"] { background: #eceaff; }
.ap-group[data-giver="babaanne"] { background: #fff3d6; }
`;
