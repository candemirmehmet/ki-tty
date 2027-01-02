// Named checks of the story liquids, each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { T } from "../../../src/play/stories/liquids/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { TABLETS, checkScreen } from "../mid/types.ts";
import { storyTags } from "../stories.ts";
import { fits, only, pressOpen, row, shot, toPractice } from "./helpers.ts";

const ID = "liquids";
const TAGS = { tag: storyTags(row(ID)) };
const STEP_NAMES = ["intro", "tall", "guess", "fill", "why", "half", "idea", "examples", "practice"] as const;
const stepOf = (name: (typeof STEP_NAMES)[number]): number => STEP_NAMES.indexOf(name);

const wrap = (page: Page) => page.locator(".pl-story .lq-wrap").first();
const round = (page: Page) => page.locator(".pl-story .lq-round").first();
const actions = (page: Page) => page.locator(".pl-story .pl-actions");
const glass = (page: Page) => page.locator(`.pl-story .lq-tray .pl-piece[aria-label="${T.L.glass.de}"]`).first();
const openSpot = (page: Page) => page.locator(".pl-story .pl-spot[data-open=true]").first();
const again = (page: Page) => page.locator(".pl-practice .pl-big").first();
const steeper = (page: Page) => page.locator(".pl-practice .pl-steep");
const heardSince = async (walk: Walk, from: number) => (await walk.heard()).slice(from).map(lineOf);

/** Puts a piece onto a jug: a tap pours at once when one jug is open, else it picks it up and a tap on a jug puts it. */
async function pourPiece(page: Page, walk: Walk, piece: ReturnType<Page["locator"]>): Promise<void> {
  await pressOpen(walk, piece);
  await page.waitForTimeout(200);
  if (await page.locator(".pl-story .pl-piece.is-held").count()) await walk.press(openSpot(page));
  await page.waitForTimeout(250);
}

async function finishRound(page: Page, walk: Walk): Promise<void> {
  const r = round(page);
  await r.waitFor({ timeout: 10_000 });
  await page.waitForTimeout(400);
  const kind = await r.getAttribute("data-kind");
  const answer = String(await r.getAttribute("data-answer"));
  if ((await r.getAttribute("data-phase")) !== "done") {
    if (kind === "fill") {
      for (let i = 0; i < Number(answer); i++) await pourPiece(page, walk, glass(page));
    } else if (kind === "tall") {
      await pressOpen(walk, actions(page).getByRole("button", { name: KIT.yes.de }));
      for (let i = 0; i < 2; i++) await pourPiece(page, walk, page.locator(".pl-story .lq-cups .pl-piece").first());
    } else if (kind === "more") {
      const name = { left: T.practice.left, right: T.practice.right, same: T.practice.same }[answer as "left" | "right" | "same"].de;
      await pressOpen(walk, actions(page).getByRole("button", { name }));
    } else {
      const text = kind === "ml" ? `${answer} ml` : `${answer} dl`;
      await pressOpen(walk, actions(page).locator("[data-decision] button").filter({ hasText: new RegExp(`^${text}$`) }).first());
    }
  }
  await expect(again(page)).toBeVisible({ timeout: 10_000 });
}

async function nextRound(page: Page, walk: Walk, steep = false): Promise<void> {
  await finishRound(page, walk);
  await walk.press(steep ? steeper(page) : again(page));
  await page.waitForTimeout(900);
  await round(page).waitFor({ timeout: 10_000 });
}

test("walk:liquids-tall-caught: the bowl against KI-tty's tall glass, both poured by tap, the slip and the praise", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("tall"));
  await page.waitForTimeout(800);
  const before = (await walk.heard()).length;
  await pressOpen(walk, actions(page).getByRole("button", { name: T.tall.wide.de }));
  await expect(wrap(page)).toHaveAttribute("data-phase", "check");
  for (let i = 0; i < 2; i++) await pourPiece(page, walk, page.locator(".pl-story .lq-cups .pl-piece").first());
  await expect(wrap(page)).toHaveAttribute("data-phase", "done");
  await expect(page.locator('.pl-story .pl-gauge[aria-label="Erster Messbecher, 2 Deziliter"]')).toHaveCount(1);
  await expect(page.locator('.pl-story .pl-gauge[aria-label="Zweiter Messbecher, 3 Deziliter"]')).toHaveCount(1);
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "KI-tty's slip" }).toContain(T.tall.result.de);
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "the praise" }).toContain(T.praise.de);
  await fits(walk, "tall checked");
  await shot(page, info, ID, "tall-checked");
});

