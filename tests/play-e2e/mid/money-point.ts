// B01 money-point, Franken und Rappen: the walk's mid-step screens and Review Focus drivers. Step dots: 1 pay,
// 4 claim, 7 examples, 8 practice. Practice opens in the normal band (pay or claim); "Steiler" draws basket, pair,
// piggy or fewest. A coin goes in by pressing its stack, then a bowl (both bowls accept, so no one-press place).
import type { Page } from "@playwright/test";
import { T } from "../../../src/play/stories/money-point/text.ts";
import { expect, lineOf } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import type { LeaveMidShow, MidStep } from "./types.ts";

const story = (page: Page) => page.locator(".pl-story");
const WATCH = ".pl-turn[data-turn='watch']";
const noWatch = (page: Page) => expect(page.locator(WATCH)).toHaveCount(0, { timeout: 8000 });
const stack = (page: Page, key: string) => story(page).locator(`.mp-source [data-stack='${key}'] .pl-piece`).first();
/** 0 the Franken bowl, 1 the Rappen bowl. */
const bowl = (page: Page, i: 0 | 1) => story(page).locator(".mp-bowl").nth(i).locator(".pl-spot");
const bowlOf = (key: string): 0 | 1 => (Number(key.slice(1)) >= 100 ? 0 : 1);
const bowlStacks = (page: Page, i: 0 | 1) => story(page).locator(".mp-bowl").nth(i).locator(".pl-money-slot");
/** Presses a bowl as a finger would: on its Spot, or on its first stack once coins lie over the Spot's middle (a
 *  tap on a bowl's stack places the held coin there too; the Spot alone is then covered and never takes the click). */
async function pressBowl(page: Page, walk: Walk, i: 0 | 1): Promise<void> {
  // A kind leaving in a flight stays a moment as an aria-hidden picture (data-leaving) with no target: skip it.
  const slot = bowlStacks(page, i).and(page.locator(":not([data-leaving])")).first();
  await walk.press((await slot.count()) > 0 ? slot : bowl(page, i));
}

async function lay(page: Page, walk: Walk, key: string): Promise<void> {
  await walk.press(stack(page, key));
  await pressBowl(page, walk, bowlOf(key));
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

/** Presses Nochmal until a round of `marker` shows, at most 40 times, waiting after each press until the old round has
 *  left (a busy tablet is slow). Not plan Task 10's 12: any change to the draws moves the seeded sequence (quiet.ts),
 *  and the pair round once came only at the 12th press. Four steep kinds drawn evenly miss one in 40 presses about
 *  once in 100 000. */
async function untilRound(page: Page, walk: Walk, marker: string, max = 40): Promise<void> {
  const shown = story(page).locator(marker).first();
  const current = story(page).locator(".mp-round").first();
  await expect(current).toBeVisible({ timeout: 3000 });
  for (let i = 0; i <= max; i++) {
    if (await shown.isVisible()) return;
    if (i === max) break;
    const old = await current.elementHandle();
    await walk.press(page.locator(".pl-practice .pl-big").first());
    await old?.waitForElementState("hidden", { timeout: 3000 }).catch(() => undefined);
    await expect(current).toBeVisible({ timeout: 3000 });
  }
  throw new Error(`walk: no ${marker} round after ${max} presses of Nochmal`);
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
      // The tag row is a NumberChoices (.pl-choices), not a Decision.
      await walk.press(story(page).locator(".pl-choices button").first());
      for (let i = 0; i < 2; i++) {
        // The Theke is the one open Spot, so pressing a plate pours it at once.
        await walk.press(story(page).locator(".mp-plate-piece").first());
        await noWatch(page);
      }
      await expect(story(page).locator(".mp-num[data-lit]")).toHaveCount(2);
      // The swapped 50 Rappen pair leaves the Rappen bowl with a shrink: the moment is the swap done, bowls 2 | 30.
      await expect(bowlStacks(page, 1)).toHaveCount(2);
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
    const before = (await walk.heard()).length;
    await walk.press(stack(page, "c50"));
    await pressBowl(page, walk, 1);
    await expect(page.locator(WATCH)).not.toHaveCount(0);
    // The watch comes with the swap, its line a moment later (the speech queue waits for quiet): "Nochmal" is pressed
    // once the line sounds, so a swap line heard after the press is one the leave failed to stop.
    await expect.poll(async () => (await walk.heard()).slice(before).map(lineOf), { message: "the swap line" }).toContain(T.practice.swap.de);
    await expect(page.locator(WATCH)).not.toHaveCount(0);
  },
  leave: async (page, walk) => {
    await walk.press(page.locator(".pl-practice .pl-big").first());
    await expect(story(page).locator(".mp-round")).toBeVisible();
    // A mouse left on Nochmal keeps its hover lift (scale 1.06), 4 px past the story's bottom: a look, not a scroll
    // (.pl-story does not scroll), so the pointer moves off before the screen is measured, as a hand would.
    await page.mouse.move(1, 1);
  },
  says: 1,
};

