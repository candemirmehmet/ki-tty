// Card generator of task 0022: a count from the band range `cards` of different faces of the entry,
// in a seeded order, with no values of their own. The cards share the item's numbers, as M1-W shows
// 8 + 5, 8 × 5 and 8 − 5 (v1-threads section 3.1).

import { CARD_COUNT } from "../../schemas/story.ts";
import { PracticeError } from "../error.ts";
import type { CardGenerator } from "../types.ts";

const draw: CardGenerator["draw"] = (random, band, faces) => {
  const range = Object.hasOwn(band, CARD_COUNT) ? band[CARD_COUNT] : undefined;
  if (range === undefined || range[0] < 2 || range[1] > faces.length) {
    throw new PracticeError("range", `face-cards needs a band range ${CARD_COUNT} from 2 to at most ${faces.length}, the number of faces`);
  }
  const count = random.int(range[0], range[1]);
  // A partial Fisher-Yates: the first `count` places are a seeded pick without repeats.
  const pool = [...faces];
  for (let i = 0; i < count; i++) {
    const j = random.int(i, pool.length - 1);
    [pool[i], pool[j]] = [pool[j] as string, pool[i] as string];
  }
  return pool.slice(0, count).map((face) => ({ face, values: {} }));
};

export const faceCards: CardGenerator = { values: [], draw };
