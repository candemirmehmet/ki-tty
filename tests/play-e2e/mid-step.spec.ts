// Round 1 mid-step screens (UX C5): the fullest moment of each step fits without scrolling, with 48 px targets on the
// tablets, on every project. With R1_SHOTS set to a folder, chrome also saves each moment and each step's first screen
// as <folder>/<id>/<moment>.png for the teaching reviewers (Task 15).
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "./fixtures.ts";
import { TABLETS, checkScreen } from "./mid/types.ts";
import type { MidStep } from "./mid/types.ts";
import { ROUND1 } from "./stories.ts";

const SHOTS = process.env.R1_SHOTS;

/** "money-point:claim-after-verdict" is saved as money-point/claim-after-verdict.png. */
function shotPath(id: string, name: string): string {
  const dir = join(SHOTS ?? "", id);
  mkdirSync(dir, { recursive: true });
  const moment = name.startsWith(`${id}:`) ? name.slice(id.length + 1) : name;
  return join(dir, `${moment.replace(/[^\w.-]+/g, "_")}.png`);
}

for (const id of ROUND1) {
  // Each engineer's driver file exists once the story is built; an id joins ROUND1 only then.
  const { MID } = (await import(`./mid/${id}.ts`)) as { MID: readonly MidStep[] };

  for (const step of MID) {
    test(`walk:R1-mid ${step.name}`, async ({ page, walk }, info) => {
      test.setTimeout(180_000);
      await walk.open(id);
      await step.reach(page, walk);
      await page.waitForTimeout(700);
      await checkScreen(walk, step.name, TABLETS.includes(info.project.name));
      if (SHOTS && info.project.name === "chrome") await page.screenshot({ path: shotPath(id, step.name) });
    });
  }

  test(`R1 shots ${id}: each step's first screen`, async ({ page, walk }, info) => {
    test.skip(!SHOTS || info.project.name !== "chrome", "R1_SHOTS on chrome only");
    test.setTimeout(180_000);
    await walk.open(id);
    const n = await walk.stepCount();
    for (let i = 0; i < n; i++) {
      await walk.goStep(i);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: shotPath(id, `step-${i + 1}`) });
    }
  });
}
