// Named checks of the story number-train, each with the story's tags so a story or package walk runs it.
import type { Locator, Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { T } from "../../../src/play/stories/number-train/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { TABLETS, checkScreen, untilRound } from "../mid/types.ts";
import { storyTags } from "../stories.ts";
import { fits, only, pressOpen, row, shot, toPractice } from "./helpers.ts";

const ID = "number-train";
const TAGS = { tag: storyTags(row(ID)) };
const JUMPS = 1;
const CLAIM = 3;
const TUNNEL = 4;
const STEP_NAMES = ["intro", "jumps", "snow", "claim", "tunnel", "why", "idea", "practice"];

const round = (page: Page) => page.locator(".pl-story [class*='number-train-round-']").first();
const kindOf = (page: Page) => round(page).evaluate((e) => /number-train-round-(\w+)/.exec(e.className)?.[1] ?? "");
const again = (page: Page) => page.locator(".pl-practice .pl-big").first();
const steeper = (page: Page) => page.locator(".pl-practice .pl-steep");
const gaps = (page: Page) => page.locator(".pl-story .nt-gap");
const nextBtn = (page: Page) => page.locator(".pl-story").getByRole("button", { name: new RegExp(`^${KIT.next.de}`) }).first();

/** Presses the choice buttons of `scope` one after the other until `moved()` holds. */
async function tryChoices(walk: Walk, scope: Locator, moved: () => Promise<boolean>): Promise<void> {
  const n = await scope.count();
  for (let i = 0; i < n && !(await moved()); i++) {
    await pressOpen(walk, scope.nth(i));
    await scope.page().waitForTimeout(500);
  }
}

/** Answers the round on screen and waits until it is done. */
async function finishRound(page: Page, walk: Walk): Promise<void> {
  const r = round(page);
  await r.waitFor({ timeout: 10_000 });
  const kind = await kindOf(page);
  if (kind === "check") {
    if ((await r.getAttribute("data-phase")) === "verdict") await pressOpen(walk, r.locator(".nt-choices button").first());
    for (let i = 0; i < 6 && (await gaps(page).count()) > 0; i++) {
      await pressOpen(walk, gaps(page).first());
      await page.waitForTimeout(300);
    }
  } else if (kind === "snow" || kind === "big") {
    for (let i = 0; i < 8 && (await r.getAttribute("data-phase")) !== "done"; i++) {
      if ((await r.getAttribute("data-phase")) === "tap") await pressOpen(walk, r.locator(".nt-wagon-tap").first());
      await page.waitForTimeout(400);
      const solved = await r.getAttribute("data-solved");
      await tryChoices(walk, r.locator(".nt-choices button"), async () => (await r.getAttribute("data-solved")) !== solved);
    }
  } else if ((await r.getAttribute("data-phase")) === "pick") {
    await pressOpen(walk, r.locator(".nt-choices button").first());
  }
  await expect(r).toHaveAttribute("data-phase", "done", { timeout: 20_000 });
  await expect(again(page)).toBeVisible({ timeout: 5000 });
}

/** Done, then "Nochmal" (or "Steiler" when `steep`), and the new round on screen. */
async function nextRound(page: Page, walk: Walk, steep = false): Promise<void> {
  await finishRound(page, walk);
  await walk.press(steep ? steeper(page) : again(page));
  await page.waitForTimeout(700);
  await round(page).waitFor({ timeout: 10_000 });
}

/** Step jumps: presses the right first answer (5) and waits for the gap spots. */
async function pastFirstQuestion(page: Page, walk: Walk): Promise<void> {
  await walk.goStep(JUMPS);
  await page.waitForTimeout(800);
  await pressOpen(walk, page.locator(".pl-story .pl-actions [data-decision] button", { hasText: /^5$/ }));
  await expect(page.locator(".pl-story .number-train-jumps")).toHaveAttribute("data-phase", "gaps");
}

test("walk:number-train-gaps-live: after the first question the gap spots are 48 px and no wagon is a target", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(120_000);
  await walk.open(ID);
  await pastFirstQuestion(page, walk);
  await expect(gaps(page)).toHaveCount(3);
  for (const { name, box } of await walk.boxes(".pl-story .nt-gap")) {
    expect(box.w, `${name} width`).toBeGreaterThanOrEqual(47.5);
    expect(box.h, `${name} height`).toBeGreaterThanOrEqual(47.5);
  }
  await expect(page.locator(".pl-story .nt-wagon-tap"), "no wagon target while the gaps are live").toHaveCount(0);
  await fits(walk, "jumps with the gaps live");
  await shot(page, info, ID, "jumps-gaps-live");
});

