// Named checks of the story length, each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { CARD_NAME, T } from "../../../src/play/stories/length/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { TABLETS, checkScreen } from "../mid/types.ts";
import { storyTags } from "../stories.ts";
import { fits, only, pressOpen, row, shot, toPractice } from "./helpers.ts";

const ID = "length";
const TAGS = { tag: storyTags(row(ID)) };
const STEP_NAMES = ["intro", "ruler", "claim", "why", "mm", "meter", "fits", "idea", "practice"] as const;
const stepOf = (name: (typeof STEP_NAMES)[number]): number => STEP_NAMES.indexOf(name);

const board = (page: Page) => page.locator(".pl-story .ln-board").first();
const round = (page: Page) => page.locator(".pl-story .ln-round").first();
const tick = (page: Page, name: string) => page.locator(`.pl-story .pl-nl-tick[aria-label="${name}"]`).first();
const slider = (page: Page) => page.locator(".pl-story [role=slider]").first();
const again = (page: Page) => page.locator(".pl-practice .pl-big").first();
const steeper = (page: Page) => page.locator(".pl-practice .pl-steep");
const actions = (page: Page) => page.locator(".pl-story .pl-actions");

/** Lays the thing on the ruler at the 0 from the keyboard: the slider's Home key. */
async function slideHome(page: Page): Promise<void> {
  await expect(slider(page)).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await slider(page).focus();
  await page.keyboard.press("Home");
  await page.waitForTimeout(400);
}

/** Answers the practice round on screen and waits until its bar shows. */
async function finishRound(page: Page, walk: Walk): Promise<void> {
  const r = round(page);
  await r.waitFor({ timeout: 10_000 });
  await page.waitForTimeout(400);
  const kind = await r.getAttribute("data-kind");
  const answer = String(await r.getAttribute("data-answer"));
  if ((await r.getAttribute("data-phase")) !== "done") {
    if (kind === "measure") {
      await slideHome(page);
      await pressOpen(walk, tick(page, T.tickCm(Number(answer) * 10).de));
    } else if (kind === "claim") {
      await pressOpen(walk, actions(page).getByRole("button", { name: KIT.yes.de }));
      await slideHome(page);
    } else if (kind === "fit") {
      const word = { mm: "Millimeter", cm: "Zentimeter", m: "Meter", km: "Kilometer" }[answer] ?? answer;
      await pressOpen(walk, actions(page).getByRole("button", { name: word, exact: true }));
    } else {
      const text = kind === "mm" ? `${answer} mm` : kind === "km" ? `${answer} m` : kind === "toM" ? null : `${answer} cm`;
      const opts = actions(page).locator("[data-decision] button");
      if (text) await pressOpen(walk, opts.filter({ hasText: new RegExp(`^${text}$`) }).first());
      else {
        const n = Number(answer);
        const label = n % 100 === 0 ? `${n / 100} m` : `${Math.floor(n / 100)} m ${n % 100} cm`;
        await pressOpen(walk, opts.filter({ hasText: new RegExp(`^${label}$`) }).first());
      }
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

test("walk:length-ruler-zero: a tap off the 0 is refused with the zero line; at the 0 she reads 12", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("ruler"));
  await page.waitForTimeout(800);
  await expect(board(page)).toHaveAttribute("data-at", "40");
  const before = (await walk.heard()).length;
  await walk.press(tick(page, T.tickCm(50).de));
  await expect.poll(async () => (await walk.heard()).slice(before).map(lineOf), { timeout: 8000, message: "the zero line" }).toContain(T.ruler.zero.de);
  await expect(board(page), "refused: the pencil stays").toHaveAttribute("data-at", "40");
  await walk.press(tick(page, T.tickCm(0).de));
  await expect(board(page)).toHaveAttribute("data-phase", "read");
  await expect(board(page)).toHaveAttribute("data-at", "0");
  await fits(walk, "pencil at the 0");
  await pressOpen(walk, tick(page, T.tickCm(110).de));
  await expect(board(page), "a wrong tick keeps the round").toHaveAttribute("data-phase", "read");
  await pressOpen(walk, tick(page, T.tickCm(120).de));
  await expect(board(page)).toHaveAttribute("data-phase", "done");
  await expect(actions(page).getByRole("button", { name: /Weiter/ })).toBeVisible();
  await shot(page, info, ID, "ruler-read");
});

test("walk:length-claim-caught: Nein to KI-tty's 9, the crayon slid to the 0 by keyboard shows 7", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("claim"));
  await page.waitForTimeout(800);
  await expect(board(page)).toHaveAttribute("data-at", "20");
  const before = (await walk.heard()).length;
  await pressOpen(walk, actions(page).getByRole("button", { name: KIT.no.de }));
  await slideHome(page);
  await expect(board(page)).toHaveAttribute("data-phase", "done");
  await expect.poll(async () => (await walk.heard()).slice(before).map(lineOf), { timeout: 15_000, message: "KI-tty's slip" }).toContain(T.claim.oops.de);
  // The praise tells "caught" apart from "agreed" (a Ja hears T.claim.both instead).
  await expect.poll(async () => (await walk.heard()).slice(before).map(lineOf), { timeout: 15_000, message: "the praise" }).toContain(T.praise.de);
  expect((await walk.heard()).slice(before).map(lineOf), "no agreed line").not.toContain(T.claim.both.de);
  await fits(walk, "claim checked");
  await shot(page, info, ID, "claim-checked");
});

