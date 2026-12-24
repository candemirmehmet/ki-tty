// Named checks of the story clock-minutes (R-S6), each with the story's tags so a story or package walk runs it.
import { KIT } from "../../../src/play/kit/text.ts";
import { T as CM } from "../../../src/play/stories/clock-minutes/text.ts";
import { expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { actionsButton, keysTo, only, placeOf, pressOpen, row } from "./helpers.ts";

const CM_CLAIM = 2;
const CM_MINUTE = 6;

test("walk:clock-minutes-bus-place: the bus read has 2 options with 38, and 38's place moves over visits", { tag: storyTags(row("clock-minutes")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(420_000);
  await walk.open("clock-minutes");
  const places = new Set<number>();
  for (let v = 0; v < 20 && places.size < 2; v++) {
    await walk.goStep(CM_MINUTE - 1);
    await walk.goStep(CM_MINUTE);
    // 3:17, when Opa's bus is due: the long hand by keys, one mark a key.
    expect(await keysTo(page, 180 + 17), "3:17 by keys").toBe(180 + 17);
    expect(await pressOpen(walk, actionsButton(page, CM.btnDone.de)), "«Fertig»").toBe(true);
    const { at, names } = await placeOf(walk, /^38$/);
    expect(names, `visit ${v + 1}: two options`).toHaveLength(2);
    expect(at, `visit ${v + 1}: 38 among ${JSON.stringify(names)}`).toBeGreaterThanOrEqual(0);
    places.add(at);
  }
  expect([...places].sort(), "38 on both places").toEqual([0, 1]);
});

test("walk:clock-minutes-claim-count: «Ich zähle nach», then the ? chip counts 11 to 15 and «Weiter» shows", { tag: storyTags(row("clock-minutes")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("clock-minutes");
  await walk.goStep(CM_CLAIM);
  const count = page.locator(".pl-story [data-decision]").getByRole("button", { name: CM.btnCount.de });
  expect(await pressOpen(walk, count), "«Ich zähle nach»").toBe(true);
  const chip = page.locator(`.pl-story .pl-clock-around-tap[aria-label="${CM.qLabel.de}"]`);
  // The chip pulses while it waits, so it is never still: a forced click, after it is open.
  await expect(chip).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await chip.click({ force: true });
  const next = actionsButton(page, KIT.next.de);
  const seen = new Set<string>();
  for (let t = 0; t < 160 && (await next.count()) === 0; t++) {
    const text = (await chip.textContent({ timeout: 500 }).catch(() => null))?.trim();
    if (text) seen.add(text);
    await page.waitForTimeout(120);
  }
  await expect(next.first(), "«Weiter»").toBeVisible({ timeout: 15_000 });
  for (const n of ["11", "12", "13", "14"]) expect(seen.has(n), `the chip showed ${n} (seen ${[...seen].join(", ")})`).toBe(true);
});