/** Where the focus is: "purse:<key>" (a purse stack or the purse), "bowl0" or "bowl1" (a bowl's Spot or one of its
 *  stacks), "start", "next", "story" (anything else in the story) or "page". */
const where = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return "page";
    if (el.closest(".pl-story .mp-source")) return `purse:${el.closest("[data-stack]")?.getAttribute("data-stack") ?? ""}`;
    const b = el.closest(".pl-story .mp-bowl");
    if (b) return `bowl${[...document.querySelectorAll(".pl-story .mp-bowl")].indexOf(b)}`;
    const text = (el.textContent ?? "").trim();
    if (/^Los geht's!/.test(text)) return "start";
    if (/^Weiter/.test(text)) return "next";
    return el.closest(".pl-story") ? "story" : "page";
  });

/** Tab (or Shift+Tab) until the focus is at `want`; returns where it was on the way. */
async function tabTo(page: Page, want: string, max: number, back = false): Promise<string[]> {
  const seen: string[] = [];
  for (let i = 0; i <= max; i++) {
    const at = await where(page);
    if (at === want) return seen;
    seen.push(at);
    if (i < max) await page.keyboard.press(back ? "Shift+Tab" : "Tab");
  }
  throw new Error(`walk: ${back ? "Shift+Tab" : "Tab"} never reached ${want} (${seen.join(" ")})`);
}

/** Review Focus 4: step 2 (pay Fr. 1.50) with keys only: Tab to "Los geht's!", Tab from the purse forward to the
 *  Franken bowl, Shift+Tab back to the purse, Tab past the Franken bowl to the Rappen bowl, Enter then Enter for each
 *  coin, Tab to Weiter. The DOM order purse, tag, bowls is checked too (UX B01-1). */
export const KEYS_ONLY: MidStep = {
  name: "money-point:pay-keys",
  async reach(page) {
    await tabTo(page, "start", 60);
    await page.keyboard.press("Enter");
    await expect(story(page).locator(".mp-counter")).toBeVisible();
    await noWatch(page);
    const order = await story(page)
      .locator(".mp-counter")
      .evaluate((c) => {
        const [src, tag, bowls] = [".mp-source", ".mp-tag", ".mp-bowls"].map((sel) => c.querySelector(sel));
        const after = (a: Element | null | undefined, b: Element | null | undefined) => !!a && !!b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
        return after(src, tag) && after(tag, bowls);
      });
    expect(order, "DOM order purse, tag, bowls").toBe(true);

    const toPurse = await tabTo(page, "purse:c100", 40);
    expect(toPurse.filter((w) => w.startsWith("bowl")), "no bowl before the purse").toEqual([]);
    await page.keyboard.press("Enter");
    const toFranken = await tabTo(page, "bowl0", 12);
    expect(toFranken.every((w) => w.startsWith("purse:")), `purse then Franken bowl: ${toFranken.join(" ")}`).toBe(true);
    await page.keyboard.press("Enter");
    await noWatch(page);

    await tabTo(page, "purse:c50", 14, true);
    await page.keyboard.press("Enter");
    const toRappen = await tabTo(page, "bowl1", 16);
    expect(toRappen, "the Franken bowl comes before the Rappen bowl").toContain("bowl0");
    expect(toRappen.filter((w) => !w.startsWith("purse:") && w !== "bowl0"), `nothing between: ${toRappen.join(" ")}`).toEqual([]);
    await page.keyboard.press("Enter");
    await expect(story(page).locator(".mp-tag[data-lit]")).toBeVisible();
    await noWatch(page);
    await tabTo(page, "next", 20);
  },
};
