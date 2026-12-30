// Named checks of the story balance (R-S6), each with the story's tags so a story or package walk runs it.
import { at } from "../../../src/play/kit/at.ts";
import type { Page } from "@playwright/test";
import { T } from "../../../src/play/stories/balance/text.ts";
import { FREE, OPEN, expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { TABLETS, checkScreen, untilRound } from "../mid/types.ts";
import { storyTags } from "../stories.ts";
import { actionsButton, fits, only, pressOpen, row, shot, toPractice } from "./helpers.ts";

// Story.tsx STEPS: intro, take, decide, why, idea, examples, practice.
const DECIDE = 2;
const WHY = 3;
/** Her number row once the box stands alone (Run.tsx), or the main scene's (Story.tsx decide). */
const ASK = ".pl-story .pl-actions .pl-choices[data-decision]";
/** The root of a riddle round (Riddle.tsx). */
const RIDDLE = ".pl-story .balance-round-riddle";

/** One side of an equation as eqOf writes it ("?", "2 × ?", "? + 3", "7"): its boxes and its fruit. */
function sideOf(s: string): { boxes: number; items: number } {
  const b = /(\d+) × \?/.exec(s);
  const boxes = b ? Number(b[1]) : s.includes("?") ? 1 : 0;
  const rest = s.replace(/\d+ × \?/, "").replace("?", "");
  return { boxes, items: Number(/\d+/.exec(rest)?.[0] ?? 0) };
}

/** The round on the board, read from the first equation of the trail: the hidden number and the fruit in the right pan. */
async function roundOf(page: Page): Promise<{ h: number; right: number }> {
  // A riddle round (her own riddle) has no equation until she has built it: it counts as no scale round.
  if (await page.locator(RIDDLE).isVisible()) return { h: 0, right: 0 };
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
  await walk.goStep(at(await walk.stepsOfKind("practice"), 0, "practice step") - 1);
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

// Round 2: the fourth example (three boxes) and the riddle she sets KI-tty (Riddle.tsx).
const R = T.riddle;
const STEP_NAMES = ["intro", "take", "decide", "why", "idea", "examples", "practice"];
const riddle = (page: Page) => page.locator(RIDDLE).first();
const again = (page: Page) => page.locator(".pl-practice .pl-big").first();
const watch = (page: Page) => page.locator(".pl-turn[data-turn='watch']");
/** Fits at every moment of the next 1.4 s, so the kit's your-turn pop (scale 1.22 for 1.2 s after a show) is measured too. */
async function fitsThrough(page: Page, walk: Walk, where: string): Promise<void> {
  for (let t = 0; t < 8; t++) {
    await fits(walk, `${where} (+${t * 200} ms)`);
    await page.waitForTimeout(200);
  }
}
const phaseIs = (page: Page, phase: string, timeout = 20_000) => expect(riddle(page)).toHaveAttribute("data-phase", phase, { timeout });

/** Practice, then "Nochmal" until a riddle round (with `marker` on its root) is on screen. */
async function toRiddle(page: Page, walk: Walk, marker = ""): Promise<void> {
  await toPractice(walk);
  await page.waitForTimeout(1200);
  await untilRound(page, walk, `.balance-round-riddle${marker}`, 40);
  await page.waitForTimeout(800);
}

/** Taps the basket n times: each tap puts one apple on the one open place. */
async function addApples(page: Page, walk: Walk, n: number): Promise<void> {
  const src = page.locator(".pl-story .bl-src");
  for (let i = 0; i < n; i++) {
    expect(await pressOpen(walk, src, 8000), `apple ${i + 1} of ${n}`).toBe(true);
    await page.waitForTimeout(200);
  }
}

/** Builds her riddle: h in the box, a beside it, the right pan to level. `snap` is called at R1 and R2. */
async function buildRiddle(page: Page, walk: Walk, h: number, a: number, snap?: (name: string) => Promise<void>): Promise<void> {
  await addApples(page, walk, h);
  await expect(riddle(page)).toHaveAttribute("data-box", String(h));
  await snap?.("riddle-R1-hide");
  await walk.press(actionsButton(page, R.close.de));
  await phaseIs(page, "beside");
  await addApples(page, walk, a);
  await expect(riddle(page)).toHaveAttribute("data-beside", String(a));
  await snap?.("riddle-R2-beside");
  await walk.press(actionsButton(page, R.ready.de));
  await phaseIs(page, "level");
  await snap?.("riddle-R3-level-empty");
  await addApples(page, walk, h + a - 1);
  await snap?.("riddle-R3-level");
  await addApples(page, walk, 1);
}

/** The vertical offset of the left pan against the right (negative: the left pan is up, the scale tips right). */
async function panOffset(page: Page): Promise<number> {
  const ys = await page.locator(`${RIDDLE} .pl-scale-pan`).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  return (ys[0] ?? 0) - (ys[1] ?? 0);
}

test("walk:balance-three-boxes: the fourth example reaches three plates and her number row", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(480_000);
  await walk.open("balance");
  await walk.goStep(at(await walk.stepsOfKind("practice"), 0, "practice step") - 1);
  for (const id of ["twins", "pears", "both"]) {
    await expect(page.locator(".pl-story .bl-eq").first()).toBeVisible({ timeout: 15_000 });
    const { h } = await roundOf(page);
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
  await expect(page.locator(".pl-story .bl-eq").first()).toHaveText("3 × ? + 2 = 14", { timeout: 15_000 });
  await page.waitForTimeout(1200);
  await shot(page, info, "balance", "example-three");
  for (let m = 0; m < 40 && (await page.locator(".pl-story .bl-plate").count()) === 0; m++) await solveByClicks(page, walk, 1);
  await expect(page.locator(".pl-story .bl-plate"), "three plates").toHaveCount(3);
  await page.waitForTimeout(600);
  await fits(walk, "example three, sharing");
  await shot(page, info, "balance", "example-three-share");
  expect(await solveByClicks(page, walk), "her number row in example three").toBe(true);
  await page.waitForTimeout(800);
  expect(await walk.decisionNames(), "the hidden 4 among the options").toContain("4");
  await fits(walk, "example three, her number row");
  await shot(page, info, "balance", "example-three-ask");
});

test("walk:balance-riddle-reachable: Nochmal brings a riddle round, which opens with the open box and fits", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open("balance");
  await toRiddle(page, walk);
  await phaseIs(page, "hide");
  await expect(page.locator(`${RIDDLE} .bl-openbox`)).toBeVisible();
  await fitsThrough(page, walk, "riddle, start");
  await checkScreen(walk, "riddle, start", TABLETS.includes(info.project.name));
  await shot(page, info, "balance", "riddle-R0-start");
});

test("walk:balance-riddle-level-only: the riddle is built only when the right pan holds box and beside together; every phase fits", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(420_000);
  await walk.open("balance");
  await toRiddle(page, walk);
  const snap = async (name: string) => {
    await fitsThrough(page, walk, name);
    await shot(page, info, "balance", name);
  };
  // Up to one apple short of level the scale still asks for more.
  const h = 3;
  const a = 2;
  await addApples(page, walk, h);
  await walk.press(actionsButton(page, R.close.de));
  await phaseIs(page, "beside");
  await addApples(page, walk, a);
  await walk.press(actionsButton(page, R.ready.de));
  await phaseIs(page, "level");
  await addApples(page, walk, h + a - 1);
  await page.waitForTimeout(600);
  await expect(riddle(page), "one short of level").toHaveAttribute("data-phase", "level");
  expect(await panOffset(page), "the left pan is down").toBeGreaterThan(20);
  await addApples(page, walk, 1);
  await expect(riddle(page), "level at box plus beside").not.toHaveAttribute("data-phase", "level", { timeout: 5000 });
  await expect(riddle(page)).toHaveAttribute("data-right", String(h + a));
  await snap("riddle-R4-solve");
  await phaseIs(page, "judge", 40_000);
  await expect(page.locator(".pl-story .bl-kcard .bl-knum")).toBeVisible();
  await snap("riddle-R5-judge");
  await walk.press(page.locator(".pl-story .pl-actions").getByRole("button", { name: R.yes.de, exact: true }));
  await phaseIs(page, "open");
  await snap("riddle-R6-open");
  await walk.press(actionsButton(page, R.openBtn.de));
  await phaseIs(page, "over", 40_000);
  await expect(again(page)).toBeVisible();
  await snap("riddle-R6-over");
  // Two rows of buttons under the scene: the mouse on the lower one (its hover scale) still fits, in both languages.
  await actionsButton(page, T.moreBtn.de).hover();
  await snap("riddle-R6-over-hover");
  await walk.setLang("tr");
  await page.waitForTimeout(800);
  await expect(riddle(page)).toHaveAttribute("data-phase", "over");
  await actionsButton(page, T.moreBtn.tr).hover();
  await snap("riddle-R6-over-hover-tr");
});

