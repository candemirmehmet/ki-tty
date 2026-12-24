// B02 change, Rückgeld am Kiosk: the walk's mid-step screens and Review Focus drivers. Step dots: 0 intro, 3 count,
// 6 comic, 8 practice. Practice opens with a normal round she counts alone (no slip); "Steiler" starts a steep one.
import type { Page } from "@playwright/test";
import { expect } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import type { LeaveMidShow, MidStep } from "./types.ts";

const story = (page: Page) => page.locator(".pl-story");
const WATCH = ".pl-turn[data-turn='watch']";
const tick = (page: Page, name: string) => story(page).getByRole("button", { name, exact: true });
const ticks = (page: Page) => story(page).locator(".pl-nl-tick");
const noWatch = (page: Page) => expect(page.locator(WATCH)).toHaveCount(0, { timeout: 8000 });

async function toCount(page: Page, walk: Walk): Promise<void> {
  await walk.goStep(3);
  await expect(story(page).locator(".change-count")).toBeVisible();
  await noWatch(page);
}

/** Practice in the steep band: a three or two jump round, one view per jump. */
async function toSteep(page: Page, walk: Walk): Promise<void> {
  await walk.goStep(8);
  await expect(story(page).locator(".change-round")).toBeVisible();
  await walk.press(page.locator(".pl-practice .pl-steep"));
  await expect(story(page).locator(".change-round-steep")).toBeVisible();
  await noWatch(page);
}

export const MID: readonly MidStep[] = [
  {
    // Step 4 part 2: the arc 37 to 40 drawn, the Kasse open, the tray waiting for 3 Franken.
    name: "change:count-lay",
    reach: async (page, walk) => {
      await toCount(page, walk);
      await walk.press(tick(page, "40 Franken"));
      await noWatch(page);
      await expect(story(page).locator(".ch-kasse .pl-piece").first()).not.toHaveAttribute("aria-disabled", "true");
    },
  },
  {
    // Step 7 after the zoom in: 13.60 to 14 in 10 Rappen ticks, the first arc, the Kasse open.
    name: "change:comic-zoomed",
    reach: async (page, walk) => {
      await walk.goStep(6);
      await expect(story(page).locator(".change-comic")).toBeVisible();
      await noWatch(page);
      await walk.press(tick(page, "14 Franken"));
      await noWatch(page);
      await expect(tick(page, "13 Franken 70")).toBeVisible();
    },
  },
  {
    // A steep round after its first jump: the next view, the trail chip, the tray with that jump's change.
    name: "change:steep-round",
    reach: async (page, walk) => {
      await toSteep(page, walk);
      if ((await story(page).locator(".change-round-claim").count()) > 0) await walk.press(story(page).locator(".pl-decision button").first());
      await walk.press(ticks(page).last());
      await noWatch(page);
    },
  },
];

/** Review Focus 1: the first practice round after one landing, change in the tray. */
export const LANG_MID_ROUND: MidStep = {
  name: "change:lang-mid-round",
  reach: async (page, walk) => {
    await walk.goStep(8);
    await expect(story(page).locator(".change-round-normal")).toBeVisible();
    await noWatch(page);
    await walk.press(ticks(page).nth(-2));
    await noWatch(page);
    await expect(story(page).locator(".ch-tray [data-stack]").first()).toBeVisible();
    await page.waitForTimeout(1500);
  },
};

/** Review Focus 2: "Nochmal" while a steep round zooms to its next view. The new round says one line by itself (the
 *  scene, or KI-tty's claim), its hints are silent. */
export const LEAVE_MID_SHOW: LeaveMidShow = {
  name: "change:leave-mid-zoom",
  reach: async (page, walk) => {
    await toSteep(page, walk);
    await walk.press(ticks(page).last());
    await expect(story(page).locator(".pl-nl-layer")).not.toHaveCount(0, { timeout: 3000 });
    await expect(page.locator(WATCH)).not.toHaveCount(0);
  },
  leave: async (page, walk) => {
    await walk.press(page.locator(".pl-practice .pl-big").first());
    // The mouse left on Nochmal keeps its hover scale, 4 px past the story's bottom edge (into the frame's padding,
    // nothing scrolls); the screen check measures the layout, so the pointer moves off first.
    await page.mouse.move(1, 1);
    await expect(story(page).locator(".change-round")).toBeVisible();
  },
  says: 1,
};

/** Review Focus 4: step 4 with keys only. A step dot gets focus from the script (no pointer), then arrows and Enter on
 *  the line and Enter on the Kasse stacks; each stack is focused the same way, as Tab would reach it. */
export const KEYS_ONLY: MidStep = {
  name: "change:count-keys",
  async reach(page) {
    const focused = () => page.evaluate(() => (document.activeElement?.getAttribute("aria-label") ?? "").trim());
    const arrowTo = async (re: RegExp) => {
      for (let i = 0; i < 25; i++) {
        if (re.test(await focused())) return;
        await page.keyboard.press("ArrowRight");
      }
      throw new Error(`walk: the arrows never reached ${re}`);
    };
    const lay = async (key: string) => {
      await story(page).locator(`.ch-kasse [data-stack='${key}'] .pl-piece`).focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(500);
    };
    await page.locator(".pl-step-dot").nth(3).focus();
    await page.keyboard.press("Enter");
    await expect(story(page).locator(".change-count")).toBeVisible();
    await noWatch(page);
    // No script focus on the line: the step's mount puts focus on the price tick, so a missing mount focus fails here.
    await expect.poll(focused).toBe("37 Franken, Preis");
    await arrowTo(/^40 Franken$/);
    await page.keyboard.press("Enter");
    await noWatch(page);
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest(".ch-kasse"))).toBe(true);
    await lay("c100");
    await lay("c200");
    await noWatch(page);
    await expect.poll(focused).toBe("40 Franken, gelandet");
    await arrowTo(/^50 Franken/);
    await page.keyboard.press("Enter");
    await noWatch(page);
    await lay("n1000");
    await noWatch(page);
    await expect(story(page).locator(".pl-math").first()).toBeVisible();
  },
};

/** Review Focus 5: step 4 part 1 on the upright tablet, the 21 staggered ticks, nothing tapped yet. */
export const ROTATE_MID: MidStep = {
  name: "change:count-ticks",
  reach: async (page, walk) => {
    await toCount(page, walk);
    await expect(ticks(page)).toHaveCount(21);
  },
};
