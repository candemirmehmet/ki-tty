// Named checks of the story units, each with the story's tags so a story or package walk runs it.
import type { Locator, Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { unitSymbol } from "../../../src/play/kit/units.ts";
import { ASK_CARDS, FIT_ITEMS, amountIn, refCards } from "../../../src/play/stories/units/draws.ts";
import type { ItemId } from "../../../src/play/stories/units/draws.ts";
import { ASK_NAME, T } from "../../../src/play/stories/units/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { TABLETS, checkScreen } from "../mid/types.ts";
import { storyTags } from "../stories.ts";
import { fits, only, pressOpen, row, shot, toPractice } from "./helpers.ts";

const ID = "units";
const TAGS = { tag: storyTags(row(ID)) };
const STEP_NAMES = ["intro", "ask", "refs", "fit", "claim", "why", "idea", "examples", "practice"] as const;
const stepOf = (name: (typeof STEP_NAMES)[number]): number => STEP_NAMES.indexOf(name);

const wrap = (page: Page) => page.locator(".pl-story .un-wrap").first();
const round = (page: Page) => page.locator(".pl-story .un-round").first();
const actions = (page: Page) => page.locator(".pl-story .pl-actions");
const choice = (page: Page, text: string) => actions(page).locator("[data-decision] button").filter({ hasText: new RegExp(`^${text.replace(/[.]/g, "\\.")}$`) }).first();
const choices = (page: Page) => actions(page).locator("[data-decision] button:not(.pl-why-say)");
const again = (page: Page) => page.locator(".pl-practice .pl-big").first();
const steeper = (page: Page) => page.locator(".pl-practice .pl-steep");
const shelf = (page: Page, label: string) => page.locator(`.pl-story .pl-spot[aria-label="${label}"]`).first();
const heardSince = async (walk: Walk, from: number) => (await walk.heard()).slice(from).map(lineOf);
const SHELF_DE = { length: T.L.shelfLength.de, mass: T.L.shelfMass.de, volume: T.L.shelfVolume.de } as const;

/** Puts a piece on a spot by taps: the piece, then the spot (a tap places at once when one spot is open). */
async function placeOn(page: Page, walk: Walk, piece: Locator, spot: Locator): Promise<void> {
  await pressOpen(walk, piece);
  await page.waitForTimeout(200);
  if (await page.locator(".pl-story .pl-piece.is-held").count()) await walk.press(spot);
  await page.waitForTimeout(300);
}

/** A wrong unit first (its mark stays), then the right one. */
async function wrongThenRight(page: Page, walk: Walk, right: string): Promise<void> {
  const names = await choices(page).allTextContents();
  const wrong = names.map((n) => n.trim()).find((n) => n !== right);
  if (wrong) {
    await pressOpen(walk, choice(page, wrong));
    await expect(choice(page, wrong), "her wrong pick keeps its mark").toHaveAttribute("aria-pressed", "true");
  }
  await pressOpen(walk, choice(page, right));
}

async function finishRound(page: Page, walk: Walk): Promise<void> {
  const r = round(page);
  await r.waitFor({ timeout: 10_000 });
  await page.waitForTimeout(400);
  const kind = await r.getAttribute("data-kind");
  const answer = String(await r.getAttribute("data-answer"));
  if ((await r.getAttribute("data-phase")) !== "done") {
    if (kind === "claim") {
      await pressOpen(walk, actions(page).getByRole("button", { name: answer === "true" ? KIT.yes.de : KIT.no.de }));
      await page.waitForTimeout(600);
      if ((await r.getAttribute("data-phase")) === "fix") {
        const item = String(await r.getAttribute("data-item"));
        await page.waitForTimeout(300);
        await pressOpen(walk, choice(page, unitSymbol("de", amountIn("de", item as ItemId).rank)));
      }
    } else if (kind === "kind") {
      const name = { length: T.L.kindLength, mass: T.L.kindMass, volume: T.L.kindVolume, time: T.L.kindTime, money: T.L.kindMoney }[answer as "length"].de;
      await pressOpen(walk, choice(page, name));
    } else {
      await pressOpen(walk, choice(page, answer));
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

test("walk:units-ask-sort: one wrong shelf refused with the miss line, then all six by taps", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await walk.goStep(stepOf("ask"));
  await page.waitForTimeout(800);
  await fits(walk, "ask");
  const before = (await walk.heard()).length;
  const first = ASK_CARDS[0];
  if (!first) throw new Error("no ask card");
  const piece = (id: string) => page.locator(`.pl-story .pl-piece[aria-label="${ASK_NAME[id as keyof typeof ASK_NAME].de}"]`).first();
  await placeOn(page, walk, piece(first.id), shelf(page, SHELF_DE.mass));
  await expect(wrap(page), "the wrong drop is refused").toHaveAttribute("data-placed", "0");
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "the miss line" }).toContain(T.ask.miss.de);
  for (const [i, c] of ASK_CARDS.entries()) {
    await placeOn(page, walk, piece(c.id), shelf(page, SHELF_DE[c.shelf]));
    await expect(wrap(page)).toHaveAttribute("data-placed", String(i + 1));
  }
  await expect(actions(page).getByRole("button", { name: /Weiter/ })).toBeVisible();
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "done" }).toContain(T.ask.done.de);
  await fits(walk, "ask done");
  await shot(page, info, ID, "ask-done");
});

