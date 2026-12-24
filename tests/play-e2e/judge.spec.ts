// Decisions (K1, K6): the choices come in more than one order, share one neutral fill, and keep their order
// and tried marks through a language switch (Review Focus 3).
import type { Page } from "@playwright/test";
import { OPTION, expect, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import { hasOrderVariation } from "./measure.ts";
import { COLOUR_NAMED, FIXED_ORDER, PLAYTEST } from "./stories.ts";

/** A fresh page on story `id`: the page reloads, so every decision draws its order anew (R-36 seeds). */
async function fresh(page: Page, walk: Walk, id: string): Promise<void> {
  await page.goto("about:blank");
  await walk.open(id);
}

/** The first step whose decision is a set of why cards, or -1. */
async function findWhyStep(page: Page, walk: Walk): Promise<number> {
  const n = await walk.stepCount();
  for (let i = 0; i < n; i++) {
    await walk.goStep(i);
    const found = await expect(page.locator(".pl-why[data-decision] .pl-why-card").nth(1))
      .toBeVisible({ timeout: 4000 })
      .then(() => true, () => false);
    if (found) return i;
  }
  return -1;
}

const cardNames = (page: Page) => page.locator(".pl-why-card").evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
const triedNames = (page: Page) => page.locator(".pl-why-item[data-tried] .pl-why-card").evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));

for (const id of PLAYTEST) {
  test.describe(id, () => {
    test("a decision step: its order varies, one neutral fill, walk:K1-order-holds", async ({ page, walk }) => {
      test.setTimeout(240_000);
      await walk.open(id);
      const step = await walk.findDecisionStep();
      expect(step, "a step with a decision of two or more choices").not.toBe(-1);

      const fills = await walk.decisionFills();
      const named = new Set(COLOUR_NAMED[id] ?? []);
      const neutral = new Set([...fills.values()].filter((f) => !named.has(f)));
      expect([...neutral], `fills of ${[...fills.keys()].join(" | ")}`).toHaveLength(1);

      // K1: the order survives DE to TR and back.
      const before = await walk.decisionNames();
      await walk.setLang("tr");
      await walk.setLang("de");
      expect(await walk.decisionNames(), "walk:K1-order-holds").toEqual(before);

      // R-W7: a decision fixed on purpose is skipped; the order check takes the next decision with two choices.
      let orderStep = step;
      const fixed = FIXED_ORDER[id];
      if (fixed && (await page.locator(`.pl-story ${fixed}[data-decision]:visible`).count()) > 0) {
        orderStep = -1;
        const n = await walk.stepCount();
        for (let i = step + 1; i < n && orderStep < 0; i++) {
          await walk.goStep(i);
          const other = page.locator(`.pl-story [data-decision]:visible:not(${fixed})`).filter({ has: page.locator(OPTION).nth(1) });
          if (await other.first().waitFor({ timeout: 6000 }).then(() => true, () => false)) orderStep = i;
        }
        expect(orderStep, `a decision after the fixed ${fixed}`).not.toBe(-1);
      }

      // R-36: up to 20 fresh visits until two orders differ. Past a fixed decision, read the one found above.
      const names = (): Promise<string[]> =>
        orderStep === step || !fixed
          ? walk.decisionNames()
          : page
              .locator(`.pl-story [data-decision]:visible:not(${fixed})`)
              .filter({ has: page.locator(OPTION).nth(1) })
              .first()
              .locator(OPTION)
              .evaluateAll((els) => els.map((e) => (e.getAttribute("aria-label") ?? e.textContent ?? "").replace(/\s+/g, " ").trim()));
      const orders = [await names()];
      for (let v = 0; v < 20 && !hasOrderVariation(orders); v++) {
        await fresh(page, walk, id);
        await walk.goStep(orderStep);
        orders.push(await names());
      }
      expect(hasOrderVariation(orders), `orders seen: ${orders.map((o) => o.join(" | ")).join(" ; ")}`).toBe(true);
    });

    test("walk:K6-tried-holds: a wrong why card keeps its mark and the order through DE, TR, DE", async ({ page, walk }) => {
      test.setTimeout(180_000);
      await walk.open(id);
      const step = await findWhyStep(page, walk);
      expect(step, "a step with why cards").not.toBe(-1);
      const count = await page.locator(".pl-why-card").count();
      // The right card may move the story on; then a fresh page tries the next card.
      let marked = false;
      for (let c = 0; c < count && !marked; c++) {
        if (c > 0) {
          await fresh(page, walk, id);
          await walk.goStep(step);
        }
        const card = page.locator(".pl-why-card").nth(c);
        await expect(card).toBeVisible();
        await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
        await walk.press(card);
        await page.waitForTimeout(1500);
        marked = (await page.locator(".pl-why-card").count()) === count && (await triedNames(page)).length === 1;
      }
      expect(marked, "a card that keeps the chooser on screen").toBe(true);
      if (id === "apples") {
        await expect(page.locator(".pl-kitty-col .kt-kitty"), "walk:K7-wrong-pick").toHaveAttribute("data-mood", "thinking");
        await expect(page.locator(".pl-tumble")).toHaveCount(0);
      }
      const order = await cardNames(page);
      const tried = await triedNames(page);
      await walk.setLang("tr");
      await walk.setLang("de");
      expect(await cardNames(page)).toEqual(order);
      expect(await triedNames(page)).toEqual(tried);
    });
  });
}
