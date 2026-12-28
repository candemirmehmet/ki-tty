// Named checks of the story bead-chain, each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { T } from "../../../src/play/stories/bead-chain/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { TABLETS, checkScreen } from "../mid/types.ts";
import { storyTags } from "../stories.ts";
import { actionsButton, fits, helpRing, only, pressOpen, ringAgainst, row, shot, toPractice } from "./helpers.ts";

const ID = "bead-chain";
const TAGS = { tag: storyTags(row(ID)) };
const CLAIM = 4;
const CORE = 2;
const STEP_NAMES = ["intro", "thread", "core", "kitty", "claim", "why", "idea", "practice"];

const round = (page: Page) => page.locator(".pl-story [class*='bead-chain-round-']").first();
const stampBtn = (page: Page) => actionsButton(page, T.any.stampBtn.de);
const again = (page: Page) => page.locator(".pl-practice .pl-big").first();
const steeper = (page: Page) => page.locator(".pl-practice .pl-steep");

/** Layout boxes (not the pop transform) of the choices in every `.bc-choices`: one row, at least 8 px apart, no label cut. */
async function choicesApart(page: Page, what: string): Promise<void> {
  // The pop spring overshoots to about 1.25, so a shot taken mid-pop shows the row overlapping; wait until it rests.
  await expect
    .poll(() => page.evaluate(() => [...document.querySelectorAll(".pl-story .bc-choices button")].every((b) => ["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(getComputedStyle(b).transform))), { timeout: 4000, message: `${what}: choices at rest` })
    .toBe(true);
  const bad = await page.evaluate(() => {
    const out: string[] = [];
    for (const box of document.querySelectorAll(".pl-story .bc-choices")) {
      const bs = [...box.querySelectorAll<HTMLElement>("button")].filter((b) => b.offsetParent);
      bs.forEach((b, i) => {
        if (b.scrollWidth > b.clientWidth + 1) out.push(`cut: ${b.textContent}`);
        if (i === 0) return;
        const a = bs[i - 1];
        if (a.offsetTop !== b.offsetTop) out.push(`two rows: ${b.textContent}`);
        const gap = b.offsetLeft - (a.offsetLeft + a.offsetWidth);
        if (gap < 8) out.push(`gap ${gap}: ${a.textContent} | ${b.textContent}`);
      });
    }
    return out;
  });
  expect(bad, `${what}: choices in one row, 8 px apart`).toEqual([]);
}

/** Answers the round on screen (any choice; a claim: a verdict, then the stamps) and waits until it is done. */
async function finishRound(page: Page, walk: Walk): Promise<void> {
  const r = round(page);
  await r.waitFor({ timeout: 10_000 });
  if ((await r.getAttribute("data-phase")) !== "done") {
    await pressOpen(walk, r.locator(".bc-choices button").first());
    for (let i = 0; i < 20 && (await r.getAttribute("data-phase")) === "stamp"; i++) {
      await pressOpen(walk, stampBtn(page));
      await page.waitForTimeout(250);
    }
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

test("walk:bead-chain-claim-verdict: the claim fits at the verdict and after the 7th frame with the choices shown", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(CLAIM);
  await page.waitForTimeout(800);
  await fits(walk, "claim at the verdict");
  await shot(page, info, ID, "claim-verdict");
  await walk.press(page.locator(".pl-story .pl-actions .pl-decision button").first());
  for (let i = 0; i < 7; i++) {
    expect(await pressOpen(walk, stampBtn(page)), `stamp ${i + 1}`).toBe(true);
    await page.waitForTimeout(250);
  }
  const stage = page.locator(".pl-story .bead-chain-claim");
  await expect(stage).toHaveAttribute("data-blocks", "7");
  await expect(stage.locator(".bc-choices button"), "three bead choices in the scene").toHaveCount(3);
  await expect(stampBtn(page), "the stamp left").toHaveCount(0);
  await fits(walk, "claim after the 7th frame");
  await choicesApart(page, "claim after the 7th frame");
  await shot(page, info, ID, "claim-choices");
});

test("walk:bead-chain-keys-only: step core by arrows and Enter only, focus never on the page", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await walk.goStep(CORE);
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const w = window as unknown as { __walkPointers: number };
    w.__walkPointers = 0;
    for (const t of ["pointerdown", "mousedown", "touchstart"]) window.addEventListener(t, (e) => void (e.isTrusted && w.__walkPointers++), true);
  });
  const onBead = () => page.evaluate(() => !!document.activeElement?.matches(".pl-story .pl-grid-tap"));
  for (let i = 0; i < 60 && !(await onBead()); i++) await page.keyboard.press("Tab");
  expect(await onBead(), "Tab reaches the bead row").toBe(true);
  await page.keyboard.press("Home");
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(600);
  for (let i = 0; i < 3; i++) {
    await expect(stampBtn(page)).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.activeElement?.textContent ?? ""), { message: "focus on the stamp" }).toContain(T.any.stampBtn.de);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
  }
  await expect(page.locator(".pl-story .bead-chain-core")).toHaveAttribute("data-blocks", "4");
  expect(await page.evaluate(() => (window as unknown as { __walkPointers: number }).__walkPointers), "pointer events during the keys").toBe(0);
  expect(await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body), "focus never falls to the page").toBe(true);
  await expect(page.locator(".pl-story").getByRole("button", { name: new RegExp(`^${KIT.next.de}`) }).first(), "Weiter reached").toBeVisible();
});

