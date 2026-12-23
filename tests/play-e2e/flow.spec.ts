// The way through a story: at most 9 steps, the way into practice and back, the Steiler switch (K5), the
// dimmed dots (D6), and a new round or a step change while a story timer runs (Review Focus 4).
import type { Locator, Page } from "@playwright/test";
import { KIT } from "../../src/play/kit/text.ts";
import { T as APPLES } from "../../src/play/stories/apples/text.ts";
import { T as FLOAT } from "../../src/play/stories/float-sink/text.ts";
import { expect, lineOf, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import { MAX_STEPS } from "./measure.ts";
import { BACK_INTO_EXAMPLE, PLAYTEST, PRACTICE_ENTRY_EXEMPT, STEEP_AFTER_ROUND, STEEP_STORIES } from "./stories.ts";

const PRESSED = "rgb(75, 88, 184)";
const WHITE = "rgb(255, 255, 255)";

const practise = (page: Page) => page.locator(".pl-story").getByRole("button", { name: new RegExp(`^${KIT.practise.de}`) });
/** The way back out of practice: the kit's BackArrow, or a story's own "◀ ..." text button (R-S2, FT47). */
const backOut = (page: Page): Locator =>
  page.locator(".pl-story .pl-back, .pl-story button").filter({ hasText: /^\s*◀/ }).first();

async function goPractice(walk: Walk): Promise<void> {
  await walk.goStep((await walk.stepCount()) - 1);
}

for (const id of PLAYTEST) {
  test.describe(id, () => {
    test("at most 9 steps; practice and back; walk:K5-steep-pressed", async ({ page, walk }) => {
      test.setTimeout(150_000);
      await walk.open(id);
      const n = await walk.stepCount();
      expect(n).toBeLessThanOrEqual(MAX_STEPS);

      if (!PRACTICE_ENTRY_EXEMPT.includes(id)) {
        let at = -1;
        for (let i = 0; i < n && at < 0; i++) {
          await walk.goStep(i);
          if (await practise(page).first().waitFor({ timeout: 5000 }).then(() => true, () => false)) at = i;
        }
        expect(at, `a step with "${KIT.practise.de}"`).toBeGreaterThanOrEqual(0);
        await walk.press(practise(page).first());
        await expect(backOut(page)).toBeVisible({ timeout: 5000 });
      } else {
        await goPractice(walk);
      }

      const steep = page.locator(".pl-steep");
      const steepShown = await steep.waitFor({ timeout: 10_000 }).then(() => true, () => false);
      if (STEEP_STORIES.includes(id) && !steepShown) {
        // Only a story listed in STEEP_AFTER_ROUND may hide "Steiler" here; a lost switch elsewhere fails (R-W6).
        expect(STEEP_AFTER_ROUND.includes(id), `walk:K5-steep-pressed: "${KIT.steeper.de}" on screen in practice`).toBe(true);
        test.info().annotations.push({ type: "person check", description: `${id}: "${KIT.steeper.de}" not on screen before a round is done; walk:K5-steep-pressed by hand` });
      }
      if (STEEP_STORIES.includes(id) && steepShown) {
        await walk.press(steep);
        await expect(steep, "walk:K5-steep-pressed").toHaveAttribute("aria-pressed", "true");
        await expect(steep).toHaveCSS("background-color", PRESSED);
        await walk.press(steep);
        await expect(steep).toHaveAttribute("aria-pressed", "false");
        await expect(steep).toHaveCSS("background-color", WHITE);
      }

      if (!PRACTICE_ENTRY_EXEMPT.includes(id)) {
        await walk.press(backOut(page));
        await expect(page.locator(".pl-practice")).toHaveCount(0, { timeout: 5000 });
        const again = await practise(page).first().waitFor({ timeout: 10_000 }).then(() => true, () => false);
        if (!again) {
          // Only a story listed in BACK_INTO_EXAMPLE may hide "Jetzt üben" after back; elsewhere it fails (R-W6).
          expect(BACK_INTO_EXAMPLE.includes(id), `back out of practice brings "${KIT.practise.de}" back`).toBe(true);
          test.info().annotations.push({ type: "back", description: `${id}: back leads into an example; "${KIT.practise.de}" returns when it is done` });
        }
      }
    });

    test("walk:D6-dim: dots past the furthest step are dimmed", async ({ page, walk }) => {
      await walk.open(id);
      const dots = page.locator(".pl-step-dot");
      const n = await dots.count();
      await expect(dots.nth(0)).not.toHaveAttribute("data-dim");
      for (let i = 1; i < n; i++) await expect(dots.nth(i)).toHaveAttribute("data-dim", "true");
      await walk.goStep(2);
      for (let i = 0; i < 3; i++) await expect(dots.nth(i)).not.toHaveAttribute("data-dim");
      for (let i = 3; i < n; i++) await expect(dots.nth(i)).toHaveAttribute("data-dim", "true");
    });
  });
}

test("walk:apples-nochmal-mid-fill: Nochmal while the sacks fly leaves one round", async ({ page, walk }) => {
  test.setTimeout(90_000);
  await walk.open("apples");
  await goPractice(walk);
  await page.waitForTimeout(1200);
  const from = (await walk.heard()).length;
  await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
  await page.waitForTimeout(3000);
  expect(await page.locator(".pl-story [data-decision]").count()).toBeLessThanOrEqual(1);
  await expect(page.locator(".pl-story [data-decision]")).toHaveCount(1, { timeout: 20_000 });
  await page.waitForTimeout(2000);
  await expect(page.locator(".pl-story [data-decision]")).toHaveCount(1);
  const after = (await walk.heard()).slice(from).map(lineOf);
  const first = after.indexOf(APPLES.pScene.de);
  expect(first, `the new round's first line in ${JSON.stringify(after)}`).toBeGreaterThanOrEqual(0);
  const later = after.slice(first + 1);
  expect(later.filter((l) => l === APPLES.pScene.de), "no old scene line again").toHaveLength(0);
  expect(later.filter((l) => l === APPLES.pQuestion.de), "one question").toHaveLength(1);
});

test("walk:float-sink-flood-leave: the next step right after why card c hears no flood line", async ({ page, walk }) => {
  test.setTimeout(90_000);
  await walk.open("float-sink");
  const n = await walk.stepCount();
  let why = -1;
  for (let i = 0; i < n && why < 0; i++) {
    await walk.goStep(i);
    if (await page.locator(".pl-why-card", { hasText: FLOAT.whyC.de }).waitFor({ timeout: 4000 }).then(() => true, () => false)) why = i;
  }
  expect(why, "the why step").toBeGreaterThanOrEqual(0);
  const card = page.locator(".pl-why-card", { hasText: FLOAT.whyC.de });
  await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
  await walk.press(card);
  await page.waitForTimeout(400);
  const from = (await walk.heard()).length;
  await walk.press(page.locator(".pl-step-dot").nth(why + 1));
  await page.waitForTimeout(1000);
  await expect(page.locator(".pl-why-card")).toHaveCount(0);
  await page.waitForTimeout(9000);
  const after = (await walk.heard()).slice(from).map(lineOf);
  expect(after, "no flood line on the new step").not.toContain(FLOAT.floodSinks.de);
});

/** apples "decide": tap a basket to start a spoken count, then ask for help, a story line the count holds back. */
async function countThenHelp(page: Page, walk: Walk): Promise<number> {
  await walk.open("apples");
  await walk.goStep(3);
  await page.waitForTimeout(6000);
  const from = (await walk.heard()).length;
  await walk.press(page.locator(".pl-story .ap-basket").first());
  await page.waitForTimeout(300);
  await walk.press(page.locator(".pl-help"));
  return from;
}

const isNumber = (line: string) => /^\d+$/.test(line);

test("walk:K8-count-not-cut: the numbers come in order with nothing between them", async ({ page, walk }) => {
  test.setTimeout(90_000);
  const from = await countThenHelp(page, walk);
  await page.waitForTimeout(12_000);
  const after = (await walk.heard()).slice(from).map(lineOf);
  const first = after.findIndex(isNumber);
  const last = after.length - 1 - [...after].reverse().findIndex(isNumber);
  expect(after.filter(isNumber), JSON.stringify(after)).toEqual(["1", "2", "3", "4", "5"]);
  expect(after.slice(first, last + 1), "no line between the numbers").toEqual(["1", "2", "3", "4", "5"]);
});

test("walk:K8-lang-during-count: after DE to TR mid-count no German story line starts", async ({ page, walk }) => {
  test.setTimeout(90_000);
  await countThenHelp(page, walk);
  await page.waitForTimeout(600);
  await walk.setLang("tr");
  const from = (await walk.heard()).length;
  await page.waitForTimeout(12_000);
  const after = (await walk.heard()).slice(from);
  const german = after.filter((e) => (/\/audio\/kitty\/de\//.test(e) && !isNumber(lineOf(e))) || lineOf(e) === APPLES.helpDecide.de);
  expect(german, JSON.stringify(after.map(lineOf))).toEqual([]);
});
