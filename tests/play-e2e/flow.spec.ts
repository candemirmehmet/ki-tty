// The way through a story: at most 9 steps, the way into practice and back, the Steiler switch (K5) and its
// band kept across a way out and back (Review Focus 4). Kit checks on one story: the dimmed dots (D6) and the
// spoken count (K8).
import type { Locator, Page } from "@playwright/test";
import { ALLOW } from "../../scripts/text-allow.ts";
import { KIT } from "../../src/play/kit/text.ts";
import { T as APPLES } from "../../src/play/stories/apples/text.ts";
import { boardNumbers, expect, lineOf, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import { MAX_STEPS } from "./measure.ts";
import { DEEP, KIT_TAGS, STORIES, runsOn, storyTags } from "./stories.ts";

const PRESSED = "rgb(75, 88, 184)";
const WHITE = "rgb(255, 255, 255)";

const practise = (page: Page) => page.locator(".pl-story").getByRole("button", { name: new RegExp(`^${KIT.practise.de}`) });
/** The way back out of practice: the kit's BackArrow, or a story's own "◀ ..." text button (R-S2, FT47). */
const backOut = (page: Page): Locator =>
  page.locator(".pl-story .pl-back, .pl-story button").filter({ hasText: /^\s*◀/ }).first();
/** Recipe's NavBtn back carries pl-steep too, so the switch is the one in the practice bar. */
const steepIn = (page: Page) => page.locator(".pl-practice .pl-steep");

/**
 * A story may hide the practice bar while its own button waits (fish's steep part a while «Zeig es mir» or «Weiter»
 * shows: plan Task 11 Step 5). Then she presses that button, as a child would, until the bar is back (at most 3
 * times), so the switch is read at a moment it is on screen. No bar hidden: nothing is pressed. With no such
 * button, a decision holds the bar back (coins' steep round asks her verdict first): she answers it.
 */
async function barBack(page: Page, walk: Walk): Promise<void> {
  const tap = page.locator(".pl-story [data-guide='tap']").first();
  const verdict = page.locator(".pl-story [data-decision] button").first();
  for (let i = 0; i < 3 && (await page.locator(".pl-practice").count()) === 0; i++) {
    if (await tap.isVisible()) await walk.press(tap);
    else if (await verdict.isVisible()) {
      await expect(verdict).not.toHaveAttribute("aria-disabled", "true", { timeout: 30_000 });
      await walk.press(verdict);
    }
    await steepIn(page).waitFor({ timeout: 10_000 }).catch(() => {});
  }
}

async function practiceStep(walk: Walk): Promise<number> {
  return (await walk.stepsOfKind("practice"))[0] ?? (await walk.stepCount()) - 1;
}

/**
 * Into practice the way she goes: «Jetzt üben» where the story has it, else the practice step's dot; true when by
 * the button. After the last why step «Jetzt üben» may wait for her first move on the screen (times-ten's arrow,
 * rows' egg), so she follows the hand once there. A button that waits for a whole solved board is named in the
 * row's `why.practiceEntry` (`waits`): then the dot, noted as a person check.
 */
async function enterPractice(page: Page, walk: Walk, byButton: boolean, waits?: string): Promise<boolean> {
  if (!byButton) {
    await walk.goStep(await practiceStep(walk));
    return false;
  }
  const n = await walk.stepCount();
  const lastWhy = Math.max(-1, ...(await walk.stepsOfKind("why")));
  const shows = () => practise(page).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  let at = -1;
  for (let i = 0; i < n && at < 0; i++) {
    await walk.goStep(i);
    if (await shows()) at = i;
    else if (i > lastWhy) {
      const tap = page.locator(".pl-story [data-guide='tap']").first();
      // A hand target may wiggle for ever, so Playwright's stability wait would never end.
      if (await tap.isVisible()) {
        await tap.click({ force: true });
        if (await shows()) at = i;
      }
    }
  }
  if (at < 0 && waits) {
    test.info().annotations.push({ type: "person check", description: `${KIT.practise.de}: ${waits}` });
    await walk.goStep(await practiceStep(walk));
    return false;
  }
  expect(at, `a step with "${KIT.practise.de}"`).toBeGreaterThanOrEqual(0);
  await walk.press(practise(page).first());
  return true;
}

/** Out of practice: the bar is gone, or (entered by its dot) another step is on screen, which may have its own bar. */
async function leftPractice(page: Page, walk: Walk, byButton: boolean): Promise<void> {
  if (byButton) await expect(page.locator(".pl-practice")).toHaveCount(0, { timeout: 5000 });
  else {
    const at = await practiceStep(walk);
    await expect.poll(() => walk.currentStep(), { timeout: 5000 }).not.toBe(at);
  }
}

for (const s of STORIES) {
  const id = s.id;
  test.describe(id, { tag: storyTags(s) }, () => {
    test.beforeEach(({}, info) => {
      test.skip(!runsOn("flow", info.project.name, s, DEEP), "matrix");
    });

    test("at most 9 steps; practice and back; walk:K5-steep-pressed", async ({ page, walk }) => {
      test.setTimeout(150_000);
      await walk.open(id);
      const n = await walk.stepCount();
      if (ALLOW.steps.includes(id)) test.info().annotations.push({ type: "steps over 9 (FT)", description: `${id}: ${n} steps` });
      else expect(n).toBeLessThanOrEqual(MAX_STEPS);

      const byButton = await enterPractice(page, walk, s.practiceEntry === "button", s.why.practiceEntry);
      // The way back is there within 5 s for every story; no row field exempts it.
      await expect(backOut(page), "the way back out of practice").toBeVisible({ timeout: 5000 });

      const steep = steepIn(page);
      const steepShown = await steep.waitFor({ timeout: 10_000 }).then(() => true, () => false);
      if (!steepShown) {
        // Only a row with a reason may hide "Steiler" here; a lost switch elsewhere fails (R-W6).
        expect(s.steep, `walk:K5-steep-pressed: "${KIT.steeper.de}" on screen in practice`).not.toBe("shown");
        test.info().annotations.push({ type: "person check", description: `${id}: ${s.why.steep}; walk:K5-steep-pressed by hand` });
      } else {
        await walk.press(steep);
        await page.waitForTimeout(1500);
        await barBack(page, walk);
        await expect(steep, "walk:K5-steep-pressed").toHaveAttribute("aria-pressed", "true");
        await expect(steep).toHaveCSS("background-color", PRESSED);
        await walk.press(steep);
        await expect(steep).toHaveAttribute("aria-pressed", "false");
        await expect(steep).toHaveCSS("background-color", WHITE);
      }

      await walk.press(backOut(page));
      await leftPractice(page, walk, byButton);
      if (byButton) {
        let again = await practise(page).first().waitFor({ timeout: 10_000 }).then(() => true, () => false);
        const tap = page.locator(".pl-story [data-guide='tap']").first();
        // Back on a step whose «Jetzt üben» waits for her first move: the same one tap as on the way in.
        if (!again && (await tap.isVisible())) {
          await tap.click({ force: true });
          again = await practise(page).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
        }
        if (!again) {
          // Only a row with backIntoExample may hide "Jetzt üben" after back; elsewhere it fails (R-W6).
          expect(s.backIntoExample, `back out of practice brings "${KIT.practise.de}" back`).toBe(true);
          test.info().annotations.push({ type: "back", description: `${id}: ${s.why.backIntoExample}` });
        }
      }
    });

    test(`walk:K5-steep-kept ${id}: out of a steep round and back, the band stays steep`, async ({ page, walk }) => {
      test.skip(s.steep !== "shown", s.why.steep ?? "");
      test.setTimeout(150_000);
      await walk.open(id);
      const byButton = await enterPractice(page, walk, s.practiceEntry === "button", s.why.practiceEntry);
      await expect(steepIn(page)).toBeVisible({ timeout: 10_000 });
      let pressed = 0;
      // The bar comes back before each «Nochmal» and before the read (Review Focus 4: band and pressed look).
      const until = async () => {
        await barBack(page, walk);
        return pressed++ >= 1;
      };
      await walk.seekRound({ steep: true, until, rounds: 1 });
      await expect(steepIn(page)).toHaveAttribute("aria-pressed", "true");
      await page.waitForTimeout(1500);
      const before = await boardNumbers(page);

      await walk.press(backOut(page));
      await leftPractice(page, walk, byButton);
      await page.waitForTimeout(800);
      const viaButton = byButton && (await practise(page).first().waitFor({ timeout: 5000 }).then(() => true, () => false));
      if (viaButton) await walk.press(practise(page).first());
      else await walk.goStep(await practiceStep(walk));
      await barBack(page, walk);

      await expect(steepIn(page), "walk:K5-steep-kept: the band").toHaveAttribute("aria-pressed", "true", { timeout: 10_000 });
      await expect(steepIn(page), "walk:K5-steep-kept: the pressed look").toHaveCSS("background-color", PRESSED);
      await page.waitForTimeout(1500);
      // A steep band means the round is the same one or a fresh steep one; which of the two is noted.
      const same = JSON.stringify(await boardNumbers(page)) === JSON.stringify(before);
      test.info().annotations.push({ type: "steep kept", description: `${id}: ${same ? "the same round" : "a fresh steep round"}` });
    });
  });
}

test.describe("kit", { tag: [...KIT_TAGS] }, () => {
  test("walk:D6-dim: dots past the furthest step are dimmed", async ({ page, walk }) => {
    await walk.open("garden"); // 9 steps
    const dots = page.locator(".pl-step-dot");
    const n = await dots.count();
    await expect(dots.nth(0)).not.toHaveAttribute("data-dim");
    for (let i = 1; i < n; i++) await expect(dots.nth(i)).toHaveAttribute("data-dim", "true");
    await walk.goStep(2);
    for (let i = 0; i < 3; i++) await expect(dots.nth(i)).not.toHaveAttribute("data-dim");
    for (let i = 3; i < n; i++) await expect(dots.nth(i)).toHaveAttribute("data-dim", "true");
  });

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
