// Named checks of the story kitchen-scale, each with the story's tags so a story or package walk runs it.
import { at } from "../../../src/play/kit/at.ts";
import type { Page } from "@playwright/test";
import { T } from "../../../src/play/stories/kitchen-scale/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { TABLETS, checkScreen } from "../mid/types.ts";
import { overflows } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { fits, only, pressOpen, row, shot, toPractice } from "./helpers.ts";

const ID = "kitchen-scale";
const TAGS = { tag: storyTags(row(ID)) };
const STEP_NAMES = ["intro", "heavy", "gram", "kilo", "claim", "why", "idea", "examples", "practice"] as const;
/** The step index of a step name; the names are typed, so it is never -1. */
const stepOf = (name: (typeof STEP_NAMES)[number]): number => STEP_NAMES.indexOf(name);
const SET = [1000, 500, 200, 200, 100, 50, 20, 20, 10];

const table = (page: Page) => page.locator(".pl-story .ks-table").first();
const again = (page: Page) => page.locator(".pl-practice .pl-big").first();
const steeper = (page: Page) => page.locator(".pl-practice .pl-steep");
const decision = (page: Page) => page.locator(".pl-story .pl-actions .pl-decision button");
type Lang = "de" | "tr";
const rightPan = (page: Page, lang: Lang = "de") => page.locator(`.pl-story .pl-spot[aria-label="${T.L.rightPan[lang]}"][data-open=true]`);

/** The weights of `t` grams from the full set, largest first (the fewest). */
function greedy(t: number, from = SET): number[] {
  const out: number[] = [];
  for (const g of from) if (g <= t) {
    out.push(g);
    t -= g;
  }
  return out;
}

/** Lays one weight from Oma's box into the right pan, by tap and tap (a lone open spot takes it on the first tap). */
async function lay(page: Page, walk: Walk, g: number, lang: Lang = "de"): Promise<void> {
  await walk.press(page.locator(`.pl-story .ks-box .pl-piece[aria-label="${T.weightLabel(g)[lang]}"]:not([aria-disabled=true])`).first());
  await page.waitForTimeout(150);
  if (await page.locator(".pl-story .pl-piece.is-held").count()) await walk.press(rightPan(page, lang));
  await page.waitForTimeout(350);
}

async function layAll(page: Page, walk: Walk, gs: readonly number[], lang: Lang = "de"): Promise<void> {
  for (const g of gs) await lay(page, walk, g, lang);
}

/** Lays one thing from the shelf into a pan. */
async function shelfTo(page: Page, walk: Walk, pan: string): Promise<void> {
  await walk.press(page.locator(".pl-story .ks-shelf .pl-piece:not([aria-disabled=true])").first());
  await page.waitForTimeout(150);
  const spot = page.locator(`.pl-story .pl-spot[aria-label="${pan}"][data-open=true]`);
  if (await page.locator(".pl-story .pl-piece.is-held").count()) await walk.press(spot);
  await page.waitForTimeout(400);
}

const kindOf = (page: Page) => table(page).getAttribute("data-kind");

/** Answers the practice round on screen and waits until its bar shows. */
async function finishRound(page: Page, walk: Walk): Promise<void> {
  const t = table(page);
  await t.waitFor({ timeout: 10_000 });
  await page.waitForTimeout(400);
  const kind = await kindOf(page);
  if ((await t.getAttribute("data-phase")) !== "done") {
    if (kind === "weigh") {
      const g = Number(await t.getAttribute("data-g"));
      await layAll(page, walk, greedy(g));
      await pressOpen(walk, page.locator(".pl-story .pl-actions button", { hasText: new RegExp(`^${g} g`) }).first());
    } else if (kind === "fewest") {
      await layAll(page, walk, greedy(Number(await t.getAttribute("data-target"))));
    } else if (kind === "big") {
      await pressOpen(walk, decision(page).first());
      await shelfTo(page, walk, T.L.leftPan.de);
      await shelfTo(page, walk, T.L.rightPan.de);
    } else {
      const x = Number(await t.getAttribute("data-x"));
      if (await decision(page).count()) await pressOpen(walk, decision(page).first());
      else await pressOpen(walk, page.locator(".pl-story .pl-actions button", { hasText: new RegExp(`^${1000 + x} g`) }).first());
    }
  }
  await expect(again(page)).toBeVisible({ timeout: 10_000 });
}

