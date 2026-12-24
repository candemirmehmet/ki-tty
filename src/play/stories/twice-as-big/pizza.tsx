import { useState } from "react";
import { Actions, BigButton, Decision, Grid, GridSpot, Hint, PickPlace, Person, Scene, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { GridOutline } from "../../kit/index.ts";
import { PizzaSliceSvg } from "./art.tsx";
import { Chip, GridCarry, NextButton, TwiceLook, cakeCells, slotsOf } from "./parts.tsx";
import { T } from "./text.ts";

const P = 48;
const FIELDS = slotsOf(2, 2, 2, 2);
const SMALL = [0, 1, 2] as const;

/**
 * The bakery: 12 Franken buy 3 small pizzas or 1 big one with sides twice as long. She decides, then lays the
 * 3 small ones on the big one and sees the fourth field stay free.
 */
export function PizzaBoard({ bigFirst, scope, onNext }: { bigFirst: boolean; scope: string; onNext: () => void }) {
  const k = useKitty();
  const [choice, setChoice] = useState<"big" | "small" | null>(null);
  // Field index to the small pizza lying on it.
  const [laid, setLaid] = useState<Readonly<Record<number, number>>>({});
  const count = Object.keys(laid).length;
  const done = count === SMALL.length;
  useHelp(choice === null ? null : done ? T.helpPizzaDone : T.helpPizzaLay);

  const choose = (which: "big" | "small") => {
    k.cut();
    setChoice(which);
    k.say(T.pizzaCheck, { mood: "curious" });
  };

  const onPlace = (piece: string, spot: string): boolean => {
    if (!piece.startsWith("sp") || !spot.startsWith("p") || choice === null || done) return false;
    const i = Number(piece.slice(2));
    const j = Number(spot.slice(1));
    if (laid[j] !== undefined) {
      k.cut();
      k.say(T.takenPizza, { mood: "thinking" });
      return false;
    }
    const next = { ...laid, [j]: i };
    setLaid(next);
    if (Object.keys(next).length === SMALL.length) {
      k.cut();
      sfx.group();
      k.say(T.pizzaResult, { mood: "proud" });
      k.say(choice === "big" ? T.pizzaYouBig : T.pizzaYouSmall, { queue: true });
    }
    return true;
  };

  const used = new Set(Object.values(laid));
  const firstPizza = SMALL.find((i) => !used.has(i));
  const firstField = FIELDS.findIndex((_, j) => laid[j] === undefined);
  const bigCells = FIELDS.flatMap((f, j) => (laid[j] !== undefined ? cakeCells(`sp${laid[j]}`, 2, 2, f.r, f.c) : cakeCells(`bp${j}`, 2, 2, f.r, f.c, choice !== null)));
  const outlines: GridOutline[] = FIELDS.flatMap((at, j): GridOutline[] =>
    laid[j] !== undefined
      ? [{ id: `f${j}`, at, color: "#8A5A2E", width: 3, radius: 4 }]
      : done
        ? [{ id: `free${j}`, at, color: "#FFB000", width: 4, radius: 4, glow: true }]
        : [],
  );
  const laying = choice !== null && !done;

  const buttons = [
    <BigButton key="small" tone="plain" onClick={() => choose("small")}>
      <Txt line={T.btnSmall} />
    </BigButton>,
    <BigButton key="big" tone="plain" onClick={() => choose("big")}>
      <Txt line={T.btnBig} />
    </BigButton>,
  ];

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="twice-scene">
            <div className="twice-pizzas">
              <div className="twice-col" style={{ alignItems: "center" }}>
                <Person who="papa" size={64} />
                <Chip line={T.priceBig} />
              </div>
              <div className="twice-col" style={{ alignItems: "center", paddingTop: 50 }}>
                <Grid rows={2} cols={2} pitch={P} cells={cakeCells("show", 2, 2)} pic={<PizzaSliceSvg size={P - 2} />} label={T.pizzaSmall} />
                <Chip line={T.priceSmall} />
              </div>
              <div className="twice-col" style={{ alignItems: "center" }}>
                <Grid rows={4} cols={4} pitch={P} scope={scope} cells={bigCells} pic={<PizzaSliceSvg size={P - 2} />} label={T.pizzaBig} outlines={outlines}>
                  {laying &&
                    FIELDS.map((at, j) => (
                      <GridSpot key={j} at={at} id={`p${j}`} label={T.ariaSlot(j + 1)} unmarked={laid[j] !== undefined} guide={j === firstField} />
                    ))}
                </Grid>
                <Chip line={T.priceBig} />
              </div>
            </div>
            {choice !== null && (
              <div className="twice-pizzas">
                {SMALL.map((i) =>
                  used.has(i) ? (
                    <div key={i} style={{ width: 2 * P, height: 2 * P + 28 }} />
                  ) : (
                    <div key={i} className="twice-col" style={{ alignItems: "center" }}>
                      <GridCarry
                        id={`sp${i}`}
                        label={T.pizzaSmall}
                        rows={2}
                        cols={2}
                        p={P}
                        scope={scope}
                        cells={cakeCells(`sp${i}`, 2, 2)}
                        pic={<PizzaSliceSvg size={P - 2} />}
                        guide={i === firstPizza}
                      />
                      <Chip line={T.priceSmall} />
                    </div>
                  ),
                )}
              </div>
            )}
          </div>
        </PickPlace>
        <Hint line={choice === null ? T.hintPizza : done ? T.hintNext : T.hintPizzaLay} />
      </Scene>
      <Actions compact>
        {choice === null && <Decision>{bigFirst ? [buttons[1], buttons[0]] : buttons}</Decision>}
        {done && <NextButton onClick={onNext} />}
      </Actions>
      <TwiceLook />
    </>
  );
}