test("walk:balance-riddle-phases-shots: pictures of R1 to R3 while she builds", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open("balance");
  await toRiddle(page, walk);
  await buildRiddle(page, walk, 4, 3, async (name) => {
    await page.waitForTimeout(500);
    await fits(walk, name);
    await shot(page, info, "balance", name);
  });
  await expect(riddle(page)).not.toHaveAttribute("data-phase", "level", { timeout: 5000 });
});

test("walk:balance-riddle-left-slip: KI-tty takes from the left only, the scale tips right and she says the right pan's number", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(420_000);
  await walk.open("balance");
  await toRiddle(page, walk, "[data-kitty='left']");
  await buildRiddle(page, walk, 2, 3);
  await phaseIs(page, "judge", 40_000);
  await fitsThrough(page, walk, "left-only slip");
  await expect(riddle(page)).toHaveAttribute("data-said", "5");
  await expect(page.locator(".pl-story .bl-eq").last()).toHaveText(/\? < 5$/);
  await page.waitForTimeout(800);
  expect(await panOffset(page), "the left pan is up").toBeLessThan(-20);
  await fits(walk, "left-only slip, tipped");
  await shot(page, info, "balance", "riddle-left-slip");
});

test("walk:balance-lang-mid-round: Turkish while she lays apples beside the box keeps the phase and her apples", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open("balance");
  await toRiddle(page, walk);
  await addApples(page, walk, 4);
  await walk.press(actionsButton(page, R.close.de));
  await phaseIs(page, "beside");
  await addApples(page, walk, 2);
  await page.waitForTimeout(800);
  const before = (await walk.heard()).length;
  await walk.setLang("tr");
  await expect.poll(async () => (await walk.heard()).length, { timeout: 5000, message: "the phase line in Turkish" }).toBeGreaterThan(before);
  await page.waitForTimeout(1500);
  await expect(riddle(page)).toHaveAttribute("data-phase", "beside");
  await expect(riddle(page)).toHaveAttribute("data-box", "4");
  await expect(riddle(page)).toHaveAttribute("data-beside", "2");
  const heard = (await walk.heard()).slice(before).map(lineOf);
  expect(heard, "the beside line in Turkish").toContain(R.beside.tr);
  expect(heard.filter((l) => l === R.beside.de), "no German after the switch").toEqual([]);
  await checkScreen(walk, "riddle in Turkish", TABLETS.includes(info.project.name));
});