async function nextRound(page: Page, walk: Walk, steep = false): Promise<void> {
  await finishRound(page, walk);
  await walk.press(steep ? steeper(page) : again(page));
  await page.waitForTimeout(900);
  await table(page).waitFor({ timeout: 10_000 });
}

/** The verdict buttons: one row, and (three of them) equal widths and at least 48 px high. */
async function verdictRow(page: Page, what: string, three: boolean): Promise<void> {
  await expect
    .poll(() => page.evaluate(() => [...document.querySelectorAll(".pl-story .pl-actions .pl-decision button")].every((b) => ["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(getComputedStyle(b).transform))), { timeout: 4000, message: `${what}: verdicts at rest` })
    .toBe(true);
  const boxes = await decision(page).evaluateAll((els) => els.map((e) => ({ top: (e as HTMLElement).offsetTop, left: e.getBoundingClientRect().left, right: e.getBoundingClientRect().right, w: (e as HTMLElement).offsetWidth, h: (e as HTMLElement).offsetHeight, cut: (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 1 })));
  expect(boxes.length, `${what}: verdicts`).toBe(three ? 3 : 2);
  expect(new Set(boxes.map((b) => b.top)).size, `${what}: one row ${JSON.stringify(boxes)}`).toBe(1);
  expect(boxes.filter((b) => b.cut), `${what}: no label cut`).toEqual([]);
  if (three) {
    const ws = boxes.map((b) => b.w);
    expect(Math.max(...ws) - Math.min(...ws), `${what}: equal widths ${JSON.stringify(ws)}`).toBeLessThanOrEqual(2);
    expect(Math.min(...boxes.map((b) => b.h)), `${what}: at least 48 px high`).toBeGreaterThanOrEqual(48);
  }
  const gaps = boxes.slice(1).map((b, i) => Math.round(b.left - at(boxes, i).right));
  expect(Math.min(...gaps), `${what}: 8 px between verdicts ${JSON.stringify(gaps)}`).toBeGreaterThanOrEqual(8);
}

test("walk:kitchen-scale-gram-level: the butter levels at 250 g, laid two ways", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  for (const way of [[200, 50], [200, 20, 20, 10]]) {
    await walk.goStep(stepOf("heavy"));
    await walk.goStep(stepOf("gram"));
    await page.waitForTimeout(600);
    await layAll(page, walk, way);
    await expect(page.locator(".pl-story .ks-zettel"), `${way.join("+")}: the Zettel`).toHaveText(/^250 g/);
    await expect(page.locator(".pl-story .pl-scale").first(), `${way.join("+")}: level`).toHaveAttribute("aria-label", T.L.scaleLevel.de);
    await expect(page.locator(".pl-story .pl-actions").getByRole("button", { name: /Weiter/ }), `${way.join("+")}: Weiter`).toBeVisible();
    await fits(walk, `gram level ${way.join("+")}`);
  }
  await shot(page, info, ID, "gram-level");
});

test("walk:kitchen-scale-kilo-options-move: the 1 kg option changes place across visits", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open(ID);
  const places = new Set<number>();
  for (let v = 0; v < 8 && places.size < 2; v++) {
    await walk.goStep(stepOf("gram"));
    await walk.goStep(stepOf("kilo"));
    await page.waitForTimeout(600);
    await layAll(page, walk, [500, 200, 200, 100]);
    const opts = page.locator(".pl-story .pl-actions button").filter({ hasText: /^\d/ });
    await expect(opts).toHaveCount(3, { timeout: 5000 });
    const texts = (await opts.allInnerTexts()).map((s) => s.replace(/\s+/g, " ").trim());
    places.add(texts.findIndex((s) => /^1 kg/.test(s)));
    if (v === 0) {
      await fits(walk, "kilo options");
      await shot(page, info, ID, "kilo-options");
    }
  }
  expect(places.size, `places of 1 kg: ${[...places].join(",")}`).toBeGreaterThanOrEqual(2);
  expect(places.has(-1), "1 kg always offered").toBe(false);
});

test("walk:kitchen-scale-verdicts-fit: heavy and claim verdicts in one row; claim three equal buttons", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("heavy"));
  await page.waitForTimeout(800);
  await verdictRow(page, "heavy", false);
  await fits(walk, "heavy verdicts");
  await shot(page, info, ID, "heavy-verdicts");
  await walk.goStep(stepOf("claim"));
  await page.waitForTimeout(800);
  await verdictRow(page, "claim", true);
  await fits(walk, "claim verdicts");
  await shot(page, info, ID, "claim-verdicts");
});

test("walk:kitchen-scale-lang-mid-round: Turkish mid-round keeps the round and her weights, says the line again in Turkish", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  // A round with weights to lay: a weigh round (normal) or a fewest round (steep).
  for (let i = 0; i < 12; i++) {
    const kind = await kindOf(page);
    if (kind === "weigh" || kind === "fewest") break;
    await nextRound(page, walk);
  }
  const kind = await kindOf(page);
  expect(["weigh", "fewest"], "a round with weights").toContain(kind);
  const t = table(page);
  const numbers = `${await t.getAttribute("data-g")}|${await t.getAttribute("data-target")}`;
  const g = Number(kind === "weigh" ? await t.getAttribute("data-g") : await t.getAttribute("data-target"));
  await lay(page, walk, at(greedy(g), 0, "first weight"));
  await expect(t).toHaveAttribute("data-weights", "1");
  const step = await walk.currentStep();
  const before = (await walk.heard()).length;
  await walk.setLang("tr");
  await expect.poll(async () => (await walk.heard()).length, { timeout: 5000, message: "the line again in Turkish" }).toBeGreaterThan(before);
  await page.waitForTimeout(1500);
  expect(await walk.currentStep(), "the same step").toBe(step);
  await expect(table(page), "her weight stays in the pan").toHaveAttribute("data-weights", "1");
  expect(await kindOf(page), "the same kind").toBe(kind);
  expect(`${await table(page).getAttribute("data-g")}|${await table(page).getAttribute("data-target")}`, "the same numbers").toBe(numbers);
  const heard = (await walk.heard()).slice(before);
  expect(heard.filter((e) => /audio\/kitty\/de\//.test(decodeURIComponent(e))), "German heard after the switch").toEqual([]);
  await checkScreen(walk, "practice in Turkish", TABLETS.includes(info.project.name));
});

test("walk:kitchen-scale-lang-after-done: Turkish during Oma's pour in a steep fewest round keeps the solved round and its bar", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  await nextRound(page, walk, true);
  for (let i = 0; i < 16 && (await kindOf(page)) !== "fewest"; i++) await nextRound(page, walk);
  expect(await kindOf(page), "a steep fewest round").toBe("fewest");
  const target = Number(await table(page).getAttribute("data-target"));
  await layAll(page, walk, greedy(target));
  await expect(table(page), "the pour runs").toHaveAttribute("data-pour", "pouring", { timeout: 3000 });
  await expect(again(page), "the bar after the round").toBeVisible({ timeout: 3000 });
  const laid = await table(page).getAttribute("data-weights");
  await walk.setLang("tr");
  await page.waitForTimeout(1200);
  await expect(table(page), "her weights stay in the pan").toHaveAttribute("data-weights", String(laid));
  await expect(table(page), "the same round").toHaveAttribute("data-target", String(target));
  await expect(table(page), "Oma's pour goes on to the end").toHaveAttribute("data-pour", "poured", { timeout: 5000 });
  await expect(again(page), "the bar stays, in Turkish").toBeVisible({ timeout: 3000 });
  await expect(page.locator(".pl-turn[data-turn='watch']"), "no watch left once the pour is over").toHaveCount(0, { timeout: 5000 });
  await checkScreen(walk, "solved fewest round in Turkish", TABLETS.includes(info.project.name));
});

test("walk:kitchen-scale-leave-mid-show: Nochmal during the flour pour ends the show and says only the new round's lines", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  await nextRound(page, walk, true);
  for (let i = 0; i < 16 && (await kindOf(page)) !== "fewest"; i++) await nextRound(page, walk);
  expect(await kindOf(page), "a steep fewest round").toBe("fewest");
  const watch = page.locator(".pl-turn[data-turn='watch']");
  await layAll(page, walk, greedy(Number(await table(page).getAttribute("data-target"))));
  await expect(table(page), "the pour runs").toHaveAttribute("data-pour", "pouring", { timeout: 3000 });
  await expect(watch, "the pour is watched").not.toHaveCount(0, { timeout: 2000 });
  // Counted at the press itself: with the clips at walk speed the pour's own line can start between a count taken
  // before the press and the press, and it was said before she left.
  await page.evaluate(() => {
    const w = window as unknown as { __walkAt?: number; __walkHeard?: string[] };
    const mark = () => (w.__walkAt ??= (w.__walkHeard ?? []).length);
    document.addEventListener("pointerdown", mark, { capture: true, once: true });
    document.addEventListener("keydown", mark, { capture: true, once: true });
  });
  await walk.press(again(page));
  const at = await page.evaluate(() => (window as unknown as { __walkAt?: number }).__walkAt ?? 0);
  await expect(watch, "the show's watch ends").toHaveCount(0, { timeout: 3000 });
  await expect.poll(async () => (await walk.heard()).length - at, { timeout: 5000, message: "the new round's first line" }).toBeGreaterThan(0);
  await page.waitForTimeout(2500);
  const after = (await walk.heard()).slice(at).map(lineOf);
  // A convert round's claim is said in pieces: "Ich sage:", "350", "Gramm.".
  const allowed = new Set<string>([T.practice.fewest.de, T.practice.convert.de, T.practice.fewestHint.de, T.practice.convertHint.de, T.practice.bigHint.de]);
  expect(after.filter((l, j) => after.indexOf(l) !== j), `a line twice: ${JSON.stringify(after)}`).toEqual([]);
  expect(after.filter((l) => !allowed.has(l) && !l.startsWith(T.common.iSay.de) && !/^\d+$/.test(l) && l !== T.common.gram.de), `only the new round's lines: ${JSON.stringify(after)}`).toEqual([]);
  await checkScreen(walk, "after leaving the pour", TABLETS.includes(info.project.name));
});

