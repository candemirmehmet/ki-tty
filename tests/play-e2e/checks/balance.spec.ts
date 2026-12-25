// Named checks of the story balance (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { FREE, OPEN, expect, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { fits, only, pressOpen, row, shot, toPractice } from "./helpers.ts";

// Story.tsx STEPS: intro, take, decide, why, idea, examples, practice.
const DECIDE = 2;
const WHY = 3;
/** Her number row once the box stands alone (Run.tsx), or the main scene's (Story.tsx decide). */
const ASK = ".pl-story .pl-actions .pl-choices[data-decision]";

/** One side of an equation as eqOf writes it ("?", "2 × ?", "? + 3", "7"): its boxes and its fruit. */
function sideOf(s: string): { boxes: number; items: number } {
  const b = /(\d+) × \?/.exec(s);
  const boxes = b ? Number(b[1]) : s.includes("?") ? 1 : 0;
  const rest = s.replace(/\d+ × \?/, "").replace("?", "");
  return { boxes, items: Number(/\d+/.exec(rest)?.[0] ?? 0) };
}

/** The round on the board, read from the first equation of the trail: the hidden number and the fruit in the right pan. */
async function roundOf(page: Page): Promise<{ h: number; right: number }> {
  const eq = ((await page.locator(".pl-story .bl-eq").first().textContent()) ?? "").trim();
  const [l, r] = eq.split(" = ").map(sideOf);
  if (!l || !r || l.boxes === r.boxes) throw new Error(`walk: no balance equation in "${eq}"`);
  return { h: (r.items - l.items) / (l.boxes - r.boxes), right: r.items };
}

/** Takes away and shares by clicks only (the guided piece and plate first) until her number row shows. */
async function solveByClicks(page: Page, walk: Walk, moves = 160): Promise<boolean> {
  const ask = page.locator(ASK);
  for (let m = 0; m < moves; m++) {
    if (await ask.isVisible()) return true;
    if ((await page.locator(".pl-story .pl-piece.is-held").count()) > 0) {
      const to = page.locator(".pl-story .pl-spot[data-guide='to']");
      await walk.press((await to.count()) > 0 ? to.first() : page.locator(OPEN).first());
    } else {
      const from = page.locator(".pl-story .pl-piece[data-guide='from']:not([aria-disabled='true'])");
      const free = page.locator(FREE);
      if ((await from.count()) > 0) await walk.press(from.first());
      else if ((await free.count()) > 0) await walk.press(free.first());
    }
    await page.waitForTimeout(250);
  }
  return ask.isVisible();
}

/** What every box on the scale shows: "?" while closed, its number once open. */
const boxFaces = (page: Page): Promise<string[]> => page.locator(".pl-story .bl-scale svg text").allTextContents();

test("walk:balance-ask-before-reveal: a practice round solved by clicks asks her number while every box reads ?; a wrong number keeps the row", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("balance");
  await toPractice(walk);
  await expect(page.locator(".pl-story .bl-eq").first()).toBeVisible({ timeout: 15_000 });
  const { h } = await roundOf(page);
  expect(await solveByClicks(page, walk), "her number row after the hands-on part").toBe(true);
  expect(new Set(await boxFaces(page)), "the boxes while she is asked").toEqual(new Set(["?"]));
  const names = (await page.locator(`${ASK} button`).allTextContents()).map((t) => t.trim());
  expect(names, `the hidden ${h} among the options`).toContain(String(h));
  const wrong = names.find((n) => n !== String(h));
  expect(wrong, `a wrong option in ${JSON.stringify(names)}`).toBeDefined();
  await walk.press(page.locator(ASK).getByRole("button", { name: wrong, exact: true }));
  await page.waitForTimeout(1500);
  await expect(page.locator(ASK), "the row after a wrong number").toBeVisible();
  expect(new Set(await boxFaces(page)), "the boxes after a wrong number").toEqual(new Set(["?"]));
  await walk.press(page.locator(ASK).getByRole("button", { name: String(h), exact: true }));
  await expect.poll(async () => new Set(await boxFaces(page)), { timeout: 10_000 }).toEqual(new Set([String(h)]));
});

