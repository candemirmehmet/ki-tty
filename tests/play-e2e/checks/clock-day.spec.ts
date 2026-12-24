// Named checks of the story clock-day (R-S6), each with the story's tags so a story or package walk runs it.
import { T as DAY } from "../../../src/play/stories/clock-day/text.ts";
import { FREE, expect, lineOf, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { actionsButton, helpRing, keysTo, knobAt, only, placeFirst, placeOf, pressOpen, ringAgainst, row, sameBox } from "./helpers.ts";

const CD_ROUND1 = 1;
const CD_FOLD = 5;
const CD_IDEA = 7;

test("walk:clock-day-keys-fertig: example 1 turned by arrow keys: «Fertig» shows in its held place and Enter answers", { tag: storyTags(row("clock-day")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(150_000);
  await walk.open("clock-day");
  await walk.goStep(CD_IDEA);
  expect(await pressOpen(walk, actionsButton(page, DAY.exMore.de).first()), "the first example").toBe(true);
  const held = page.locator(".pl-story .clockday-keysdone");
  await expect(held).toBeAttached({ timeout: 10_000 });
  await expect(held).toHaveCSS("visibility", "hidden");
  const b0 = await held.boundingBox();
  // Papa's train at 17:00: from 12:00 five hours by keys, one hour a key.
  expect(await keysTo(page, 1020), "17:00 by keys").toBe(1020);
  await expect(held, "«Fertig» shows after a turn by keys").toHaveCSS("visibility", "visible", { timeout: 5000 });
  const b1 = await held.boundingBox();
  expect(b0 && b1 && sameBox({ x: b0.x, y: b0.y, w: b0.width, h: b0.height }, { x: b1.x, y: b1.y, w: b1.width, h: b1.height }), `the held place ${JSON.stringify(b0)} then ${JSON.stringify(b1)}`).toBe(true);
  const from = (await walk.heard()).length;
  await held.getByRole("button", { name: DAY.btnDone.de }).focus();
  await page.keyboard.press("Enter");
  await expect(held, "answered: «Fertig» goes").toHaveCSS("visibility", "hidden", { timeout: 5000 });
  await expect
    .poll(async () => (await walk.heard()).slice(from).map(lineOf).includes(DAY.exPapaRight.de), { timeout: 15_000 })
    .toBe(true);
});

test("walk:clock-day-jump-hand: in round 1, after three hours by +1, the hand rings the 6, not the +1 button", { tag: storyTags(row("clock-day")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(150_000);
  await walk.open("clock-day");
  await walk.goStep(CD_ROUND1);
  const plus = page.locator(".pl-story .pl-clock-turn").first();
  for (let h = 1; h <= 3; h++) {
    expect(await pressOpen(walk, plus), `+1, hour ${h}`).toBe(true);
    await expect.poll(() => knobAt(page), { timeout: 10_000 }).toBe(60 * h);
    await page.waitForTimeout(800);
  }
  const six = page.locator(".pl-story .pl-clock-num[data-guide]");
  await expect(six, "the 6 carries the hand").toHaveCount(1, { timeout: 10_000 });
  expect(await six.getAttribute("aria-label")).toMatch(/(^|\D)6(\D|$)/);
  expect(await plus.getAttribute("data-guide"), "no hand on +1").toBeNull();
  // A quiet wait, then help: the ring goes to the 6.
  await page.waitForTimeout(4000);
  const ring = await helpRing(page, walk);
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring) return;
  const onSix = await ringAgainst(page, ring, ".pl-story .pl-clock-num[data-guide]");
  const onPlus = await ringAgainst(page, ring, ".pl-story .pl-clock-turn");
  expect(onSix.in || onSix.is, `ring ${JSON.stringify(ring)} on the 6`).toBe(true);
  expect(onPlus.is, "never the +1 button").toBe(false);
});

test("walk:clock-day-gap-place: the fold's gap question has 2 options with 12, and 12's place moves over visits", { tag: storyTags(row("clock-day")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(420_000);
  await walk.open("clock-day");
  const places = new Set<number>();
  for (let v = 0; v < 20 && places.size < 2; v++) {
    await walk.goStep(CD_FOLD - 1);
    await walk.goStep(CD_FOLD);
    await expect(page.locator(FREE).first(), "the afternoon half").toBeVisible({ timeout: 20_000 });
    await placeFirst(page, walk);
    const { at, names } = await placeOf(walk, /^12$/);
    expect(names, `visit ${v + 1}: two options`).toHaveLength(2);
    expect(at, `visit ${v + 1}: 12 among ${JSON.stringify(names)}`).toBeGreaterThanOrEqual(0);
    places.add(at);
  }
  expect([...places].sort(), "12 on both places").toEqual([0, 1]);
});