test("walk:kitchen-scale-largest-fits: all nine weights in the right pan, the scale tipped, and it fits", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("examples"));
  await page.waitForTimeout(800);
  // The kilo first: past 500 g the cheese never levels, so all nine go in.
  await layAll(page, walk, SET);
  await expect(table(page)).toHaveAttribute("data-weights", "9");
  await expect(page.locator(".pl-story .pl-scale").first()).toHaveAttribute("aria-label", T.L.scaleRight.de);
  await expect(page.locator(".pl-story .ks-zettel")).toHaveText(/^2100 g/);
  await fits(walk, "nine weights");
  await shot(page, info, ID, "largest-nine-weights");
});

test("walk:kitchen-scale-every-step-fresh: every step opens fresh from a stored resume and fits; every practice kind once", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(480_000);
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
    const kind = (await kindOf(page)) ?? "";
    if (seen.has(kind)) return;
    seen.add(kind);
    await fits(walk, `practice ${kind}`);
    await shot(page, info, ID, `practice-${kind}`);
  };
  await note();
  for (let i = 0; i < 10 && !(seen.has("weigh") && seen.has("big")); i++) {
    await nextRound(page, walk);
    await note();
  }
  await nextRound(page, walk, true);
  await note();
  for (let i = 0; i < 10 && !(seen.has("fewest") && seen.has("convert")); i++) {
    await nextRound(page, walk);
    await note();
  }
  expect([...seen].sort(), "every practice kind on screen").toEqual(["big", "convert", "fewest", "weigh"]);
});

