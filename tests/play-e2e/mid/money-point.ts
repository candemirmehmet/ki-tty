// B01 money-point, Franken und Rappen: the walk's mid-step screens and Review Focus drivers. Step dots: 1 pay,
// 4 claim, 7 examples, 8 practice. Practice opens in the normal band (pay or claim); "Steiler" draws basket, pair,
// piggy or fewest. A coin goes in by pressing its stack, then a bowl (both bowls accept, so no one-press place).
import type { Page } from "@playwright/test";
import { expect } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { untilRound } from "./types.ts";
import type { LeaveMidShow, MidStep } from "./types.ts";

const story = (page: Page) => page.locator(".pl-story");
const WATCH = ".pl-turn[data-turn='watch']";
const noWatch = (page: Page) => expect(page.locator(WATCH)).toHaveCount(0, { timeout: 8000 });
const stack = (page: Page, key: string) => story(page).locator(`.mp-source [data-stack='${key}'] .pl-piece`).first();
/** 0 the Franken bowl, 1 the Rappen bowl. */
const bowl = (page: Page, i: 0 | 1) => story(page).locator(".mp-bowl").nth(i).locator(".pl-spot");
const bowlOf = (key: string): 0 | 1 => (Number(key.slice(1)) >= 100 ? 0 : 1);

async function lay(page: Page, walk: Walk, key: string): Promise<void> {
  await walk.press(stack(page, key));
  await walk.press(bowl(page, bowlOf(key)));
}

/** Fewest coins for a Rappen amount from the Kasse (5 Rp to 5 Fr); the Rappen part stays under 100, so no swap runs. */
function coins(amount: number): string[] {
  const out: string[] = [];
  let left = amount;
  for (const v of [500, 200, 100, 50, 20, 10, 5]) {
    while (left >= v) {
      out.push(`c${v}`);
      left -= v;
    }
  }
  return out;
}

async function toPractice(page: Page, walk: Walk): Promise<void> {
  await walk.goStep(8);
  await expect(story(page).locator(".mp-round")).toBeVisible();
}

async function toPayRound(page: Page, walk: Walk): Promise<void> {
  await toPractice(page, walk);
  await untilRound(page, walk, ".money-point-round-pay");
  await noWatch(page);
}

export const MID: readonly MidStep[] = [
  {
    // Step 5 after "Ja, 5 Rappen": the sign in digit boxes, the card, the two check tags with their plates.
    name: "money-point:claim-after-verdict",
    reach: async (page, walk) => {
      await walk.goStep(4);
      await expect(story(page).locator(".mp-claim")).toBeVisible();
      await walk.press(story(page).locator(".pl-decision button").first());
      await expect(story(page).locator(".mp-check")).toHaveCount(2);
      await noWatch(page);
    },
  },
  {
    // Example 1 after both plates: the swap done, bowls 2 | 30, the bowl numbers lit.
    name: "money-point:example1-after-pour",
    reach: async (page, walk) => {
      await walk.goStep(7);
      await expect(story(page).locator(".mp-pour-plates")).toBeVisible();
      await walk.press(story(page).locator(".pl-decision button").first());
      for (let i = 0; i < 2; i++) {
        // The Theke is the one open Spot, so pressing a plate pours it at once.
        await walk.press(story(page).locator(".mp-plate-piece").first());
        await noWatch(page);
      }
      await expect(story(page).locator(".mp-num[data-lit]")).toHaveCount(2);
    },
  },
  {
    // A steep pair round after the first amount: the first slip under its tag, the empty counter for the second.
    name: "money-point:pair-after-first-slip",
    reach: async (page, walk) => {
      await toPractice(page, walk);
      await walk.press(page.locator(".pl-practice .pl-steep"));
      await untilRound(page, walk, ".money-point-round-pair");
      await noWatch(page);
      await walk.press(story(page).locator(".pl-decision button").first());
      const first = Number(await story(page).locator(".money-point-round-pair").getAttribute("data-first"));
      for (const key of coins(first)) {
        await lay(page, walk, key);
        await noWatch(page);
      }
      await expect(story(page).locator(".mp-slip")).toHaveCount(1);
    },
  },
];

/** Review Focus 1: a normal pay round with 1 Franken and 10 Rappen in the bowls. */
export const LANG_MID_ROUND: MidStep = {
  name: "money-point:lang-mid-pay",
  reach: async (page, walk) => {
    await toPayRound(page, walk);
    await lay(page, walk, "c100");
    await lay(page, walk, "c10");
    await noWatch(page);
    await expect(story(page).locator(".pl-money-tray .pl-piece")).not.toHaveCount(0);
    await page.waitForTimeout(1500);
  },
};

/** Review Focus 2: "Nochmal" while the seller swaps 100 Rappen. The new round says one line (pay or claim); its hints
 *  are silent. */
export const LEAVE_MID_SHOW: LeaveMidShow = {
  name: "money-point:leave-mid-swap",
  reach: async (page, walk) => {
    await toPayRound(page, walk);
    await lay(page, walk, "c50");
    await noWatch(page);
    await walk.press(stack(page, "c50"));
    await walk.press(bowl(page, 1));
    await expect(page.locator(WATCH)).not.toHaveCount(0);
  },
  leave: async (page, walk) => {
    await walk.press(page.locator(".pl-practice .pl-big").first());
    await expect(story(page).locator(".mp-round")).toBeVisible();
  },
  says: 1,
};

/** Review Focus 4: step 2 (pay Fr. 1.50) with keys only. A step dot and each stack and bowl get focus from the script
 *  (no pointer), Enter picks and places. */
export const KEYS_ONLY: MidStep = {
  name: "money-point:pay-keys",
  async reach(page) {
    const enterOn = async (target: ReturnType<typeof stack>) => {
      await target.focus();
      await page.keyboard.press("Enter");
    };
    await page.locator(".pl-step-dot").nth(1).focus();
    await page.keyboard.press("Enter");
    await expect(story(page).locator(".mp-counter")).toBeVisible();
    await noWatch(page);
    await enterOn(stack(page, "c100"));
    await enterOn(bowl(page, 0));
    await page.waitForTimeout(500);
    await enterOn(stack(page, "c50"));
    await enterOn(bowl(page, 1));
    await expect(story(page).locator(".mp-tag[data-lit]")).toBeVisible();
    await story(page).getByRole("button", { name: /^Weiter/ }).focus();
  },
};
