// P01 times-board walk drivers (story rules "Walk driver"). Steps: 0 intro, 1 two, 2 five, 3 nine, 4 four, 5 both,
// 6 why, 7 idea, 8 practice. Cells are the board's GridTaps in number order, so cell n is nth(n - 1).
import type { Locator, Page } from "@playwright/test";
import { T } from "../../../src/play/stories/times-board/text.ts";
import { expect } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import type { LeaveMidShow, MidStep } from "./types.ts";

const cell = (page: Page, n: number): Locator => page.locator(".pl-story .pl-hb .pl-grid-tap").nth(n - 1);
const button = (page: Page, line: { readonly de: string }): Locator => page.locator(".pl-story").getByRole("button", { name: line.de, exact: true });
const bar = (page: Page): Locator => page.locator(".pl-story .pl-practice");

/** KI-tty's show (hop, paint, rings) is over, so taps count. */
async function noWatch(page: Page): Promise<void> {
  await expect(page.locator(".pl-turn[data-turn='watch']")).toHaveCount(0, { timeout: 20_000 });
}

async function tapCells(page: Page, walk: Walk, cells: readonly number[]): Promise<void> {
  for (const n of cells) {
    await walk.press(cell(page, n));
    await page.waitForTimeout(150);
  }
}

/** Step nine, up to the three path pictures. */
async function nineToWay(page: Page, walk: Walk): Promise<void> {
  await walk.goStep(3);
  await expect(cell(page, 18)).toHaveAttribute("aria-label", /,/, { timeout: 10_000 });
  await noWatch(page);
  await tapCells(page, walk, [27, 36, 45]);
  await expect(button(page, T.nine.wayLeft)).toBeVisible({ timeout: 8000 });
}

/** A practice round of kind in or A: a verdict, then "Fertig malen"; the bar shows when the paint starts. */
async function finishInOut(page: Page, walk: Walk): Promise<void> {
  await noWatch(page);
  await walk.press(page.locator(".pl-story .pl-decision .pl-big").first());
  await walk.press(button(page, T.any.fillBtn));
  await expect(bar(page)).toBeVisible({ timeout: 8000 });
}

export const MID: readonly MidStep[] = [
  {
    name: "times-board:nine-way",
    async reach(page, walk) {
      await nineToWay(page, walk);
    },
  },
  {
    name: "times-board:nine-ones",
    async reach(page, walk) {
      await nineToWay(page, walk);
      await walk.press(button(page, T.nine.wayLeft));
      await walk.press(button(page, T.any.fillBtn));
      await expect(button(page, T.nine.onesDown)).toBeVisible({ timeout: 10_000 });
    },
  },
  {
    name: "times-board:four-verdict",
    async reach(page, walk) {
      await walk.goStep(4);
      await expect(button(page, T.four.yes)).toBeVisible({ timeout: 8000 });
    },
  },
  {
    name: "times-board:practice-verdict",
    async reach(page, walk) {
      await walk.goStep(8);
      await expect(page.locator(".pl-story .times-board-round-in")).toBeVisible({ timeout: 8000 });
      await expect(button(page, T.practice.yes)).toBeVisible();
    },
  },
  {
    name: "times-board:steep-b-choices",
    async reach(page, walk) {
      await walk.goStep(8);
      await finishInOut(page, walk);
      // "Steiler" opens with KI-tty's claim round: a verdict, then the one open cell (6 or 8).
      await walk.press(page.locator(".pl-story .pl-steep"));
      await expect(page.locator(".pl-story .times-board-round-C")).toBeVisible({ timeout: 8000 });
      await walk.press(button(page, T.steep.claimYes));
      await walk.press(page.locator(".pl-story .pl-hb .pl-grid-tap:not([aria-disabled='true'])").first());
      await expect(bar(page)).toBeVisible({ timeout: 8000 });
      // The bar shows only once a round is played, so untilRound cannot press through A rounds: play them here.
      for (let i = 0; i < 12; i++) {
        await walk.press(bar(page).locator(".pl-big").first());
        await page.waitForTimeout(500);
        if (await page.locator(".pl-story .times-board-round-B").isVisible()) break;
        await finishInOut(page, walk);
      }
      const L = Number(await page.locator(".pl-story .tb-pair").getAttribute("data-l"));
      expect(L, "a steep B round").toBeGreaterThan(0);
      await noWatch(page);
      await tapCells(page, walk, [L, 2 * L, 3 * L]);
      await expect(page.locator(".pl-story .pl-choices")).toBeVisible({ timeout: 8000 });
    },
  },
];