test("walk:balance-riddle-keys-only: R1 by Tab and Enter: an apple into the box, then Schachtel zu", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open("balance");
  await toRiddle(page, walk);
  const focusOn = async (sel: string, what: string) => {
    for (let i = 0; i < 40; i++) {
      if (await page.evaluate((s) => !!document.activeElement?.matches(s), sel)) return;
      await page.keyboard.press("Tab");
      await page.waitForTimeout(80);
    }
    throw new Error(`walk: Tab never reached ${what}`);
  };
  await focusOn(".pl-story .bl-src", "the basket");
  await page.keyboard.press("Enter");
  await expect(riddle(page)).toHaveAttribute("data-box", "1", { timeout: 5000 });
  await page.keyboard.press("Enter");
  await expect(riddle(page)).toHaveAttribute("data-box", "2", { timeout: 5000 });
  expect(await page.evaluate(() => document.activeElement !== document.body), "focus stays on the page's parts").toBe(true);
  await focusOn(".pl-story .pl-actions .pl-big[data-tone='plain']", "Schachtel zu");
  await page.keyboard.press("Enter");
  await phaseIs(page, "beside", 5000);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => !!document.activeElement?.matches(".pl-story .bl-src")), "focus on the basket after closing").toBe(true);
});

test("walk:balance-leave-mid-show: Nochmal while KI-tty solves ends her show; no line of it comes later", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open("balance");
  await toRiddle(page, walk);
  await buildRiddle(page, walk, 3, 3);
  await expect(watch(page), "KI-tty's show runs").not.toHaveCount(0, { timeout: 5000 });
  await page.waitForTimeout(1500);
  const at = (await walk.heard()).length;
  await walk.press(again(page));
  await expect(watch(page), "the show's watch ends").toHaveCount(0, { timeout: 3000 });
  await expect.poll(async () => (await walk.heard()).length - at, { timeout: 5000, message: "the new round's first line" }).toBeGreaterThan(0);
  await page.waitForTimeout(4000);
  const after = (await walk.heard()).slice(at).map(lineOf);
  const old = new Set<string>([R.built.de, R.solve.de, R.solveLeft.de, R.iSay.de, R.judge.de]);
  expect(after.filter((l) => old.has(l)), `no line of the old show: ${JSON.stringify(after)}`).toEqual([]);
  expect(await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body), "focus in the new round").toBe(true);
  await checkScreen(walk, "after leaving the show", TABLETS.includes(info.project.name));
});