test("walk:kitchen-scale-door: the Messen door shows its four tiles (kitchen-scale, length, liquids, units) and Home's 12 doors fit", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  await page.goto("/#door:messen");
  const gate = page.locator(".pl-start button");
  if (await gate.isVisible().catch(() => false)) await walk.press(gate).catch(() => {});
  await expect(page.locator(".pl-tiles:not(.pl-doors) .pl-tile")).toHaveCount(4, { timeout: 5000 });
  await shot(page, info, ID, "door-messen");
  await page.goto("/");
  if (await gate.isVisible().catch(() => false)) await walk.press(gate).catch(() => {});
  await expect(page.locator(".pl-doors .pl-door")).toHaveCount(12, { timeout: 5000 });
  const doc = await walk.scrollView("document");
  expect(overflows(doc), `Home scrolls ${JSON.stringify(doc)}`).toBe(false);
  const out = await page.locator(".pl-doors .pl-door").evaluateAll((els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > innerHeight || r.right > innerWidth || r.left < 0 || r.top < 0; }).length);
  expect(out, "doors inside the screen").toBe(0);
});

/** The scale's label while it is not level, polled often enough to see a short dip. */
async function seesTilt(page: Page, ms: number): Promise<boolean> {
  return page.evaluate(
    ([level, ms]) =>
      new Promise<boolean>((done) => {
        const end = Date.now() + ms;
        const tick = () => {
          const s = document.querySelector(".pl-story .pl-scale");
          if (s && s.getAttribute("aria-label") !== level) return done(true);
          if (Date.now() > end) return done(false);
          requestAnimationFrame(tick);
        };
        tick();
      }),
    [T.L.scaleLevel.de, ms] as const,
  );
}