test("walk:liquids-fill-ten: fewer than 100, ten glasses by tap, a tap on the jug takes one back, 10 dl fill it", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await walk.goStep(stepOf("guess"));
  await page.waitForTimeout(800);
  await pressOpen(walk, actions(page).getByRole("button", { name: T.guess.fewer.de }));
  await expect.poll(() => walk.currentStep(), { timeout: 10_000 }).toBe(stepOf("fill"));
  await page.waitForTimeout(600);
  const before = (await walk.heard()).length;
  for (let i = 1; i <= 3; i++) {
    await pourPiece(page, walk, glass(page));
    await expect(wrap(page)).toHaveAttribute("data-level", String(i));
  }
  await walk.press(page.locator(".pl-story .pl-spot").first());
  await expect(wrap(page), "a tap takes the last glass back").toHaveAttribute("data-level", "2");
  for (let i = 3; i <= 10; i++) {
    await pourPiece(page, walk, glass(page));
    await expect(wrap(page)).toHaveAttribute("data-level", String(i));
  }
  await expect(wrap(page)).toHaveAttribute("data-phase", "done");
  await expect.poll(() => heardSince(walk, before), { timeout: 20_000, message: "full" }).toContain(T.fill.full.de);
  await fits(walk, "jug full");
  await shot(page, info, ID, "fill-full");
});

test("walk:liquids-keyboard-pour: Enter on a glass pours it", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(120_000);
  await walk.open(ID);
  await walk.goStep(stepOf("fill"));
  await page.waitForTimeout(800);
  await expect(glass(page)).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await glass(page).focus();
  await page.keyboard.press("Enter");
  await expect(wrap(page)).toHaveAttribute("data-level", "1");
  await expect(page.locator('.pl-story .pl-spot[aria-label="Krug, 1 Deziliter"]')).toHaveCount(1);
});

test("walk:liquids-why-right: the right card goes on to the half litre", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("why"));
  await page.waitForTimeout(800);
  await fits(walk, "why cards");
  const card = page.locator(".pl-why-card").filter({ hasText: T.whyA.de }).first();
  await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await walk.press(card);
  await expect.poll(() => walk.currentStep(), { timeout: 20_000 }).toBe(stepOf("half"));
});

test("walk:liquids-half: one bottle is half the jug, the second fills it", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("half"));
  await page.waitForTimeout(800);
  await pourPiece(page, walk, page.locator(".pl-story .lq-tray .pl-piece").first());
  await expect(wrap(page)).toHaveAttribute("data-level", "5");
  await pourPiece(page, walk, page.locator(".pl-story .lq-tray .pl-piece").first());
  await expect(wrap(page)).toHaveAttribute("data-level", "10");
  await expect(actions(page).getByRole("button", { name: /Weiter/ })).toBeVisible();
  await fits(walk, "two bottles");
});