test("walk:number-train-keys-only: step jumps by Tab, arrows and Enter only, focus never on the page", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(JUMPS);
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const w = window as unknown as { __walkPointers: number };
    w.__walkPointers = 0;
    for (const t of ["pointerdown", "mousedown", "touchstart"]) window.addEventListener(t, (e) => void (e.isTrusted && w.__walkPointers++), true);
  });
  const onFive = () => page.evaluate(() => !!document.activeElement?.matches(".pl-story [data-decision] button") && document.activeElement?.textContent?.trim() === "5");
  for (let i = 0; i < 60 && !(await onFive()); i++) await page.keyboard.press("Tab");
  expect(await onFive(), "Tab reaches the answer 5").toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.locator(".pl-story .number-train-jumps")).toHaveAttribute("data-phase", "gaps", { timeout: 5000 });
  for (let i = 0; i < 3; i++) {
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.matches(".pl-story .nt-gap")), { message: `focus on a gap spot (${i + 1})` }).toBe(true);
    if (i === 1) {
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowLeft");
    }
    await page.keyboard.press("Enter");
    await page.waitForTimeout(500);
  }
  await expect(page.locator(".pl-story .number-train-jumps")).toHaveAttribute("data-phase", "done");
  await expect(nextBtn(page), "Weiter reached").toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.textContent ?? ""), { message: "focus on Weiter" }).toContain(KIT.next.de);
  expect(await page.evaluate(() => (window as unknown as { __walkPointers: number }).__walkPointers), "pointer events during the keys").toBe(0);
});

test("walk:number-train-tunnel-keys: step tunnel by keys, Weiter takes focus when the train is out", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(TUNNEL);
  await page.waitForTimeout(800);
  const stage = page.locator(".pl-story .number-train-tunnel");
  const focused = (sel: string) => page.evaluate((s) => !!document.activeElement?.matches(s), sel);
  for (let i = 0; i < 60 && !(await focused(".pl-story .nt-gap")); i++) await page.keyboard.press("Tab");
  for (let i = 0; i < 3; i++) {
    await expect.poll(() => focused(".pl-story .nt-gap"), { message: `focus on a gap spot (${i + 1})` }).toBe(true);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(500);
  }
  await expect(stage).toHaveAttribute("data-phase", "gaps", { timeout: 5000 });
  const onAnswer = (n: number) => page.evaluate((t) => !!document.activeElement?.matches(".pl-story [data-decision] button") && document.activeElement?.textContent?.trim() === t, String(n));
  for (const [n, next] of [[19, "far"], [97, "done"]] as const) {
    await expect.poll(() => focused(".pl-story [data-decision] button"), { message: `focus on the choices before ${n}` }).toBe(true);
    for (let i = 0; i < 8 && !(await onAnswer(n)); i++) await page.keyboard.press("Tab");
    expect(await onAnswer(n), `Tab reaches ${n}`).toBe(true);
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("aria-disabled")), { timeout: 15_000, message: `${n} is live` }).not.toBe("true");
    await page.keyboard.press("Enter");
    await expect(stage).toHaveAttribute("data-phase", next, { timeout: 5000 });
  }
  await expect(nextBtn(page), "Weiter after the roll-out").toBeVisible({ timeout: 10_000 });
  await expect.poll(() => page.evaluate(() => document.activeElement?.textContent ?? ""), { message: "focus on Weiter" }).toContain(KIT.next.de);
});

test("walk:number-train-claim-check: after the verdict wagon 2 shows 7 beside the rule's 10", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(120_000);
  await walk.open(ID);
  await walk.goStep(CLAIM);
  await page.waitForTimeout(800);
  await fits(walk, "claim at the verdict");
  await shot(page, info, ID, "claim-verdict");
  await walk.press(page.locator(".pl-story .pl-actions .pl-decision button").first());
  const two = page.locator(".pl-story .nt-wagon-tap[aria-disabled='false']");
  await expect(two).toHaveCount(1);
  await expect(two).toHaveAttribute("aria-label", /^Wagen 2: 7$/);
  await walk.press(two);
  const stage = page.locator(".pl-story .number-train-claim");
  await expect(stage).toHaveAttribute("data-phase", "done");
  await expect(page.locator(".pl-story .nt-card")).toHaveText("2 × 5 = 10");
  await fits(walk, "claim after the check");
  await shot(page, info, ID, "claim-checked");
});

