// Decisions (K1, K6): the choices come in more than one order and share one neutral fill; a wrong pick keeps
// its order and tried mark through a language switch, and a practice round keeps its numbers (Review Focus 1);
// a double tap moves the story on at most once and says no line twice (Review Focus 2).
import type { Locator, Page } from "@playwright/test";
import { SECOND_TAP_MS } from "../../src/play/kit/tuning.ts";
import { BOARD, OPTION, boardNumbers, expect, lineOf, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import { RESUME_KEY } from "../../src/play/kit/resume.ts";
import { hasOrderVariation } from "./measure.ts";
import { DEEP, FILL, STORIES, runsOn, storyTags } from "./stories.ts";
import type { StoryWalk } from "./stories.ts";

/**
 * A fresh page on story `id`: the page reloads, so every decision draws its order anew (R-36 seeds). The stored step
 * is forgotten first: a reload on the story's address would resume there (U01) and skip the fresh entry.
 */
async function fresh(page: Page, walk: Walk, id: string): Promise<void> {
  await page.evaluate((k) => localStorage.removeItem(k), RESUME_KEY);
  await page.goto("about:blank");
  await walk.open(id);
}

const choiceNames = (els: Element[]): string[] => els.map((e) => (e.getAttribute("aria-label") ?? e.textContent ?? "").replace(/\s+/g, " ").trim());

const whyCardsShown = (page: Page, timeout: number): Promise<boolean> =>
  expect(page.locator(".pl-why[data-decision] .pl-why-card").nth(1))
    .toBeVisible({ timeout })
    .then(() => true, () => false);

/** A verdict on screen outside a why chooser: the first visible decision with two open choices. */
const verdictIn = (page: Page): Locator =>
  page.locator(`.pl-story [data-decision]:visible:not(.pl-why):not(${BOARD})`).filter({ has: page.locator(OPTION).nth(1) }).first();

/**
 * The why cards on step `step`. A why step may open with a verdict and show its cards only after it (slanted-bed,
 * plan Task 8 kind rule): then each verdict choice is tried once, on the same page while the verdict stays, else
 * on a fresh page.
 */
async function reachWhyCards(page: Page, walk: Walk, id: string, step: number, wait = 4000): Promise<boolean> {
  if (await whyCardsShown(page, wait)) return true;
  const pressed = new Set<string>();
  for (let t = 0; t < 4; t++) {
    if ((await walk.currentStep()) !== step || (await verdictIn(page).count()) === 0) {
      if (t === 0) return false;
      await fresh(page, walk, id);
      await walk.goStep(step);
      if (await whyCardsShown(page, wait)) return true;
      if ((await verdictIn(page).count()) === 0) return false;
    }
    const names = await verdictIn(page).locator(OPTION).evaluateAll(choiceNames);
    const c = names.findIndex((n) => !pressed.has(n));
    const name = names[c];
    if (name === undefined) return false;
    pressed.add(name);
    const choice = verdictIn(page).locator(OPTION).nth(c);
    await expect(choice).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
    await walk.press(choice);
    if (await whyCardsShown(page, wait)) return true;
  }
  return false;
}

/** The first step whose decision is a set of why cards, or -1: the why steps first (KG3), then every step. */
async function findWhyStep(page: Page, walk: Walk, id: string): Promise<number> {
  const n = await walk.stepCount();
  const why = await walk.stepsOfKind("why");
  const order = [...new Set([...why, ...Array.from({ length: n }, (_, i) => i)])];
  for (const i of order) {
    await walk.goStep(i);
    // Only a step of kind why gets its verdict answered; elsewhere a verdict could move the story on.
    const found = why.includes(i) ? await reachWhyCards(page, walk, id, i) : await whyCardsShown(page, 4000);
    if (found) return i;
  }
  return -1;
}

const cardNames = (page: Page) => page.locator(".pl-why-card").evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
const triedNames = (page: Page) => page.locator(".pl-why-item[data-tried] .pl-why-card").evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));

/** The decision on screen: the first visible one with two choices. */
const decisionIn = (page: Page): Locator =>
  page.locator(`.pl-story [data-decision]:visible:not(${BOARD})`).filter({ has: page.locator(OPTION).nth(1) }).first();

/** The why chooser on screen. */
const whyIn = (page: Page): Locator => page.locator(".pl-story .pl-why[data-decision]:visible").first();