test("walk:bead-chain-lang-mid-round: Turkish mid-round keeps the step, clears the frames, says the opener in Turkish", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(480_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  for (let i = 0; i < 2; i++) {
    await pressOpen(walk, stampBtn(page));
    await page.waitForTimeout(250);
  }
  await expect(round(page)).toHaveAttribute("data-blocks", "2");
  const tag = await page.locator(".pl-story .bc-tag").textContent();
  const step = await walk.currentStep();
  const before = (await walk.heard()).length;
  await walk.setLang("tr");
  await expect.poll(async () => (await walk.heard()).length, { timeout: 5000, message: "the opener in Turkish" }).toBeGreaterThan(before);
  await page.waitForTimeout(1500);
  expect(await walk.currentStep(), "the same step").toBe(step);
  await expect(round(page), "the frames cleared").toHaveAttribute("data-blocks", "0");
  expect(await page.locator(".pl-story .bc-tag").textContent(), "the same round").toBe(tag);
  const heard = (await walk.heard()).slice(before);
  expect(heard.filter((e) => /audio\/kitty\/de\//.test(decodeURIComponent(e))), "German heard after the switch").toEqual([]);
  await checkScreen(walk, "practice in Turkish", TABLETS.includes(info.project.name));

  /** Switches to Turkish and checks the round replays from its start: same step and tag, no frame, no German. */
  const switchHolds = async (what: string, kind: string, phase: string, opener: Set<string>) => {
    const at = (await walk.heard()).length;
    const tagBefore = await page.locator(".pl-story .bc-tag").textContent();
    const stepBefore = await walk.currentStep();
    await walk.setLang("tr");
    await expect.poll(async () => (await walk.heard()).slice(at).map(lineOf).some((l) => opener.has(l)), { timeout: 10_000, message: `${what}: the opener in Turkish` }).toBe(true);
    expect(await walk.currentStep(), `${what}: the same step`).toBe(stepBefore);
    await expect(round(page), `${what}: the same kind`).toHaveClass(new RegExp(`bead-chain-round-${kind}`));
    await expect(round(page), `${what}: back at the start`).toHaveAttribute("data-phase", phase);
    await expect(round(page), `${what}: the frames cleared`).toHaveAttribute("data-blocks", "0");
    expect(await page.locator(".pl-story .bc-tag").textContent(), `${what}: the same round`).toBe(tagBefore);
    const after = (await walk.heard()).slice(at);
    expect(after.filter((e) => /audio\/kitty\/de\//.test(decodeURIComponent(e))), `${what}: German heard after the switch`).toEqual([]);
    await checkScreen(walk, `${what} in Turkish`, TABLETS.includes(info.project.name));
    await walk.setLang("de");
    await page.waitForTimeout(1500);
  };

  // Mid claim: KI-tty has said her guess (a third of the normal rounds); one frame stamped, then the switch.
  await walk.setLang("de");
  await page.waitForTimeout(1500);
  const guessDe = new Set<string>(Object.values(T.practice.kittyGuess).map((l) => l.de));
  let claim = false;
  for (let i = 0; i < 15 && !claim; i++) {
    const at = (await walk.heard()).length;
    await nextRound(page, walk);
    claim = await expect
      .poll(async () => (await walk.heard()).slice(at).map(lineOf).some((l) => guessDe.has(l)), { timeout: 6000 })
      .toBe(true)
      .then(() => true, () => false);
  }
  expect(claim, "a round with KI-tty's claim within 15 rounds").toBe(true);
  await pressOpen(walk, stampBtn(page));
  await expect(round(page), "mid claim: one frame stamped").toHaveAttribute("data-blocks", "1");
  await switchHolds("mid claim", "pick", "pick", new Set<string>(Object.values(T.practice.kittyGuess).map((l) => l.tr)));

  // Steep C: the first steep round is KI-tty's end-digit claim; her verdict given, one frame stamped, then the switch.
  await nextRound(page, walk, true);
  await expect(round(page), "steep C").toHaveClass(/bead-chain-round-end/);
  await pressOpen(walk, round(page).locator(".bc-choices button").first());
  await expect(round(page), "steep C: stamping").toHaveAttribute("data-phase", "stamp");
  await pressOpen(walk, stampBtn(page));
  await page.waitForTimeout(300);
  if ((await round(page).getAttribute("data-phase")) === "stamp") await expect(round(page)).toHaveAttribute("data-blocks", "1");
  else test.info().annotations.push({ type: "steep C", description: "one frame reached the tag; the switch came after the reveal" });
  await switchHolds("steep C", "end", "verdict", new Set<string>(Object.values(T.steep.claim).map((l) => l.tr)));
});

test("walk:bead-chain-leave-mid-show: Nochmal during the auto-stamp ends the show and says only the new round's lines", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  const watch = page.locator(".pl-turn[data-turn='watch']");
  await walk.press(round(page).locator(".bc-choices button").first());
  await expect(watch, "the auto-stamp runs").not.toHaveCount(0, { timeout: 2000 });
  const at = (await walk.heard()).length;
  await walk.press(again(page));
  await expect(watch, "the show's watch ends").toHaveCount(0, { timeout: 3000 });
  await expect.poll(async () => (await walk.heard()).length - at, { timeout: 5000, message: "the new round's first line" }).toBeGreaterThan(0);
  await page.waitForTimeout(2500);
  const after = (await walk.heard()).slice(at).map(lineOf);
  const allowed = new Set<string>([T.practice.ask.de, T.any.pickHint.de, ...Object.values(T.practice.kittyGuess).map((l) => l.de)]);
  expect(after.filter((l, j) => after.indexOf(l) !== j), `a line twice: ${JSON.stringify(after)}`).toEqual([]);
  expect(after.filter((l) => !allowed.has(l)), `only the new round's lines: ${JSON.stringify(after)}`).toEqual([]);
  expect(await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body), "focus in the new round").toBe(true);
  await checkScreen(walk, "after leaving the show", TABLETS.includes(info.project.name));
});

test("walk:bead-chain-largest-fits: steep B with the pair 3,5 over 18 places and steep A with the longest strip fit", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(600_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  await nextRound(page, walk, true);
  let pair = false;
  let most = 0;
  for (let i = 0; i < 40 && !(pair && most >= 15); i++) {
    await nextRound(page, walk);
    const r = round(page);
    const kind = await r.evaluate((e) => /bead-chain-round-(\w+)/.exec(e.className)?.[1] ?? "");
    if (kind === "both" && !pair && (await r.getAttribute("data-pair")) === "3,5") {
      pair = true;
      await expect(r).toHaveAttribute("data-places", "18");
      await fits(walk, "steep B 3,5");
      await shot(page, info, ID, "largest-steep-both-3-5");
    }
    if (kind === "long") {
      for (let s = 0; s < 16 && (await stampBtn(page).count()) > 0; s++) {
        await pressOpen(walk, stampBtn(page));
        await page.waitForTimeout(150);
      }
      const blocks = Number(await r.getAttribute("data-blocks"));
      if (blocks > most) {
        most = blocks;
        await fits(walk, `steep A with ${blocks} blocks`);
        await choicesApart(page, `steep A with ${blocks} blocks`);
        await shot(page, info, ID, "largest-steep-long");
      }
    }
  }
  const largest = `steep B pair 3,5 seen: ${pair}; steep A longest strip: ${most} blocks (15 is the most)`;
  info.annotations.push({ type: "largest", description: largest });
  // The list reporter drops annotations, so the value also goes to the log.
  console.log(`[${info.project.name}] bead-chain largest: ${largest}`);
  expect(pair || most > 0, "a steep A or B round came").toBe(true);
});

test("walk:bead-chain-every-step-fresh: every step opens fresh from a stored resume and fits", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(300_000);
  await walk.open(ID);
  for (let i = 0; i < STEP_NAMES.length; i++) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), ["ki-tty.resume", `${ID}:${i}`] as const);
    await page.goto("about:blank");
    await walk.open(ID);
    await expect(page.locator(".pl-step-dot").nth(i), `step ${i + 1}`).toHaveAttribute("aria-current", "step");
    await page.waitForTimeout(1200);
    await fits(walk, `step ${STEP_NAMES[i]} fresh`);
    await choicesApart(page, `step ${STEP_NAMES[i]} fresh`);
    await shot(page, info, ID, `step-${i + 1}-${STEP_NAMES[i]}`);
  }
  // Every practice kind on screen once: normal, then steep C, A and B.
  await shot(page, info, ID, "practice-normal");
  await nextRound(page, walk, true);
  await choicesApart(page, "steep C verdict");
  await shot(page, info, ID, "practice-steep-claim");
  const seen = new Set<string>();
  for (let i = 0; i < 12 && seen.size < 2; i++) {
    await nextRound(page, walk);
    const kind = await round(page).evaluate((e) => /bead-chain-round-(\w+)/.exec(e.className)?.[1] ?? "");
    if (!seen.has(kind)) {
      seen.add(kind);
      await fits(walk, `practice ${kind}`);
      await choicesApart(page, `practice ${kind}`);
      await shot(page, info, ID, `practice-steep-${kind}`);
    }
  }
});