test("walk:number-train-lang-mid-round: Turkish mid-round keeps the train, her arcs and her found wagons (B2)", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(420_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  await untilRound(page, walk, ".number-train-round-far", 12);
  await page.waitForTimeout(800);
  await pressOpen(walk, gaps(page).first());
  await expect(round(page)).toHaveAttribute("data-checked", "1");
  const far = await round(page).getAttribute("data-far");
  const step = await walk.currentStep();
  const before = (await walk.heard()).length;
  await walk.setLang("tr");
  // The kit says the bubble line again in Turkish: something is heard after the switch, and none of it German.
  await expect.poll(async () => (await walk.heard()).length, { timeout: 5000, message: "a line heard in Turkish" }).toBeGreaterThan(before);
  await page.waitForTimeout(1500);
  expect(await walk.currentStep(), "the same step").toBe(step);
  await expect(round(page), "her arcs kept").toHaveAttribute("data-checked", "1");
  expect(await round(page).getAttribute("data-far"), "the same round").toBe(far);
  const heard = (await walk.heard()).slice(before);
  expect(heard.filter((e) => /audio\/kitty\/de\//.test(decodeURIComponent(e))), "German heard after the switch").toEqual([]);
  await checkScreen(walk, "practice in Turkish", TABLETS.includes(info.project.name));

  // Snow half cleared: a round with two wagons under snow, the first one found, then the switch.
  await walk.setLang("de");
  await page.waitForTimeout(1500);
  const twoSnow = page.locator(".pl-story .number-train-round-snow[data-hidden='2']");
  for (let i = 0; i < 20 && (await twoSnow.count()) === 0; i++) await nextRound(page, walk);
  await expect(twoSnow, "a snow round with two hidden wagons within 20 rounds").toHaveCount(1);
  // The train's digits with the snow on: the same round shows the same ones after the switch. The wagon numbers are
  // drawn in aria-hidden SVGs (the train's img label names them), so those stay in; other hidden decoration goes.
  const digits = () =>
    round(page).evaluate((e) => {
      const c = e.cloneNode(true) as HTMLElement;
      c.querySelectorAll(".pl-hint, .nt-choices, [aria-hidden='true']:not(svg)").forEach((x) => x.remove());
      return (c.textContent ?? "").match(/\d+/g) ?? [];
    });
  await page.waitForTimeout(800);
  const start = await digits();
  await pressOpen(walk, round(page).locator(".nt-wagon-tap").first());
  await page.waitForTimeout(400);
  await tryChoices(walk, round(page).locator(".nt-choices button"), async () => (await round(page).getAttribute("data-solved")) !== "0");
  await expect(round(page), "half the snow cleared").toHaveAttribute("data-solved", "1");
  const snowStep = await walk.currentStep();
  const mid = await digits();
  expect(mid, "snow: the found wagon shows its number").not.toEqual(start);
  const at = (await walk.heard()).length;
  await walk.setLang("tr");
  await expect.poll(async () => (await walk.heard()).length, { timeout: 10_000, message: "snow: a line heard in Turkish" }).toBeGreaterThan(at);
  await page.waitForTimeout(1500);
  expect(await walk.currentStep(), "snow: the same step").toBe(snowStep);
  await expect(twoSnow, "snow: the same kind").toHaveCount(1);
  await expect(round(page), "snow: the found wagon stays found").toHaveAttribute("data-solved", "1");
  await expect(round(page), "snow: still at the wagon tap").toHaveAttribute("data-phase", "tap");
  expect(await digits(), "snow: the same train, the found wagon kept").toEqual(mid);
  const snowHeard = (await walk.heard()).slice(at);
  expect(snowHeard.filter((e) => /audio\/kitty\/de\//.test(decodeURIComponent(e))), "snow: German heard after the switch").toEqual([]);
  await checkScreen(walk, "snow half cleared in Turkish", TABLETS.includes(info.project.name));
});

test("walk:number-train-leave-mid-show: Nochmal during the roll-out ends the show and says only the new round's lines", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  await untilRound(page, walk, ".number-train-round-far", 12);
  await page.waitForTimeout(800);
  const watch = page.locator(".pl-turn[data-turn='watch']");
  await walk.press(round(page).locator(".nt-choices button").first());
  await expect(watch, "the roll-out runs").not.toHaveCount(0, { timeout: 2000 });
  const at = (await walk.heard()).length;
  // A short timeout: a press that waits for the show to end would not test leaving it.
  await (info.project.name === "tablet-landscape" ? again(page).tap({ timeout: 1500 }) : again(page).click({ timeout: 1500 }));
  await expect(watch, "the show's watch ends").toHaveCount(0, { timeout: 3000 });
  await expect.poll(async () => (await walk.heard()).length - at, { timeout: 5000, message: "the new round's first line" }).toBeGreaterThan(0);
  await page.waitForTimeout(2500);
  const after = (await walk.heard()).slice(at).map(lineOf);
  const allowed = new Set<string>([T.practice.farAsk.de, T.practice.kittyRule.de, T.practice.snowAsk.de, T.practice.snowAsk2.de, T.any.pickHint.de, T.snow.tapHint.de]);
  expect(after.filter((l, j) => after.indexOf(l) !== j), `a line twice: ${JSON.stringify(after)}`).toEqual([]);
  expect(after.filter((l) => !allowed.has(l)), `only the new round's lines: ${JSON.stringify(after)}`).toEqual([]);
  expect(await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body), "focus in the new round").toBe(true);
  await checkScreen(walk, "after leaving the show", TABLETS.includes(info.project.name));
});

test("walk:number-train-largest-fits: steep big with 7 wagons and steep check with all gaps live fit", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(600_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  await nextRound(page, walk, true);
  expect(await kindOf(page), "the first steep round is the check").toBe("check");
  await pressOpen(walk, round(page).locator(".nt-choices button").first());
  await expect(gaps(page)).toHaveCount(4);
  for (const { name, box } of await walk.boxes(".pl-story .nt-gap")) expect(Math.min(box.w, box.h), `${name}`).toBeGreaterThanOrEqual(47.5);
  await fits(walk, "steep check with all gaps live");
  await shot(page, info, ID, "largest-steep-check-gaps");
  let big = 0;
  for (let i = 0; i < 40 && big < 3; i++) {
    await nextRound(page, walk);
    if ((await kindOf(page)) !== "big") continue;
    const r = round(page);
    const hidden = Number(await r.getAttribute("data-hidden"));
    await expect(r).toHaveAttribute("data-wagons", "7");
    await fits(walk, `steep big with ${hidden} under snow`);
    await pressOpen(walk, r.locator(".nt-wagon-tap").first());
    await page.waitForTimeout(400);
    await fits(walk, "steep big asking");
    if (hidden > big) {
      big = hidden;
      await shot(page, info, ID, `largest-steep-big-${hidden}`);
    }
  }
  const largest = `steep big seen with ${big} wagons under snow (3 is the most), 7 wagons`;
  info.annotations.push({ type: "largest", description: largest });
  console.log(`[${info.project.name}] number-train largest: ${largest}`);
  expect(big, "a steep big round came").toBeGreaterThan(0);
});

test("walk:number-train-every-step-fresh: every step opens fresh from a stored resume and fits", TAGS, async ({ page, walk }, info) => {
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
  // Every practice kind on screen once: far and snow, then steep check, big, fall and far2.
  const seen = new Set<string>();
  const note = async (band: string) => {
    const kind = await kindOf(page);
    if (seen.has(kind)) return;
    seen.add(kind);
    await fits(walk, `practice ${kind}`);
    await shot(page, info, ID, `practice-${band}-${kind}`);
  };
  await note("normal");
  for (let i = 0; i < 8 && !(seen.has("far") && seen.has("snow")); i++) {
    await nextRound(page, walk);
    await note("normal");
  }
  await nextRound(page, walk, true);
  await note("steep");
  for (let i = 0; i < 15 && seen.size < 6; i++) {
    await nextRound(page, walk);
    await note("steep");
  }
  console.log(`[${info.project.name}] number-train kinds seen: ${[...seen].join(", ")}`);
});

test("walk:number-train-ask-no-lupe: the jumps question shows no magnifier", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(120_000);
  await walk.open(ID);
  await walk.goStep(JUMPS);
  const stage = page.locator(".pl-story .number-train-jumps");
  await expect(stage).toHaveAttribute("data-phase", "ask", { timeout: 5000 });
  await page.waitForTimeout(800);
  await expect(stage.locator("svg[viewBox='0 0 48 48']"), "no magnifier while she answers").toHaveCount(0);
});

test("walk:number-train-steep-check-help: while she taps the jumps, help says the gap help", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  await nextRound(page, walk, true);
  expect(await kindOf(page), "the first steep round is the check").toBe("check");
  await pressOpen(walk, round(page).locator(".nt-choices button").first());
  await expect(gaps(page)).toHaveCount(4);
  const at = (await walk.heard()).length;
  await walk.press(page.locator(".pl-help"));
  await expect.poll(async () => (await walk.heard()).slice(at).map(lineOf), { timeout: 5000, message: "the gap help" }).toContain(T.jumps.gapHelp.de);
});
