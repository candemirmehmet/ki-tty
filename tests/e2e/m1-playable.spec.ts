// Task 0028: M1 is playable in a real browser with the keyboard alone, from the opener through M1-W
// to the end of one practice round, in German and in Turkish, at 1280 by 600. On every screen each
// target is at least 48 by 48 px (ADR-0010) and nothing scrolls. The build serves the real
// content/src, and the interface words are read from its /data/ files, never written here.
import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

const MINUS = "−";
// The right why option of M1-W, by a few of its words.
const WHY = { de: /dieselben Dinge/, tr: /aynı şeyler/ } as const;

async function uiWords(page: Page, lang: "de" | "tr"): Promise<(name: string) => string> {
  const file = (await (await page.request.get(`/data/ui.${lang}.json`)).json()) as { lines: Record<string, { text: string }> };
  return (name) => {
    const text = file.lines[`ui.${name}`]?.text;
    if (text === undefined) throw new Error(`no ui line ${name}`);
    return text;
  };
}

const hasFocus = async (target: Locator): Promise<boolean> => (await target.and(target.page().locator(":focus")).count()) === 1;

/** Tab until `target` has the focus. */
async function tabTo(page: Page, target: Locator): Promise<void> {
  await expect(target).toBeVisible();
  for (let presses = 0; presses < 60; presses++) {
    if (await hasFocus(target)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Tab never reached ${target}`);
}

async function pressOn(page: Page, target: Locator, key: "Enter" | "Space" = "Enter"): Promise<void> {
  await tabTo(page, target);
  await page.keyboard.press(key);
}

async function expectTargetsAndNoScroll(page: Page): Promise<void> {
  const targets = page.locator("button, [role=checkbox], [role=radio], [role=switch]");
  const count = await targets.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const target = targets.nth(i);
    const box = await target.boundingBox();
    expect(box, `${target} has no box`).not.toBeNull();
    expect(box?.width, `${target} width`).toBeGreaterThanOrEqual(48);
    expect(box?.height, `${target} height`).toBeGreaterThanOrEqual(48);
  }
  const size: { height: number; width: number; innerHeight: number; innerWidth: number } = await page.evaluate(
    "({ height: document.documentElement.scrollHeight, width: document.documentElement.scrollWidth, innerHeight: window.innerHeight, innerWidth: window.innerWidth })",
  );
  expect(size.height, "the page scrolls down").toBeLessThanOrEqual(size.innerHeight);
  // The frame clips what does not fit, so nothing of the screen may reach below the window either.
  const lowest: number = await page.evaluate(
    "Math.max(...[...document.querySelectorAll('main *')].map((element) => element.getBoundingClientRect().bottom))",
  );
  expect(lowest, "something is cut off at the bottom").toBeLessThanOrEqual(size.innerHeight);  expect(size.width, "the page scrolls sideways").toBeLessThanOrEqual(size.innerWidth);
}

// One round of cards: swap the minus card, tick the cards that stay the same, check, go on.
async function playCards(page: Page, ui: (name: string) => string): Promise<void> {
  const cards = page.locator(".kt-swap-card");
  await expect(cards).toHaveCount(3);
  await expectTargetsAndNoScroll(page);
  const minus = page.locator(`.kt-swap-card[aria-label*="${MINUS}"]`);
  await pressOn(page, minus.getByRole("button", { name: ui("swap") }));
  await expect(minus.getByRole("img")).toBeVisible();
  await expectTargetsAndNoScroll(page);
  const keys = ["Space", "Enter"] as const;
  const same = page.locator(`.kt-swap-card:not([aria-label*="${MINUS}"])`);
  for (let i = 0; i < 2; i++) {
    await pressOn(page, same.nth(i).getByRole("checkbox"), keys[i]);
    await expect(same.nth(i).getByRole("checkbox")).toBeChecked();
  }
  await pressOn(page, page.getByRole("button", { name: ui("check") }));
  const next = page.getByRole("button", { name: ui("next"), exact: true });
  await expect(next).toBeVisible();
  await expectTargetsAndNoScroll(page);
  await pressOn(page, next);
}

for (const lang of ["de", "tr"] as const) {
  test(`M1 plays with the keyboard alone at 1280 by 600 (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto("/");
    const ui = await uiWords(page, lang);
    if (lang === "tr") {
      await pressOn(page, page.getByRole("button", { name: "Türkçe" }));
      await expect(page.getByRole("button", { name: "Türkçe" })).toHaveAttribute("aria-pressed", "true");
    }
    const next = page.getByRole("button", { name: ui("next"), exact: true });

    // The opener.
    await expect(next).toBeVisible();
    await expectTargetsAndNoScroll(page);
    await pressOn(page, next);

    // M1-W: the cards, then the why step. Tab reaches each of its options, wherever the seed put the right one.
    await playCards(page, ui);
    const why = page.getByRole("radio", { name: WHY[lang] });
    await expectTargetsAndNoScroll(page);
    await pressOn(page, why, "Space");
    await expect(why).toBeChecked();
    await pressOn(page, page.getByRole("button", { name: ui("check") }));
    await expect(next).toBeVisible();
    await expectTargetsAndNoScroll(page);
    await pressOn(page, next);

    // The offer, one practice round, and the offer again.
    const yes = page.getByRole("button", { name: ui("anotherRoundYes") });
    await expect(yes).toBeVisible();
    await expectTargetsAndNoScroll(page);
    await pressOn(page, yes);
    await playCards(page, ui);
    await expect(yes).toBeVisible();
    await expect(page.getByRole("button", { name: ui("stop") })).toBeVisible();
    await expectTargetsAndNoScroll(page);
  });
}