test("walk:liquids-examples: fill to the arrow (one taken back), then estimate and measure the drink bottle", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await walk.goStep(stepOf("idea"));
  await page.waitForTimeout(800);
  await pressOpen(walk, actions(page).getByRole("button", { name: new RegExp(T.idea.more.de) }));
  await expect(wrap(page)).toHaveAttribute("data-ex", "1");
  for (let i = 1; i <= 2; i++) await pourPiece(page, walk, glass(page));
  await walk.press(page.locator(".pl-story .pl-spot").first());
  await expect(wrap(page), "a tap takes the last glass back").toHaveAttribute("data-level", "1");
  for (let i = 0; i < 2; i++) await pourPiece(page, walk, glass(page));
  await expect(wrap(page)).toHaveAttribute("data-level", "3");
  await expect(wrap(page)).toHaveAttribute("data-done", "true");
  await fits(walk, "ex1 done");
  await pressOpen(walk, actions(page).getByRole("button", { name: new RegExp(T.idea.more.de) }));
  await expect(wrap(page)).toHaveAttribute("data-ex", "2");
  await pressOpen(walk, actions(page).locator("[data-decision] button").filter({ hasText: /^5 dl$/ }).first());
  await pourPiece(page, walk, page.locator(".pl-story .lq-tray .pl-piece").first());
  await expect(wrap(page)).toHaveAttribute("data-done", "true");
  await expect(actions(page).getByRole("button", { name: new RegExp(KIT.practise.de) })).toBeVisible();
  await fits(walk, "ex2 done");
  await shot(page, info, ID, "examples-done");
});

test("walk:liquids-lang-mid-pour: Turkish mid-pour keeps the level and the step", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("fill"));
  await page.waitForTimeout(800);
  for (let i = 0; i < 3; i++) await pourPiece(page, walk, glass(page));
  await expect(wrap(page)).toHaveAttribute("data-level", "3");
  await walk.setLang("tr");
  await page.waitForTimeout(1500);
  expect(await walk.currentStep()).toBe(stepOf("fill"));
  await expect(wrap(page)).toHaveAttribute("data-level", "3");
  await expect(page.locator('.pl-story .pl-spot[aria-label="Sürahi, 3 çay bardağı"]')).toHaveCount(1);
  await expect(page.locator(".pl-story .lq-tray .pl-piece")).toHaveCount(7);
  await checkScreen(walk, "fill in Turkish", TABLETS.includes(info.project.name));
});

test("walk:liquids-lang-mid-round: Turkish mid-round keeps the round and its phase", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  const r = round(page);
  const kind = await r.getAttribute("data-kind");
  const answer = await r.getAttribute("data-answer");
  if (kind === "tall") await pressOpen(walk, actions(page).getByRole("button", { name: KIT.no.de }));
  if (kind === "fill") await pourPiece(page, walk, glass(page));
  await page.waitForTimeout(600);
  const phase = await r.getAttribute("data-phase");
  await walk.setLang("tr");
  await page.waitForTimeout(1500);
  await expect(r).toHaveAttribute("data-kind", String(kind));
  await expect(r).toHaveAttribute("data-answer", String(answer));
  await expect(r).toHaveAttribute("data-phase", String(phase));
  await checkScreen(walk, "practice in Turkish", TABLETS.includes(info.project.name));
});

test("walk:liquids-every-step-fresh: every step opens fresh from a stored resume and fits; every practice kind once", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(600_000);
  await walk.open(ID);
  for (let i = 0; i < STEP_NAMES.length; i++) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), ["ki-tty.resume", `${ID}:${i}`] as const);
    await page.goto("about:blank");
    await walk.open(ID);
    await expect(page.locator(".pl-step-dot").nth(i), `step ${i + 1}`).toHaveAttribute("aria-current", "step");
    await page.waitForTimeout(1200);
    await fits(walk, `step ${STEP_NAMES[i]} fresh`);
    await shot(page, info, ID, `step-${i + 1}-${STEP_NAMES[i]}`);
  }
  const seen = new Set<string>();
  const note = async () => {
    const kind = (await round(page).getAttribute("data-kind")) ?? "";
    if (seen.has(kind)) return;
    seen.add(kind);
    await fits(walk, `practice ${kind}`);
    await shot(page, info, ID, `practice-${kind}`);
  };
  await note();
  for (let i = 0; i < 16 && !["fill", "read", "tall"].every((k) => seen.has(k)); i++) {
    await nextRound(page, walk);
    await note();
  }
  await nextRound(page, walk, true);
  await note();
  for (let i = 0; i < 16 && !["two", "ml", "more"].every((k) => seen.has(k)); i++) {
    await nextRound(page, walk);
    await note();
  }
  await finishRound(page, walk);
  expect([...seen].sort(), "every practice kind on screen").toEqual(["fill", "ml", "more", "read", "tall", "two"]);
});