test("walk:units-ask-keyboard: Enter on a card, then Enter on its shelf", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(120_000);
  await walk.open(ID);
  await walk.goStep(stepOf("ask"));
  await page.waitForTimeout(800);
  const piece = page.locator(`.pl-story .pl-piece[aria-label="${ASK_NAME.pencil.de}"]`).first();
  await expect(piece).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await piece.focus();
  await page.keyboard.press("Enter");
  await shelf(page, SHELF_DE.length).focus();
  await page.keyboard.press("Enter");
  await expect(wrap(page)).toHaveAttribute("data-placed", "1");
});

test("walk:units-refs: every card turns with its line; Weiter only once all are turned; 48 px targets", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await walk.goStep(stepOf("refs"));
  await page.waitForTimeout(800);
  const cards = page.locator(".pl-story .un-ref");
  await expect(cards).toHaveCount(refCards("de").length);
  for (const b of await cards.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => Math.min(r.width, r.height)))) expect(b).toBeGreaterThanOrEqual(48);
  await fits(walk, "refs");
  const before = (await walk.heard()).length;
  for (let i = 0; i < refCards("de").length; i++) {
    await expect(actions(page).getByRole("button", { name: /Weiter/ })).toHaveCount(0);
    await pressOpen(walk, cards.nth(i));
    await expect(wrap(page)).toHaveAttribute("data-turned", String(i + 1));
  }
  await expect(actions(page).getByRole("button", { name: /Weiter/ })).toBeVisible();
  await expect.poll(() => heardSince(walk, before), { timeout: 20_000, message: "done" }).toContain(T.refs.done.de);
  await fits(walk, "refs turned");
  await shot(page, info, ID, "refs-turned");
});

test("walk:units-refs-lang: a switch shows the language's own cards, keeps the turned ones by id, no deci card in Turkish", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await walk.goStep(stepOf("refs"));
  await page.waitForTimeout(800);
  const cards = page.locator(".pl-story .un-ref");
  const faces = page.locator(".pl-story .un-ref-face");
  // cm and dm in German: cm is a Turkish card too, dm is not.
  await pressOpen(walk, cards.nth(refCards("de").indexOf("cm")));
  await pressOpen(walk, cards.nth(refCards("de").indexOf("dm")));
  await expect(wrap(page)).toHaveAttribute("data-turned", "2");
  for (const f of await faces.allTextContents()) expect(f, "no Turkish face on the German screen").not.toMatch(/yarım/);
  await walk.setLang("tr");
  await page.waitForTimeout(1200);
  await expect(cards, "the Turkish cards").toHaveCount(refCards("tr").length);
  await expect(wrap(page), "only cm counts in Turkish").toHaveAttribute("data-turned", "1");
  const trFaces = (await faces.allTextContents()).map((f) => f.replace(/\s+/g, " ").trim());
  expect(new Set(trFaces).size, "every face once (no second 1 cm)").toBe(trFaces.length);
  for (const f of trFaces) expect(f, "no deci unit in Turkish").not.toMatch(/dm|dL|mL/);
  const before = (await walk.heard()).length;
  for (let i = 0; i < refCards("tr").length; i++) await pressOpen(walk, cards.nth(i));
  await expect(actions(page).getByRole("button", { name: /Devam/ })).toBeVisible();
  for (const line of await heardSince(walk, before)) expect(line, "no deci line in Turkish").not.toMatch(/desi/i);
  await checkScreen(walk, "refs in Turkish", TABLETS.includes(info.project.name));
});

test("walk:units-fit-five: each label, a wrong unit keeps its mark, then the right one; Weiter after the fifth", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open(ID);
  await walk.goStep(stepOf("fit"));
  await page.waitForTimeout(800);
  for (const id of FIT_ITEMS) {
    await expect(wrap(page)).toHaveAttribute("data-item", id, { timeout: 30_000 });
    await expect(wrap(page)).toHaveAttribute("data-solved", "false");
    await fits(walk, `fit ${id}`);
    await wrongThenRight(page, walk, String(await wrap(page).getAttribute("data-answer")));
    await expect(wrap(page)).toHaveAttribute("data-solved", "true");
  }
  await expect(wrap(page)).toHaveAttribute("data-done", "true", { timeout: 30_000 });
  await expect(actions(page).getByRole("button", { name: /Weiter/ })).toBeVisible();
  await fits(walk, "fit done");
  await shot(page, info, ID, "fit-done");
});