test("walk:balance-largest-fits: the steep three-box round with the most fruit, and the largest riddle (9 in the box, 6 beside, 15 on the right)", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(600_000);
  await walk.open("balance");
  await toPractice(walk);
  await expect(page.locator(".pl-practice")).toBeVisible({ timeout: 15_000 });
  let most = 0;
  await walk.seekRound({
    steep: true,
    rounds: 40,
    until: async () => {
      if (await page.locator(RIDDLE).isVisible()) return false;
      const eq = ((await page.locator(".pl-story .bl-eq").first().textContent()) ?? "").trim();
      if (!eq.startsWith("3 × ?")) return false;
      const { right } = await roundOf(page);
      if (right > most) {
        most = right;
        await page.waitForTimeout(600);
        await fits(walk, `three boxes against ${right}`);
        await shot(page, info, "balance", "largest-three-boxes");
      }
      return right >= 20;
    },
  });
  const largest = `three boxes: most fruit on the right ${most} (20 is the most)`;
  info.annotations.push({ type: "largest", description: largest });
  console.log(`[${info.project.name}] balance largest: ${largest}`);
  expect(most, "a three-box round came").toBeGreaterThan(0);
  await untilRound(page, walk, ".balance-round-riddle", 40);
  await page.waitForTimeout(800);
  await addApples(page, walk, 9);
  await fits(walk, "riddle, 9 in the box");
  await walk.press(actionsButton(page, R.close.de));
  await phaseIs(page, "beside");
  await addApples(page, walk, 6);
  await walk.press(actionsButton(page, R.ready.de));
  await phaseIs(page, "level");
  await addApples(page, walk, 14);
  await page.waitForTimeout(600);
  await fits(walk, "riddle, 14 of 15 on the right");
  await shot(page, info, "balance", "largest-riddle-level");
  await addApples(page, walk, 1);
  await phaseIs(page, "judge", 60_000);
  await fitsThrough(page, walk, "riddle 9 + 6, KI-tty's answer and the trail");
  await checkScreen(walk, "largest riddle", TABLETS.includes(info.project.name));
  await shot(page, info, "balance", "largest-riddle-judge");
});

test("walk:balance-every-step-fresh: every step opens fresh from a stored resume and fits", { tag: storyTags(row("balance")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open("balance");
  for (let i = 0; i < STEP_NAMES.length; i++) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), ["ki-tty.resume", `balance:${i}`] as const);
    await page.goto("about:blank");
    await walk.open("balance");
    await expect(page.locator(".pl-step-dot").nth(i), `step ${i + 1}`).toHaveAttribute("aria-current", "step");
    await page.waitForTimeout(1200);
    await fits(walk, `step ${STEP_NAMES[i]} fresh`);
    await shot(page, info, "balance", `fresh-step-${i + 1}-${STEP_NAMES[i]}`);
  }
});
