// X01 neighbours, the money street in the practice step: the walk's mid-step screens and Review Focus drivers.
// Practice opens with a Würfel plus round. The first "Geld" press of a visit starts the fixed Geld minus round,
// Fr. 30.50 − 17.80 with the look (M2) and KI-tty's claim (M3).
import type { Page } from "@playwright/test";
import { expect, lineOf } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import type { LeaveMidShow, MidStep } from "./types.ts";

const story = (page: Page) => page.locator(".pl-story");
const mode = (page: Page, word: "Würfel" | "Geld" | "Nur im Kopf") => story(page).locator(".nb-mode", { hasText: word });
const WATCH = ".pl-turn[data-turn='watch']";

async function toPractice(page: Page, walk: Walk): Promise<void> {
  await walk.goStep((await walk.stepCount()) - 1);
  await expect(story(page).locator(".neighbours-round-blocks")).toBeVisible();
}

/** Geld: the fixed round's look, then Weiter to KI-tty's claim. */
async function toClaim(page: Page, walk: Walk): Promise<void> {
  await toPractice(page, walk);
  await walk.press(mode(page, "Geld"));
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
  const bubble = page.locator(".pl-bubble p").first();
  const was = (await bubble.textContent()) ?? "";
  const before = (await walk.heard()).length;
  await walk.press(swap);
  await expect(bubble).not.toHaveText(was);
  // The exchange's line starts with its show; a hint waiting from before may sound first. Once a piece of KI-tty's new
  // line is heard, a later count holds only what comes after the stop.
  const kitty = (t: string) => t.replace(/KI-tty/g, "Kitty");
  const said = kitty((await bubble.textContent()) ?? "");
  const heardIt = async () => (await walk.heard()).slice(before).some((e) => said.includes(kitty(lineOf(e))));
  await expect.poll(heardIt, { timeout: 5000, message: "the exchange's line" }).toBe(true);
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
    // M8: "Nur im Kopf" from the start of a Geld round, the houses asleep and the pad in a Decision. The toggle comes
    // first: in "Nur im Kopf" the Geld press changes the view only, and "−" then starts a head round.
    name: "neighbours:head-asleep",
    reach: async (page, walk) => {
      await toPractice(page, walk);
      await walk.press(mode(page, "Nur im Kopf"));
      await walk.press(mode(page, "Geld"));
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
  // B2: the round is kept over the switch: the lent piece still waits on the Frankenhaus porch (no new round drawn).
  kept: async (page) => {
    await expect(story(page).locator(".nb-house[data-place='1'] .nb-porch .pl-piece"), "the round kept: the lent piece still waits").toBeVisible();
  },
};

let opened = 1;

/** Review Focus 2: "Nochmal" while the exchange's new coins pop in under the watch. The new round is drawn at random
 *  (with or without KI-tty's card), so `says` is read from the new round's root (`data-says`: the sounds of its opening
 *  and its hint, kit `soundsOf`). `leave` returns at once; the spec's own poll waits for those lines. */
export const LEAVE_MID_SHOW: LeaveMidShow = {
  name: "neighbours:leave-mid-exchange",
  reach: async (page, walk) => {
    await toExchange(page, walk);
    await expect(page.locator(WATCH)).not.toHaveCount(0);
  },
  leave: async (page, walk) => {
    await walk.press(page.locator(".pl-practice .pl-big").first());
    const root = story(page).locator(".nb-wrap[data-says]").first();
    await expect(root).toBeVisible();
    opened = Number(await root.getAttribute("data-says"));
    expect(opened, "the new round says what it says by itself").toBeGreaterThan(0);
  },
  get says() {
    return opened;
  },
};