test("walk:length-why-right: the right card goes on to the mm step", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("why"));
  await page.waitForTimeout(800);
  await fits(walk, "why cards");
  const card = page.locator(".pl-why-card").filter({ hasText: T.whyA.de }).first();
  await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await walk.press(card);
  await expect.poll(() => walk.currentStep(), { timeout: 20_000 }).toBe(stepOf("mm"));
});

test("walk:length-mm-35: the zoomed ruler, a wrong mm tick kept, 35 ends it", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("mm"));
  await page.waitForTimeout(1200);
  await expect(page.locator(".pl-story .pl-nl-tick")).toHaveCount(11);
  await pressOpen(walk, tick(page, T.tickMm(34).de));
  await expect(board(page)).toHaveAttribute("data-phase", "read");
  await pressOpen(walk, tick(page, T.tickMm(35).de));
  await expect(board(page)).toHaveAttribute("data-phase", "done");
  await fits(walk, "mm done");
  await shot(page, info, ID, "mm-done");
});

test("walk:length-meter-count: ten strips laid by tap, counted to 100, then 120 cm", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await walk.goStep(stepOf("meter"));
  await page.waitForTimeout(800);
  const meter = page.locator(".pl-story .ln-meter");
  for (let i = 1; i <= 10; i++) {
    await walk.press(page.locator(".pl-story .ln-tray .pl-piece").first());
    await page.waitForTimeout(150);
    if (await page.locator(".pl-story .pl-piece.is-held").count()) await walk.press(page.locator(".pl-story .pl-spot[data-open=true]").first());
    await expect(meter).toHaveAttribute("data-strips", String(i));
  }
  await expect(meter).toHaveAttribute("data-phase", "bed");
  await fits(walk, "ten strips");
  await pressOpen(walk, actions(page).locator("[data-decision] button").filter({ hasText: /^120 cm$/ }).first(), 40_000);
  await expect(meter).toHaveAttribute("data-phase", "done");
  await shot(page, info, ID, "meter-done");
});

test("walk:length-fits-wrong-drop: the ant in the m box is refused, then every card finds its box", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("fits"));
  await page.waitForTimeout(800);
  const wrap = page.locator(".pl-story [data-placed]").first();
  const card = (id: keyof typeof CARD_NAME) => page.locator(`.pl-story .pl-piece[aria-label="${CARD_NAME[id].de}"]`);
  const box = (word: string) => page.locator(`.pl-story .pl-spot[aria-label="Schachtel ${word}"]`);
  await walk.press(card("ant"));
  await walk.press(box("Meter"));
  await expect(wrap, "refused").toHaveAttribute("data-placed", "0");
  for (const [id, word] of [["ant", "Millimeter"], ["pencil", "Zentimeter"], ["door", "Meter"], ["way", "Kilometer"]] as const) {
    if (!(await page.locator(".pl-story .pl-piece.is-held").count())) await walk.press(card(id));
    await walk.press(box(word));
    await page.waitForTimeout(300);
  }
  await expect(wrap).toHaveAttribute("data-placed", "4");
  await fits(walk, "cards sorted");
  await shot(page, info, ID, "fits-done");
});

test("walk:length-examples: three examples behind Noch ein Beispiel, then the hand on Jetzt üben", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await walk.goStep(stepOf("idea"));
  await page.waitForTimeout(800);
  const wrap = page.locator(".pl-story [data-ex]").first();
  const more = () => actions(page).getByRole("button", { name: new RegExp(T.idea.more.de) });
  await pressOpen(walk, more());
  await expect(wrap).toHaveAttribute("data-ex", "1");
  await pressOpen(walk, page.locator(".pl-story [data-decision] button").filter({ hasText: /^10 cm$/ }).first());
  await slideHome(page);
  await expect(wrap).toHaveAttribute("data-done", "true");
  await fits(walk, "paw measured");
  await pressOpen(walk, more());
  await expect(wrap).toHaveAttribute("data-ex", "2");
  await pressOpen(walk, page.locator(".pl-story [data-decision] button").filter({ hasText: /^30 cm$/ }).first());
  await expect(wrap).toHaveAttribute("data-done", "true");
  await pressOpen(walk, more());
  await expect(wrap).toHaveAttribute("data-ex", "3");
  await expect(wrap).toHaveAttribute("data-ex3", "km");
  await pressOpen(walk, page.locator(".pl-story [data-decision] button").filter({ hasText: /^2000 m$/ }).first());
  await expect(wrap).toHaveAttribute("data-done", "true");
  await expect(more(), "no fourth example").toHaveCount(0);
  await fits(walk, "examples done");
  await shot(page, info, ID, "examples-done");
});