/** Plays normal rounds until one fits `want`, then leaves it open. */
async function roundWhere(page: Page, walk: Walk, want: (kind: string, answer: string) => boolean): Promise<void> {
  await toPractice(walk);
  await page.waitForTimeout(1200);
  for (let i = 0; i < 40; i++) {
    const r = round(page);
    await r.waitFor({ timeout: 10_000 });
    if (want(String(await r.getAttribute("data-kind")), String(await r.getAttribute("data-answer")))) return;
    await nextRound(page, walk);
  }
  throw new Error("no fitting round in 40");
}

test("walk:liquids-practice-fill-over: over the arrow, too much refused, taken back by taps, then the arrow", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(600_000);
  await walk.open(ID);
  // Only an arrow at 6 or lower lets the bottle go over it without running over the top.
  await roundWhere(page, walk, (kind, answer) => kind === "fill" && Number(answer) <= 6);
  const r = round(page);
  const n = Number(await r.getAttribute("data-answer"));
  const before = (await walk.heard()).length;
  for (let i = 1; i < n; i++) await pourPiece(page, walk, glass(page));
  await pourPiece(page, walk, page.locator(`.pl-story .lq-tray .pl-piece[aria-label="${T.L.bottle.de}"]`));
  await expect(r).toHaveAttribute("data-level", String(n + 4));
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "over the arrow" }).toContain(T.practice.fillOver.de);
  for (let l = n + 5; l <= 10; l++) await pourPiece(page, walk, glass(page));
  await expect(r).toHaveAttribute("data-level", "10");
  await pourPiece(page, walk, glass(page));
  await expect(r, "the top line holds").toHaveAttribute("data-level", "10");
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "too much" }).toContain(T.practice.fillTooMuch.de);
  // Each tap brings the last pour back: the glasses, then the bottle.
  for (let l = 10; l > n + 4; l--) await walk.press(page.locator(".pl-story .pl-spot").first());
  await walk.press(page.locator(".pl-story .pl-spot").first());
  await expect(r).toHaveAttribute("data-level", String(n - 1));
  await pourPiece(page, walk, glass(page));
  await expect(r).toHaveAttribute("data-phase", "done");
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "right" }).toContain(T.practice.fillRight.de);
  await fits(walk, "practice fill done");
});

test("walk:liquids-practice-tall-caught: Nein to KI-tty's wrong claim, both poured, her oops and the praise", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(600_000);
  await walk.open(ID);
  await roundWhere(page, walk, (kind, answer) => kind === "tall" && answer === "false");
  const r = round(page);
  const before = (await walk.heard()).length;
  await pressOpen(walk, actions(page).getByRole("button", { name: KIT.no.de }));
  await expect(r).toHaveAttribute("data-phase", "check");
  for (let i = 0; i < 2; i++) await pourPiece(page, walk, page.locator(".pl-story .lq-cups .pl-piece").first());
  await expect(r).toHaveAttribute("data-phase", "done");
  const oops = [T.practice.tallOops.de, T.practice.tallSame.de];
  await expect.poll(async () => (await heardSince(walk, before)).some((l) => oops.includes(l)), { timeout: 15_000, message: "KI-tty's oops" }).toBe(true);
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "the praise" }).toContain(T.praise.de);
  await fits(walk, "practice tall caught");
});

test("walk:liquids-calm: calm mode, a pour leaves no watch running", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await walk.open(ID);
  await walk.goStep(stepOf("half"));
  await page.waitForTimeout(600);
  await pourPiece(page, walk, page.locator(".pl-story .lq-tray .pl-piece").first());
  await expect(wrap(page)).toHaveAttribute("data-level", "5");
  await expect(page.locator(".pl-turn[data-turn='watch']")).toHaveCount(0, { timeout: 2000 });
});