/** The beads of the round's choices, in screen order, read from their names in either language. */
async function choiceBeads(page: Page): Promise<string[]> {
  const names = await round(page).locator(".bc-choices button").evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label") ?? ""));
  return names.map((n) => Object.entries(T.bead).find(([, l]) => l.de === n || l.tr === n)?.[0] ?? `?${n}`);
}

test("walk:bead-chain-pick-kept: practice choices keep the drawn order through language switches, the hand goes to the stamp, her pick stays during the show", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(180_000);
  await walk.open(ID);
  await toPractice(walk);
  await page.waitForTimeout(1200);
  await expect(round(page)).toHaveAttribute("data-phase", "pick");
  const first = await choiceBeads(page);
  // Three switch pairs: a fresh shuffle per mount keeps the order by chance at most 1 in 8 times.
  for (let i = 0; i < 3; i++) {
    await walk.setLang("tr");
    await page.waitForTimeout(700);
    await walk.setLang("de");
    await page.waitForTimeout(700);
    expect(await choiceBeads(page), `the order after switch pair ${i + 1}`).toEqual(first);
  }
  await page.waitForTimeout(800);
  const ring = await helpRing(page, walk);
  expect(ring, "help brings a ring").not.toBeNull();
  expect((await ringAgainst(page, ring!, ".pl-story .pl-actions .pl-big[data-tone='sun']")).is, "the hand rings the stamp").toBe(true);
  const n = first.length;
  await pressOpen(walk, round(page).locator(".bc-choices button").first());
  await expect(page.locator(".pl-turn[data-turn='watch']"), "the auto-stamp runs").not.toHaveCount(0, { timeout: 2000 });
  const picked = round(page).locator(".bc-choices button").first();
  await expect(round(page).locator(".bc-choices button"), "the choices stay during the show").toHaveCount(n);
  expect(await picked.evaluate((b) => getComputedStyle(b).outlineStyle), "her pick is marked").toBe("solid");
  await expect(round(page)).toHaveAttribute("data-phase", "done", { timeout: 20_000 });
  await expect(round(page).locator(".bc-choices button"), "the choices stay after the reveal").toHaveCount(n);
  expect(await choiceBeads(page), "in the same order").toEqual(first);
  await checkScreen(walk, "practice after the reveal", TABLETS.includes(info.project.name));
});