test("walk:units-claim-caught: Nein to the 3 m beetle, the check, the tumble and the praise, then cm", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("claim"));
  await page.waitForTimeout(800);
  const before = (await walk.heard()).length;
  await pressOpen(walk, actions(page).getByRole("button", { name: KIT.no.de }));
  await expect(wrap(page)).toHaveAttribute("data-phase", /check|fix/);
  await fits(walk, "beetle check");
  await expect.poll(() => page.locator(".pl-tumble").count(), { timeout: 20_000, intervals: [100], message: "the tumble on her catch" }).toBeGreaterThan(0);
  await expect(wrap(page)).toHaveAttribute("data-phase", "fix", { timeout: 20_000 });
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "KI-tty's slip" }).toContain(T.claim.oops.de);
  await expect.poll(() => heardSince(walk, before), { timeout: 15_000, message: "the praise" }).toContain(T.praise.de);
  await wrongThenRight(page, walk, "cm");
  await expect(wrap(page)).toHaveAttribute("data-phase", "done");
  await expect(actions(page).getByRole("button", { name: /Weiter/ })).toBeVisible();
  await shot(page, info, ID, "claim-fixed");
});

test("walk:units-why-right: the right card goes on to the idea", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(stepOf("why"));
  await page.waitForTimeout(800);
  await fits(walk, "why cards");
  const card = page.locator(".pl-why-card").filter({ hasText: T.whyA.de }).first();
  await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await walk.press(card);
  await expect.poll(() => walk.currentStep(), { timeout: 20_000 }).toBe(stepOf("idea"));
});

test("walk:units-examples: three examples behind Noch ein Beispiel, then Jetzt üben", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await walk.goStep(stepOf("idea"));
  await page.waitForTimeout(800);
  for (let ex = 1; ex <= 3; ex++) {
    await pressOpen(walk, actions(page).getByRole("button", { name: new RegExp(T.idea.more.de) }));
    await expect(wrap(page)).toHaveAttribute("data-ex", String(ex));
    await expect(actions(page).getByRole("button", { name: new RegExp(KIT.back.de) })).toBeVisible();
    await wrongThenRight(page, walk, String(await wrap(page).getAttribute("data-answer")));
    await expect(wrap(page)).toHaveAttribute("data-done", "true");
    await fits(walk, `ex${ex} done`);
  }
  await expect(actions(page).getByRole("button", { name: new RegExp(T.idea.more.de) })).toHaveCount(0);
  await expect(actions(page).getByRole("button", { name: new RegExp(KIT.practise.de) })).toBeVisible();
  await shot(page, info, ID, "examples-done");
});

test("walk:units-lang-mid-round: Turkish mid-round keeps the thing, the kind and the phase", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(240_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  const r = round(page);
  const kind = await r.getAttribute("data-kind");
  const item = await r.getAttribute("data-item");
  if (kind === "claim") await pressOpen(walk, actions(page).getByRole("button", { name: KIT.no.de }));
  await page.waitForTimeout(600);
  const phase = await r.getAttribute("data-phase");
  await walk.setLang("tr");
  await page.waitForTimeout(1500);
  await expect(r).toHaveAttribute("data-kind", String(kind));
  await expect(r).toHaveAttribute("data-item", String(item));
  await expect(r).toHaveAttribute("data-phase", String(phase));
  await checkScreen(walk, "practice in Turkish", TABLETS.includes(info.project.name));
});

test("walk:units-every-step-fresh: every step opens fresh from a stored resume and fits; every practice kind once", TAGS, async ({ page, walk }, info) => {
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
    const kind = `${(await round(page).getAttribute("data-kind")) ?? ""}`;
    if (seen.has(kind)) return;
    seen.add(kind);
    await fits(walk, `practice ${kind}`);
    await shot(page, info, ID, `practice-${kind}`);
  };
  await note();
  for (let i = 0; i < 20 && !["unit", "kind", "claim"].every((k) => seen.has(k)); i++) {
    await nextRound(page, walk);
    await note();
  }
  await nextRound(page, walk, true);
  await note();
  for (let i = 0; i < 16 && !seen.has("value"); i++) {
    await nextRound(page, walk);
    await note();
  }
  await finishRound(page, walk);
  expect([...seen].sort(), "every practice kind on screen").toEqual(["claim", "kind", "unit", "value"]);
});

test("walk:units-calm: calm mode, the unit on the label fades in", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await walk.open(ID);
  await walk.goStep(stepOf("fit"));
  await page.waitForTimeout(800);
  await pressOpen(walk, choice(page, String(await wrap(page).getAttribute("data-answer"))));
  const anim = await page.locator(".pl-story .un-unit[data-fresh]").first().evaluate((e) => getComputedStyle(e).animationName);
  expect(anim).toBe("un-fade");
});
