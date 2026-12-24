// The show-me hand on a decision (K4, D7): it comes by itself, once, and rings the decision as a whole, never
// one choice. Also KI-tty's sleep (K7): awake while she decides, asleep elsewhere, woken by the help button.
import type { Page } from "@playwright/test";
import { KIT } from "../../src/play/kit/text.ts";
import { T as APPLES } from "../../src/play/stories/apples/text.ts";
import { FREE, OPEN, OPTION, expect, test } from "./fixtures.ts";
import { ringMarksOneOption } from "./measure.ts";
import type { Box } from "./measure.ts";
import { DEEP, KIT_TAGS, STORIES, runsOn, storyTags } from "./stories.ts";

declare global {
  interface Window {
    __walkRings?: Box[];
  }
}

/** Counts every ring the guide layer adds from now on, with its box once it is laid out. */
async function watchRings(page: Page): Promise<void> {
  await page.evaluate(() => {
    const rings: Box[] = [];
    window.__walkRings = rings;
    const seen = new WeakSet<Element>();
    new MutationObserver((records) => {
      for (const r of records)
        for (const n of r.addedNodes) {
          if (!(n instanceof Element)) continue;
          for (const el of [n, ...n.querySelectorAll(".pl-guide-ring")]) {
            if (!el.matches(".pl-guide-ring") || seen.has(el)) continue;
            seen.add(el);
            const s = (el as HTMLElement).style;
            rings.push({ x: parseFloat(s.left), y: parseFloat(s.top), w: parseFloat(s.width), h: parseFloat(s.height) });
          }
        }
    }).observe(document.body, { childList: true, subtree: true });
  });
}

const rings = (page: Page) => page.evaluate(() => [...(window.__walkRings ?? [])]);
const optionBoxes = (page: Page) =>
  page.locator(`.pl-story [data-decision] ${OPTION}`).evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    }),
  );
const mood = (page: Page) => page.locator(".pl-kitty-col .kt-kitty").first();

for (const s of STORIES) {
  const id = s.id;
  test(`${id}: the hand rings the decision whole, once; walk:K7-awake-deciding`, { tag: storyTags(s) }, async ({ page, walk }, info) => {
    test.skip(!runsOn("hand", info.project.name, s, DEEP), "matrix");
    test.skip(s.decision === "none", s.why.decision ?? "");
    test.setTimeout(150_000);
    await walk.open(id);
    let step = await walk.findDecisionStep();
    expect(step).not.toBe(-1);
    // A move still to make outranks a decision in the hand's order (guide.tsx: what to take before a decision), so
    // a step with both (rectangles' claim: the ruler, then the book) gives way to a later decide or why step.
    const movePending = async () => (await page.locator(FREE).count()) > 0 && (await page.locator(OPEN).count()) > 0;
    if (await movePending()) {
      const later = [...(await walk.stepsOfKind("decide")), ...(await walk.stepsOfKind("why"))].filter((i) => i > step).sort((a, b) => a - b);
      for (const i of later) {
        await walk.goStep(i);
        await page.waitForTimeout(1500);
        if ((await page.locator(`.pl-story [data-decision] ${OPTION}`).count()) >= 2 && !(await movePending())) {
          step = i;
          break;
        }
      }
    }
    // A story may act sleepy on purpose (clock-day's claim in its nightcap); only falling asleep counts.
    const acted = (await mood(page).getAttribute("data-mood")) === "sleepy";
    await watchRings(page);
    await expect.poll(async () => (await rings(page)).length, { timeout: 30_000, message: "a ring within 30 s" }).toBeGreaterThan(0);
    const options = await optionBoxes(page);
    for (const r of await rings(page)) expect(ringMarksOneOption(r, options), `ring ${JSON.stringify(r)}`).toBe(false);
    await page.waitForTimeout(15_000);
    expect(await rings(page), "one showing per step").toHaveLength(1);
    if (acted) test.info().annotations.push({ type: "K7-awake-deciding", description: "the step's own mood is sleepy" });
    else await expect(mood(page), "walk:K7-awake-deciding").not.toHaveAttribute("data-mood", "sleepy");

    await walk.press(page.locator(".pl-help"));
    await page.waitForTimeout(2500);
    const now = await optionBoxes(page);
    for (const r of await rings(page)) expect(ringMarksOneOption(r, now), `ring after help ${JSON.stringify(r)}`).toBe(false);
  });
}

test("walk:K7-sleep-elsewhere and walk:K7-wake-help: asleep on the title step, the help button wakes her with the help line", { tag: [...KIT_TAGS] }, async ({ page, walk }, info) => {
  test.skip(info.project.name !== "chrome", "chrome");
  test.setTimeout(120_000);
  await walk.open("apples");
  await expect(mood(page)).toHaveAttribute("data-mood", "sleepy", { timeout: 60_000 });
  await walk.press(page.locator(".pl-help"));
  await expect(page.locator(".pl-bubble p")).toHaveText(APPLES.helpIntro.de);
  await expect(page.locator(".pl-bubble p")).not.toHaveText(KIT.wake.de);
  await expect(mood(page)).not.toHaveAttribute("data-mood", "sleepy");
});