test("walk:bead-chain-idea-bar: the long bar comes with the line idea2, not before", TAGS, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-landscape");
  test.setTimeout(120_000);
  await walk.open(ID);
  // The walk's voice ends lines fast, so this records what was heard at the first frame the bar is visible.
  await page.evaluate(() => {
    const w = window as unknown as { __barHeard: string[] | null; __walkHeard?: string[] };
    w.__barHeard = null;
    const from = (w.__walkHeard ?? []).length;
    const seen = () => {
      const bar = document.querySelector<HTMLElement>(".pl-story .bead-chain-idea .bc-long");
      if (w.__barHeard === null && bar && getComputedStyle(bar).visibility === "visible") w.__barHeard = (w.__walkHeard ?? []).slice(from);
    };
    new MutationObserver(seen).observe(document.body, { subtree: true, childList: true, attributes: true });
  });
  await walk.goStep(STEP_NAMES.indexOf("idea"));
  const bar = page.locator(".pl-story .bead-chain-idea .bc-long");
  await expect(bar, "the long bar comes").toBeVisible({ timeout: 40_000 });
  const atShow = ((await page.evaluate(() => (window as unknown as { __barHeard: string[] | null }).__barHeard)) ?? []).map(lineOf);
  expect(atShow, "the line idea was said before the bar showed").toContain(T.idea.idea.de);
  expect(atShow, "the line useful (after idea2) was not said before the bar showed").not.toContain(T.idea.useful.de);
});
