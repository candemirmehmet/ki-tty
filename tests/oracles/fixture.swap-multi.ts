import type { Oracle } from "../helpers/oracle.ts";

// A card belongs when swapping its two numbers keeps the result. The face is read from the card's
// props, the numbers from its text, both as the item shows them.
const RESULT: Record<string, (x: number, y: number) => number> = {
  plus: (x, y) => x + y,
  times: (x, y) => x * y,
  minus: (x, y) => x - y,
  divide: (x, y) => x / y,
};

export const oracle: Oracle = {
  cardBelongs: (card) => {
    const result = RESULT[String(card.props.sign)];
    const [x, y] = card.text.de.split(/ \D /).map(Number);
    if (result === undefined || x === undefined || y === undefined) throw new Error(`cannot read the card ${card.text.de}`);
    return result(x, y) === result(y, x);
  },
};