let leaveSays = 1;

/** "Nochmal" while "Fertig malen" paints a practice row. The new round says its question, and KI-tty's guess in a claim round. */
export const LEAVE_MID_SHOW: LeaveMidShow = {
  name: "times-board:practice-fill",
  async reach(page, walk) {
    await walk.goStep(8);
    await expect(page.locator(".pl-story .times-board-round-in")).toBeVisible({ timeout: 8000 });
    await walk.press(button(page, T.practice.yes));
    // By keys, with the pointer away: a pointer resting where the bar mounts lifts "Nochmal" (BigButton whileHover), and
    // the leave click then waits about 1.45 s for it to settle, so the 1.5 s paint could end before the press.
    await page.mouse.move(0, 0);
    await button(page, T.any.fillBtn).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".pl-turn[data-turn='watch']")).not.toHaveCount(0);
  },
  async leave(page, walk) {
    await walk.press(bar(page).locator(".pl-big").first());
    await expect(page.locator(".pl-story .times-board-round-in")).toBeVisible();
    leaveSays = (await page.locator(".pl-story .times-board-claim").count()) > 0 ? 2 : 1;
  },
  // Read by the spec after `leave`, when the new round is known.
  get says() {
    return leaveSays;
  },
};

/** Step two with keys only: Tab to "Los geht's!", the arrows and Enter paint 8 to 20 and predict 100, Tab to "Fertig malen". */
export const KEYS_ONLY: MidStep = {
  name: "times-board:two",
  async reach(page) {
    const focused = () => page.evaluate(() => (document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? "").trim());
    const tabTo = async (re: RegExp) => {
      for (let i = 0; i < 60; i++) {
        if (re.test(await focused())) return;
        await page.keyboard.press("Tab");
      }
      throw new Error(`walk: Tab never reached ${re}`);
    };
    await tabTo(/^Los geht's!/);
    await page.keyboard.press("Enter");
    await expect(cell(page, 6)).toHaveAttribute("aria-label", /^6, /, { timeout: 10_000 });
    await noWatch(page);
    // The board took the focus on entry, on cell 1.
    await expect.poll(focused).toBe("1");
    const right = async (n: number) => {
      for (let i = 0; i < n; i++) await page.keyboard.press("ArrowRight");
    };
    await right(7);
    for (let n = 8; n <= 20; n += 2) {
      await page.keyboard.press("Enter");
      await page.waitForTimeout(150);
      if (n < 20) await right(2);
    }
    // The last line opens for the prediction.
    await expect(cell(page, 91)).toHaveAttribute("aria-label", "91", { timeout: 8000 });
    for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowDown");
    await expect.poll(focused).toMatch(/^100\b/);
    await page.keyboard.press("Enter");
    await tabTo(new RegExp(`^${T.any.fillBtn.de}`));
    await page.keyboard.press("Enter");
    await noWatch(page);
    await expect(page.locator(".pl-story").getByRole("button", { name: /^Weiter/ })).toBeVisible({ timeout: 10_000 });
  },
};

/** Step two after three cells of hers (8, 10, 12), on the upright tablet. */
export const ROTATE_MID: MidStep = {
  name: "times-board:two-three-cells",
  async reach(page, walk) {
    await walk.goStep(1);
    await expect(cell(page, 6)).toHaveAttribute("aria-label", /^6, /, { timeout: 10_000 });
    await noWatch(page);
    await tapCells(page, walk, [8, 10, 12]);
    await expect(cell(page, 12)).toHaveAttribute("aria-label", /^12, /);
  },
};