/** Its choices in DOM order, and which of them carry a tried mark (on the choice or its why item). */
const decisionState = (page: Page, root: Locator = decisionIn(page)) =>
  root
    .locator("button:not(.pl-why-say)")
    .evaluateAll((els) => ({
      names: els.map((e) => (e.getAttribute("aria-label") ?? e.textContent ?? "").replace(/\s+/g, " ").trim()),
      tried: els.flatMap((e, i) => (e.closest("[data-tried]") ? [i] : [])),
    }));

const enabled = async (page: Page, i: number) =>
  expect(decisionIn(page).locator("button:not(.pl-why-say)").nth(i)).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });

const firstChoice = (page: Page): Locator => decisionIn(page).locator("button:not(.pl-why-say)").first();

/**
 * On why step `step` (cards on screen): presses card after card, a fresh page each, until a card keeps the chooser
 * with one tried mark. The right card may move the story on.
 */
async function wrongWhyCard(page: Page, walk: Walk, id: string, step: number): Promise<boolean> {
  const count = await page.locator(".pl-why-card").count();
  for (let c = 0; c < count; c++) {
    if (c > 0) {
      await fresh(page, walk, id);
      await walk.goStep(step);
      expect(await reachWhyCards(page, walk, id, step, 8000), "the why cards again on a fresh page").toBe(true);
    }
    const card = page.locator(".pl-why-card").nth(c);
    await expect(card).toBeVisible();
    await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
    // A tap this soon after the cards appear counts as the second tap of a double tap and is ignored (WhyChooser).
    await page.waitForTimeout(SECOND_TAP_MS);
    await walk.press(card);
    await page.waitForTimeout(1500);
    if ((await page.locator(".pl-why-card").count()) === count && (await triedNames(page)).length === 1) return true;
  }
  return false;
}

/**
 * Double-clicks the first choice and checks that no line is heard twice, the step moves at most once, and the second
 * tap marks no reason card that took the choice's place (a why card tapped on purpose may carry its own one mark).
 */
async function doubleTap(page: Page, walk: Walk, step: number): Promise<void> {
  const from = (await walk.heard()).length;
  const onWhyCard = await firstChoice(page).evaluate((e) => e.classList.contains("pl-why-card"));
  // force: a choice locked while KI-tty speaks is aria-disabled, which Playwright waits out; she can tap it anyway.
  await firstChoice(page).dblclick({ force: true });
  await page.waitForTimeout(5000);
  // Raw entries: a recording that falls back to the device voice is one line said once, not twice.
  const heard = (await walk.heard()).slice(from);
  // A count says the same number again on purpose (three pieces of 20, plate after plate from 1); lines are words.
  const twice = heard.filter((l, i) => heard.indexOf(l) !== i && !/^\d+$/.test(lineOf(l))).map(lineOf);
  expect(twice, `walk:K1-double-tap: lines heard ${JSON.stringify(heard.map(lineOf))}`).toEqual([]);
  expect(await walk.currentStep(), "walk:K1-double-tap: the step moves at most once").toBeLessThanOrEqual(step + 1);
  expect((await triedNames(page)).length, "walk:K1-double-tap: no reason card marked by the second tap").toBeLessThanOrEqual(
    onWhyCard ? 1 : 0,
  );
}

async function checkOrderVaries(page: Page, walk: Walk, s: StoryWalk, step: number): Promise<void> {
  // R-W7: a decision fixed on purpose is skipped; the order check takes the next decision with two choices.
  let orderStep = step;
  const fixed = s.fixedOrder;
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
  const names = (): Promise<string[]> =>
    orderStep === step || !fixed
      ? walk.decisionNames()
      : page
          .locator(`.pl-story [data-decision]:visible:not(${fixed})`)
          .filter({ has: page.locator(OPTION).nth(1) })
          .first()
          .locator(OPTION)
          .evaluateAll((els) => els.map((e) => (e.getAttribute("aria-label") ?? e.textContent ?? "").replace(/\s+/g, " ").trim()));
  // R-36: up to 20 fresh visits until two orders differ.
  const orders = [await names()];
  for (let v = 0; v < 20 && !hasOrderVariation(orders); v++) {
    await fresh(page, walk, s.id);
    await walk.goStep(orderStep);
    orders.push(await names());
  }
  expect(hasOrderVariation(orders), `orders seen: ${orders.map((o) => o.join(" | ")).join(" ; ")}`).toBe(true);
}

