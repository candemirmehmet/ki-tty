// Named checks of the story bag-trick (R-S6), each with the story's tags so a story or package walk runs it.
import { KIT } from "../../../src/play/kit/text.ts";
import { expect, test } from "../fixtures.ts";
import { hasOrderVariation } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { only, row } from "./helpers.ts";

// Story.tsx STEPS: intro, open, bag, decide, why, idea, examples, practice.
const DECIDE = 3;
const WHY = 4;

test("walk:bag-trick-decide-order: dot 4 shows both orders of «= gleich» and «≠ anders» over visits, in one fill", { tag: storyTags(row("bag-trick")) }, async ({ walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("bag-trick");
  const orders: string[][] = [];
  for (let v = 0; v < 20 && !hasOrderVariation(orders); v++) {
    if (v > 0) await walk.goStep(WHY);
    await walk.goStep(DECIDE);
    const names = await walk.decisionNames();
    expect(names, `visit ${v + 1}`).toHaveLength(2);
    expect(names.some((n) => n.includes(KIT.same.de)) && names.some((n) => n.includes(KIT.different.de)), `visit ${v + 1}: ${JSON.stringify(names)}`).toBe(true);
    const fills = new Set((await walk.decisionFills()).values());
    expect(fills.size, `one fill ${JSON.stringify([...fills])}`).toBe(1);
    orders.push(names);
  }
  expect(hasOrderVariation(orders), `orders seen: ${orders.map((o) => o.join(" | ")).join(" ; ")}`).toBe(true);
});
