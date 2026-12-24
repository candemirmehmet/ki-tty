// Named checks of the story machine (R-S6), each with the story's tags so a story or package walk runs it.
import { T as MA } from "../../../src/play/stories/machine/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { helpRings, only, pressOpen, ringAgainst, row } from "./helpers.ts";

// Story.tsx STEPS: intro, warm, claim, test, why, forward, idea, examples, practice.
const TEST = 3;
const FORWARD = 5;
// Story.tsx firstFor and backFor with her test ball 5 (DEFAULT_X): Papa's ball 7 forward, 9 backward.
const FIRST_BALL = 7;
const BACK_BALL = 9;

// The turning crank; the locked one is a Piece with the same class.
const CRANK = ".pl-story button.machine-crank:not(.pl-piece)";
const SUSPECTS = ".pl-story .machine-slots";

test("walk:machine-test-one-dot: after ball 5 and the crank, a double click on the first suspect while KI-tty speaks keeps dot 4, no line twice, no hand inside the decision", { tag: storyTags(row("machine")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("machine");
  await walk.goStep(TEST);
  const ball = page.locator(".pl-story .machine-rack").getByRole("button", { name: MA.ballLabel(5).de, exact: true });
  await expect(ball).toBeVisible({ timeout: 15_000 });
  expect(await pressOpen(walk, ball), "ball 5 into the funnel").toBe(true);
  await page.waitForTimeout(600);
  expect(await pressOpen(walk, page.locator(CRANK)), "the crank").toBe(true);
  await expect(page.locator(`${SUSPECTS}[data-decision] .machine-card-piece`).first()).toBeVisible({ timeout: 10_000 });
  const from = (await walk.heard()).length;
  // force: she can tap a card that Playwright would wait out.
  await page.locator(`${SUSPECTS} .machine-card-piece`).first().dblclick({ force: true });
  await page.waitForTimeout(6000);
  const heard = (await walk.heard()).slice(from);
  const twice = heard.filter((l, i) => heard.indexOf(l) !== i).map(lineOf);
  expect(twice, `lines heard ${JSON.stringify(heard.map(lineOf))}`).toEqual([]);
  expect(await walk.currentStep(), "the same dot").toBe(TEST);
  await expect(page.locator(`${SUSPECTS}[data-decision]`), "the suspects in one decision").toHaveCount(1);
  for (const r of await helpRings(page, walk))
    expect((await ringAgainst(page, r, `${SUSPECTS} .machine-card-piece`)).is, `a ring on one suspect ${JSON.stringify(r)}`).toBe(false);
  expect(await page.locator(`${SUSPECTS} [data-guide]`).count(), "no data-guide inside the suspects").toBe(0);
});

test("walk:machine-forward-one-dot: on dot 6 her pick and the crank open the backward row in the same dot", { tag: storyTags(row("machine")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("machine");
  await walk.goStep(FORWARD);
  const choices = page.locator(".pl-story .pl-choices[data-decision]");
  await expect(choices).toBeVisible({ timeout: 15_000 });
  const forward = await walk.decisionNames();
  expect(forward, "the forward answer among the options").toContain(String(2 * FIRST_BALL));
  expect(await pressOpen(walk, choices.getByRole("button", { name: String(2 * FIRST_BALL), exact: true })), "her pick").toBe(true);
  await page.waitForTimeout(600);
  expect(await pressOpen(walk, page.locator(CRANK)), "the crank").toBe(true);
  await expect(page.locator(".pl-story .machine-target"), "the backward target").toBeVisible({ timeout: 10_000 });
  expect(await walk.currentStep(), "the same dot").toBe(FORWARD);
  const back = await walk.decisionNames();
  expect(back, "the backward answer among the options").toContain(String(BACK_BALL));
  expect(back, "a new row").not.toEqual(forward);
});