async function pickWrongWhy(page: Page, walk: Walk): Promise<void> {
  const card = page.locator(".pl-why-card").filter({ hasText: T.whyB.de }).first();
  await expect(card).toBeVisible();
  await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await walk.press(card);
}

test("walk:kitchen-scale-why-dip: a wrong why card dips the pans once, then they settle level", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("why"));
  await page.waitForTimeout(800);
  const dipped = seesTilt(page, 25_000);
  await pickWrongWhy(page, walk);
  expect(await dipped, "the pans dip").toBe(true);
  await expect(page.locator(".pl-story .pl-scale").first(), "level again").toHaveAttribute("aria-label", T.L.scaleLevel.de, { timeout: 4000 });
});

test("walk:kitchen-scale-calm-wrong: calm mode, a wrong kilo pick tips the scale and a wrong why card lights the sign", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await walk.open(ID);
  await walk.goStep(stepOf("gram"));
  await walk.goStep(stepOf("kilo"));
  await page.waitForTimeout(600);
  await layAll(page, walk, [500, 200, 200, 100]);
  const wrong = page.locator(".pl-story .pl-actions button").filter({ hasText: /^\d/ }).filter({ hasNotText: /^1 kg/ }).first();
  await expect(wrong).toBeVisible({ timeout: 5000 });
  const tipped = seesTilt(page, 3000);
  await walk.press(wrong);
  expect(await tipped, "kilo: the line says it tips, the scale tips").toBe(true);
  await walk.goStep(stepOf("why"));
  await page.waitForTimeout(800);
  await pickWrongWhy(page, walk);
  await expect(page.locator(".pl-story .ks-sign"), "the 1 kg = 1 kg sign lights").toHaveAttribute("data-pulse", "true", { timeout: 2000 });
  await expect(page.locator(".pl-story .ks-sign"), "with the kit's still calm glow").toHaveClass(/pl-glow/);
});

test("walk:kitchen-scale-table-holds: the scale table keeps its place on every step", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open(ID);
  const tops: Record<string, number> = {};
  for (const name of ["heavy", "gram", "kilo", "claim", "why", "examples", "practice"] as const) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), ["ki-tty.resume", `${ID}:${stepOf(name)}`] as const);
    await page.goto("about:blank");
    await walk.open(ID);
    await table(page).waitFor({ timeout: 10_000 });
    await page.waitForTimeout(1200);
    tops[name] = Math.round(await table(page).evaluate((e) => e.getBoundingClientRect().top));
  }
  info.annotations.push({ type: "table tops", description: JSON.stringify(tops) });
  const ys = Object.values(tops);
  expect(Math.max(...ys) - Math.min(...ys), `table tops ${JSON.stringify(tops)}`).toBeLessThanOrEqual(4);
});
