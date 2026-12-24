// X01 neighbours, the money street in the practice step: the walk's mid-step screens and Review Focus drivers.
// Practice opens with a Würfel plus round. "Geld" then "−" starts the first Geld minus round of the visit, the fixed
// Fr. 30.50 − 17.80 with the look (M2) and KI-tty's claim (M3).
import type { Page } from "@playwright/test";
import { expect } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import type { LeaveMidShow, MidStep } from "./types.ts";

const story = (page: Page) => page.locator(".pl-story");
const mode = (page: Page, word: "Würfel" | "Geld" | "Nur im Kopf") => story(page).locator(".nb-mode", { hasText: word });
const WATCH = ".pl-turn[data-turn='watch']";

async function toPractice(page: Page, walk: Walk): Promise<void> {
  await walk.goStep((await walk.stepCount()) - 1);
  await expect(story(page).locator(".neighbours-round-blocks")).toBeVisible();
}

/** Geld, then −: the fixed round's look, then Weiter to KI-tty's claim. */
async function toClaim(page: Page, walk: Walk): Promise<void> {
  await toPractice(page, walk);
  await walk.press(mode(page, "Geld"));
  await walk.press(story(page).getByRole("button", { name: "Minus", exact: true }));
  await expect(story(page).locator(".neighbours-round-look")).toBeVisible();
  await walk.press(story(page).locator(".nb-next button"));
  await expect(story(page).locator(".neighbours-round-claim")).toBeVisible();
  await expect(story(page).locator(".pl-decision button")).toHaveCount(2);
}

/** Through the claim ("Ja, stimmt") into the work, then the first exchange: the Zehnernote into the Frankenhaus and «wechseln». */
async function toExchange(page: Page, walk: Walk): Promise<void> {
  await toClaim(page, walk);
  await walk.press(story(page).locator(".pl-decision button", { hasText: "Ja, stimmt" }));
  await expect(story(page).locator(".neighbours-round-money")).toBeVisible();
  await walk.press(story(page).locator(".nb-porch .pl-piece"));
  const swap = story(page).locator(".nb-act", { hasText: "wechseln" });
  await expect(swap).toBeVisible();
  await walk.press(swap);
}

export const MID: readonly MidStep[] = [
  {
    // M3: the fullest screen, four houses, the written sum, KI-tty's card and the Ja/Nein pair.
    name: "neighbours:claim-open",
    reach: async (page, walk) => {
      await toClaim(page, walk);
      await expect(story(page).locator(".nb-kcard")).toBeVisible();
    },
  },
  {
    // M8: "Nur im Kopf" from the start of a Geld round, the houses asleep and the pad in a Decision.
    name: "neighbours:head-asleep",
    reach: async (page, walk) => {
      await toPractice(page, walk);
      await walk.press(mode(page, "Geld"));
      await walk.press(mode(page, "Nur im Kopf"));
      await walk.press(story(page).getByRole("button", { name: "Minus", exact: true }));
      await expect(story(page).locator(".neighbours-round-head")).toBeVisible();
      await expect(story(page).locator(".nb-house[data-asleep='true']")).toHaveCount(4);
      await expect(story(page).locator("[data-decision] .nb-pad")).toBeVisible();
    },
  },
];

/** Review Focus 1: a Geld round after its first exchange, in German. */
export const LANG_MID_ROUND: MidStep = {
  name: "neighbours:lang-mid-round",
  reach: async (page, walk) => {
    await toExchange(page, walk);
    await expect(page.locator(WATCH)).toHaveCount(0, { timeout: 5000 });
    // The Frankenhaus now holds 10 Frankenstücke and lends one on: the next piece waits under it.
    await expect(story(page).locator(".nb-house[data-place='1'] .nb-porch .pl-piece")).toBeVisible();
  },
};

let opened = 1;

/** Review Focus 2: "Nochmal" while the exchange's new coins pop in under the watch. The new round is drawn at random
 *  (with or without KI-tty's card), so `says` is read from the new round's root (`data-says`: its opening's recorded
 *  pieces and its hint), and `leave` waits until all of them were heard. */
export const LEAVE_MID_SHOW: LeaveMidShow = {
  name: "neighbours:leave-mid-exchange",
  reach: async (page, walk) => {
    await toExchange(page, walk);
    await expect(page.locator(WATCH)).not.toHaveCount(0);
  },
  leave: async (page, walk) => {
    const before = (await walk.heard()).length;
    await walk.press(page.locator(".pl-practice .pl-big").first());
    await page.waitForTimeout(300);
    const root = story(page).locator(".nb-wrap[data-says]").first();
    await expect(root).toBeVisible();
    opened = Number(await root.getAttribute("data-says"));
    expect(opened, "the new round says what it says by itself").toBeGreaterThan(0);
    await expect.poll(async () => (await walk.heard()).length - before, { timeout: 60_000 }).toBeGreaterThanOrEqual(opened);
  },
  get says() {
    return opened;
  },
};