test("walk:balance-main-order: on the decide step the 4 sits at index 0, 1 and 2 over visits, and 7 is always there", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("balance");
  const places = new Set<number>();
  const seen: string[] = [];
  for (let v = 0; v < 20 && places.size < 3; v++) {
    await walk.goStep(WHY);
    await walk.goStep(DECIDE);
    await expect(page.locator(ASK)).toBeVisible({ timeout: 15_000 });
    const names = await walk.decisionNames();
    seen.push(names.join(" "));
    expect(names, `visit ${v + 1}`).toHaveLength(4);
    expect(names, `visit ${v + 1}`).toContain("7");
    expect(names, `visit ${v + 1}`).toContain("4");
    places.add(names.indexOf("4"));
  }
  expect([...places].sort(), `rows seen: ${seen.join("; ")}`).toEqual([0, 1, 2]);
});

test("walk:balance-twenty-fit: the decide row and a steep round of 20 fruit fit without page scroll, her number row in view", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(600_000);
  await walk.open("balance");
  // The widest row (review S8, second look): four numbers and the German hint in one compact row.
  await walk.goStep(DECIDE);
  await expect(page.locator(ASK)).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(800);
  await fits(walk, "decide");
  await expect(page.locator(ASK), "the decide row in view").toBeInViewport({ ratio: 1 });
  await toPractice(walk);
  await expect(page.locator(".pl-story .bl-eq").first()).toBeVisible({ timeout: 15_000 });
  let most = 0;
  const twenty = await walk.seekRound({
    steep: true,
    rounds: 150,
    until: async () => {
      const { right } = await roundOf(page);
      most = Math.max(most, right);
      return right >= 20;
    },
  });
  info.annotations.push({ type: "most fruit in the right pan", description: String(most) });
  expect(twenty, `a steep round with 20 fruit (most seen ${most})`).toBe(true);
  await page.waitForTimeout(800);
  await fits(walk, "20 fruit, start");
  expect(await solveByClicks(page, walk), "her number row after the hands-on part").toBe(true);
  await page.waitForTimeout(800);
  await fits(walk, "20 fruit, her number row");
  await expect(page.locator(ASK), "her number row in view").toBeInViewport({ ratio: 1 });
});

test("walk:balance-shots: one picture of each step's first screen and of each worked example, for the scale's layout before and after a kit change", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(420_000);
  await walk.open("balance");
  const steps = await walk.stepCount();
  for (let i = 0; i < steps; i++) {
    await walk.goStep(i);
    await page.waitForTimeout(1200);
    await shot(page, info, "balance", `step-${i}`);
  }
  // The examples step opens the first example; each next one shows once the one before is solved.
  await walk.goStep((await walk.stepsOfKind("practice"))[0] - 1);
  for (const id of ["twins", "pears", "both"]) {
    await expect(page.locator(".pl-story .bl-eq").first()).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(1200);
    await shot(page, info, "balance", `example-${id}`);
    if (id === "both") break;
    const { h } = await roundOf(page);
    // The first example waits for her «Zeig es mir» before any piece moves.
    const showMe = page.getByRole("button", { name: "Zeig es mir", exact: true });
    if (await showMe.isVisible()) {
      await pressOpen(walk, showMe);
      await page.waitForTimeout(3000);
    }
    expect(await solveByClicks(page, walk), `her number row in example ${id}`).toBe(true);
    await walk.press(page.locator(ASK).getByRole("button", { name: String(h), exact: true }));
    const more = page.locator(".pl-story").getByRole("button", { name: "Noch ein Beispiel", exact: true });
    await expect(more, `the next example after ${id}`).toBeVisible({ timeout: 20_000 });
    expect(await pressOpen(walk, more), `the next example after ${id} opens`).toBe(true);
  }
});