async function checkOneFill(walk: Walk, s: StoryWalk): Promise<void> {
  const fills = await walk.decisionFills();
  const named = new Set(s.colourNamed.map((c) => FILL[c]));
  const neutral = new Set([...fills.values()].filter((f) => !named.has(f)));
  expect([...neutral], `fills of ${[...fills.keys()].join(" | ")}`).toHaveLength(1);
}

for (const s of STORIES) {
  const id = s.id;
  test.describe(id, { tag: storyTags(s) }, () => {
    test.beforeEach(({}, info) => {
      test.skip(!runsOn("judge", info.project.name, s, DEEP), "matrix");
    });

    test(`a decision step (${s.decision}): its order varies, one neutral fill, walk:K1-order-holds`, async ({ page, walk }) => {
      test.skip(s.decision === "none", s.why.decision ?? "");
      test.setTimeout(240_000);
      await walk.open(id);
      if (s.decision === "why") {
        const step = await findWhyStep(page, walk, id);
        expect(step, "a step with why cards").not.toBe(-1);
        const orders = [await cardNames(page)];
        for (let v = 0; v < 20 && !hasOrderVariation(orders); v++) {
          await fresh(page, walk, id);
          await walk.goStep(step);
          expect(await reachWhyCards(page, walk, id, step, 8000), "the why cards on a fresh page").toBe(true);
          orders.push(await cardNames(page));
        }
        expect(hasOrderVariation(orders), `card orders seen: ${orders.map((o) => o.join(" | ")).join(" ; ")}`).toBe(true);
        return;
      }
      const step = await walk.findDecisionStep();
      expect(step, "a step with a decision of two or more choices").not.toBe(-1);
      await checkOneFill(walk, s);
      // K1: the order survives DE to TR and back.
      const before = await walk.decisionNames();
      await walk.setLang("tr");
      await walk.setLang("de");
      expect(await walk.decisionNames(), "walk:K1-order-holds").toEqual(before);
      // "numbers": the story's named check pins the right one's place; here only the row and its fill.
      if (s.decision === "judge") await checkOrderVaries(page, walk, s, step);
    });

    test(`walk:K6-tried-holds ${id}: a wrong why card keeps its mark and the order through DE, TR, DE`, async ({ page, walk }) => {
      test.setTimeout(180_000);
      await walk.open(id);
      const kinds = await walk.stepsOfKind("why");
      const step = await findWhyStep(page, walk, id);
      if (step < 0 && kinds.length === 0) {
        test.info().annotations.push({ type: "no why step", description: `${id}: no step of kind why and no why cards` });
        return;
      }
      expect(step, "a step with why cards").not.toBe(-1);
      // The right card may move the story on; then a fresh page tries the next card.
      expect(await wrongWhyCard(page, walk, id, step), "a card that keeps the chooser on screen").toBe(true);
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

    test(`walk:K1-lang-holds ${id}: a wrong pick and a practice round hold through DE to TR`, async ({ page, walk }) => {
      test.setTimeout(300_000);
      await walk.open(id);
      if (s.decision !== "none") {
        const step = await walk.findDecisionStep();
        expect(step, "a step with a decision").not.toBe(-1);
        const count = (await decisionState(page)).names.length;
        // A wrong pick leaves the same decision on screen; a right one may move on, then a fresh page tries the next.
        let kept: Awaited<ReturnType<typeof decisionState>> | null = null;
        for (let c = 0; c < count && !kept; c++) {
          if (c > 0) {
            await fresh(page, walk, id);
            await walk.goStep(step);
          }
          const before = await decisionState(page);
          await enabled(page, c);
          await walk.press(decisionIn(page).locator("button:not(.pl-why-say)").nth(c));
          await page.waitForTimeout(1500);
          const onStep = (await walk.currentStep()) === step;
          const after = onStep && (await decisionIn(page).count()) > 0 ? await decisionState(page) : null;
          if (after && JSON.stringify(after.names) === JSON.stringify(before.names)) kept = after;
        }
        // A one-shot claim moves on after any verdict and has no tried state; walk:K1-order-holds pins its order.
        // Then the wrong pick runs on the why step, whose chooser keeps its cards after a wrong one.
        let scope = decisionIn;
        if (!kept) {
          await fresh(page, walk, id);
          const why = await findWhyStep(page, walk, id);
          if (why >= 0 && (await wrongWhyCard(page, walk, id, why))) {
            kept = await decisionState(page, whyIn(page));
            scope = whyIn;
            test.info().annotations.push({ type: "one-shot claim", description: `${id}: one-shot claim, checked on the why step` });
          }
        }
        expect(kept, "a pick that keeps the decision on screen, or a wrong why card").not.toBeNull();
        if (kept) {
          // Only the why chooser marks every tried choice; JudgeButtons and BigButton carry no mark to compare.
          if ((await scope(page).locator(".pl-why-item").count()) > 0)
            expect(kept.tried.length, "walk:K1-lang-holds: the picked why card carries the tried mark").toBeGreaterThan(0);
          else if (kept.tried.length === 0)
            test.info().annotations.push({ type: "no tried mark", description: `${id}: the decision marks no tried choice; only its order is checked` });
          await walk.setLang("tr");
          const tr = await decisionState(page, scope(page));
          expect(tr.names, "the choices in Turkish").toHaveLength(kept.names.length);
          expect(tr.tried, "walk:K1-lang-holds: the tried mark").toEqual(kept.tried);
          await walk.setLang("de");
          expect(await decisionState(page, scope(page)), "walk:K1-lang-holds: the order").toEqual(kept);
        }
      }

      await page.goto("about:blank");
      await walk.open(id);
      await walk.goStep((await walk.stepsOfKind("practice"))[0] ?? (await walk.stepCount()) - 1);
      await page.waitForTimeout(3000);
      if (s.langNumbers === "perLang") {
        // The digits change with the money; the round kind on the root is what the switch keeps.
        const kind = () =>
          page.locator(`[class*='${id}-round-']`).first().evaluate((e, p) => [...e.classList].find((c) => c.startsWith(p)) ?? null, `${id}-round-`);
        const before = await kind();
        expect(before, `a ${id}-round-<kind> root on the practice step`).not.toBeNull();
        await walk.setLang("tr");
        await page.waitForTimeout(800);
        expect(await kind(), "walk:K1-lang-holds: the round's kind").toBe(before);
        test.info().annotations.push({ type: "langNumbers", description: `${id}: ${s.why.langNumbers ?? ""}` });
      } else {
        const numbers = await boardNumbers(page);
        await walk.setLang("tr");
        await page.waitForTimeout(800);
        expect(await boardNumbers(page), "walk:K1-lang-holds: the round's numbers").toEqual(numbers);
      }
    });

    test(`walk:K1-double-tap ${id}: a double tap while KI-tty speaks says no line twice and moves on at most once`, async ({ page, walk }) => {
      test.skip(s.decision === "none", s.why.decision ?? "");
      test.setTimeout(120_000);
      await walk.open(id);
      const step = await walk.findDecisionStep();
      expect(step, "a step with a decision").not.toBe(-1);
      // A fresh entry, so KI-tty's line starts over and the tap lands while the choices are still locked.
      await fresh(page, walk, id);
      await walk.press(page.locator(".pl-step-dot").nth(step));
      await expect.poll(() => decisionIn(page).locator(OPTION).count(), { timeout: 6000 }).toBeGreaterThanOrEqual(2);
      // A choice pops in from scale 0 (NumberChoices); the forced tap needs its settled box, not one still growing.
      let lastWidth = -1;
      await expect
        .poll(
          async () => {
            const width = (await firstChoice(page).boundingBox())?.width ?? 0;
            const settled = width > 0 && Math.abs(width - lastWidth) < 0.5;
            lastWidth = width;
            return settled;
          },
          { timeout: 3000, intervals: [150] },
        )
        .toBe(true);
      if ((await firstChoice(page).getAttribute("aria-disabled")) !== "true")
        test.info().annotations.push({ type: "open at once", description: `${id}: the first choice was open when it appeared, so no tap landed while KI-tty spoke` });
      await doubleTap(page, walk, step);
    });

    test(`walk:K1-double-tap ${id}: a double tap on an open first choice says no line twice and moves on at most once`, async ({ page, walk }) => {
      test.skip(s.decision === "none", s.why.decision ?? "");
      test.setTimeout(120_000);
      await walk.open(id);
      const step = await walk.findDecisionStep();
      expect(step, "a step with a decision").not.toBe(-1);
      await enabled(page, 0);
      await doubleTap(page, walk, step);
    });
  });
}
