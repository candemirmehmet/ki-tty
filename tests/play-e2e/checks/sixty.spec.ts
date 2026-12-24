// Named checks of the story sixty (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { T as SIXTY } from "../../../src/play/stories/sixty/text.ts";
import { expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { actionsButton, knobAt, knobOf, only, pressOpen, row } from "./helpers.ts";

/** Like keysTo, with PageUp and PageDown (5 steps of `unit`) while far from the target. */
async function keysToBy(page: Page, target: number, unit: number, tries = 60): Promise<number> {
  const knob = knobOf(page);
  for (let i = 0; i < tries; i++) {
    const v = await knobAt(page);
    if (v === target) return v;
    const far = Math.abs(target - v) >= 5 * unit;
    await expect(knob).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
    await knob.focus();
    await page.keyboard.press(v < target ? (far ? "PageUp" : "ArrowRight") : far ? "PageDown" : "ArrowLeft");
    await page.waitForTimeout(500);
  }
  return knobAt(page);
}

const SIXTY_HIKE = 6;
const HIKE_START = 14 * 60;

test("walk:sixty-hike-three: «Opa», «KI-tty», «Beide» as three neutral buttons; the order changes over visits", { tag: storyTags(row("sixty")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(480_000);
  await walk.open("sixty");
  const orders = new Set<string>();
  for (let v = 0; v < 8 && orders.size < 2; v++) {
    await walk.goStep(SIXTY_HIKE - 1);
    await walk.goStep(SIXTY_HIKE);
    // Up 45 minutes to the top, «Fertig»; down 45 minutes, «Fertig»: then who is right.
    for (const to of [HIKE_START + 45, HIKE_START + 90]) {
      await expect.poll(() => knobOf(page).count(), { timeout: 15_000 }).toBeGreaterThan(0);
      expect(await keysToBy(page, to, 1), `the hand to ${to}`).toBe(to);
      expect(await pressOpen(walk, actionsButton(page, SIXTY.btnDone.de)), "«Fertig»").toBe(true);
      await page.waitForTimeout(1200);
    }
    const names = await walk.decisionNames();
    expect([...names].sort(), `visit ${v + 1}`).toEqual([SIXTY.btnBoth.de, SIXTY.btnKitty.de, SIXTY.btnOpa.de].sort());
    const fills = new Set((await walk.decisionFills()).values());
    expect(fills.size, `one tone for all three ${JSON.stringify([...fills])}`).toBe(1);
    orders.add(names.join(" | "));
  }
  expect(orders.size, `orders seen: ${[...orders].join("; ")}`).toBeGreaterThanOrEqual(2);
});