test("walk:length-lang-mid-round: Turkish mid-round keeps the round and its phase", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  const r = round(page);
  const kind = await r.getAttribute("data-kind");
  const answer = await r.getAttribute("data-answer");
  // A move or a wrong pick first, so the switch has a phase and a pick to keep.
  let kept: string | null = null;
  if (kind === "measure") await slideHome(page);
  else if (kind === "claim") await pressOpen(walk, actions(page).getByRole("button", { name: KIT.no.de }));
  else {
    const wrong = actions(page).locator("[data-decision] button[aria-pressed=false]");
    const n = await wrong.count();
    for (let i = 0; i < n && kept === null; i++) {
      const b = wrong.nth(i);
      const text = (await b.textContent()) ?? "";
      const isRight = kind === "fit" ? (await b.getAttribute("aria-label")) === { mm: "Millimeter", cm: "Zentimeter", m: "Meter", km: "Kilometer" }[String(answer)] : text.startsWith(`${answer} `);
      if (isRight || kind === "toM") continue;
      await pressOpen(walk, b);
      kept = text;
    }
  }
  await page.waitForTimeout(600);
  const phase = await r.getAttribute("data-phase");
  expect(phase, "a phase before the end").not.toBe("done");
  const step = await walk.currentStep();
  await walk.setLang("tr");
  await page.waitForTimeout(1500);
  expect(await walk.currentStep(), "the same step").toBe(step);
  await expect(r, "the same kind").toHaveAttribute("data-kind", String(kind));
  await expect(r, "the same answer").toHaveAttribute("data-answer", String(answer));
  await expect(r, "the same phase").toHaveAttribute("data-phase", String(phase));
  if (kept !== null) await expect(actions(page).locator("[data-decision] button[aria-pressed=true]"), "the wrong pick keeps its mark").toHaveText(kept);
  await checkScreen(walk, "practice in Turkish", TABLETS.includes(info.project.name));
});

test("walk:length-every-step-fresh: every step opens fresh from a stored resume and fits; every practice kind once", TAGS, async ({ page, walk }, info) => {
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
  for (let i = 0; i < 16 && !["measure", "toCm", "fit", "claim"].every((k) => seen.has(k)); i++) {
    await nextRound(page, walk);
    await note();
  }
  await nextRound(page, walk, true);
  await note();
  for (let i = 0; i < 16 && !["offset", "mm", "toM", "km"].every((k) => seen.has(k)); i++) {
    await nextRound(page, walk);
    await note();
  }
  expect([...seen].sort(), "every practice kind on screen").toEqual(["claim", "fit", "km", "measure", "mm", "offset", "toCm", "toM"]);
});

test("walk:length-calm: calm mode, the mm zoom is a swap and no watch is left", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await walk.open(ID);
  // The old ruler layer (.pl-nl-layer) only exists while a zoom animates: in calm mode it must never appear.
  await page.evaluate(() => {
    const w = window as unknown as { __nlLayerSeen?: boolean };
    w.__nlLayerSeen = false;
    new MutationObserver(() => {
      if (document.querySelector(".pl-story .pl-nl-layer")) w.__nlLayerSeen = true;
    }).observe(document.body, { childList: true, subtree: true });
  });
  await walk.goStep(stepOf("mm"));
  await page.waitForTimeout(600);
  await expect(page.locator(".pl-turn[data-turn='watch']")).toHaveCount(0, { timeout: 2000 });
  await expect(page.locator(".pl-story .pl-nl-tick")).toHaveCount(11);
  expect(await page.evaluate(() => (window as unknown as { __nlLayerSeen?: boolean }).__nlLayerSeen), "no zoom layer: a swap").toBe(false);
});

test("walk:length-tr-main-path: Turkish (D3) counts cm in step 5 and sorts three cards, no mm", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.setLang("tr");
  await walk.goStep(stepOf("mm"));
  await page.waitForTimeout(800);
  await expect(board(page)).toHaveAttribute("data-mode", "count");
  await pressOpen(walk, actions(page).locator("[data-decision] button").filter({ hasText: /^4 cm$/ }).first());
  await expect(board(page)).toHaveAttribute("data-phase", "done");
  await fits(walk, "count done");
  await shot(page, info, ID, "tr-count-done");
  await walk.goStep(stepOf("fits"));
  await page.waitForTimeout(800);
  await expect(page.locator(".pl-story [data-cards]").first()).toHaveAttribute("data-cards", "3");
  await expect(page.locator(".pl-story .pl-spot[aria-label^='milimetre']")).toHaveCount(0);
  await fits(walk, "three boxes");
  await shot(page, info, ID, "tr-fits");
});
