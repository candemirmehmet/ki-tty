// Round 1 Review Focus checks, one parameterised test per story and check. Each story's driver constants come from its
// `mid/<id>.ts` (LANG_MID_ROUND, LEAVE_MID_SHOW, KEYS_ONLY, ROTATE_MID); the integration step adds the import and the
// R1_CHECKS row when it appends the id to ROUND1. Plus the zeit-geld door with its 10 tiles.
import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { KIT } from "../../src/play/kit/text.ts";
import { expect, lineOf, test } from "./fixtures.ts";
import { overflows, undersized } from "./measure.ts";
import * as change from "./mid/change.ts";
import * as moneyPoint from "./mid/money-point.ts";
import * as neighbours from "./mid/neighbours.ts";
import * as timesBoard from "./mid/times-board.ts";
import { TABLETS, checkScreen } from "./mid/types.ts";
import type { LeaveMidShow, MidStep } from "./mid/types.ts";
import { ROUND1 } from "./stories.ts";
import type { Round1Id } from "./stories.ts";

const R1_CHECKS: Partial<Record<Round1Id, { langMidRound?: MidStep; leaveMidShow?: LeaveMidShow; keysOnly?: MidStep; rotateMid?: MidStep }>> = {
  "money-point": { langMidRound: moneyPoint.LANG_MID_ROUND, leaveMidShow: moneyPoint.LEAVE_MID_SHOW, keysOnly: moneyPoint.KEYS_ONLY },
  change: { langMidRound: change.LANG_MID_ROUND, leaveMidShow: change.LEAVE_MID_SHOW, keysOnly: change.KEYS_ONLY, rotateMid: change.ROTATE_MID },
  "times-board": { leaveMidShow: timesBoard.LEAVE_MID_SHOW, keysOnly: timesBoard.KEYS_ONLY, rotateMid: timesBoard.ROTATE_MID },
  neighbours: { langMidRound: neighbours.LANG_MID_ROUND, leaveMidShow: neighbours.LEAVE_MID_SHOW },
};

/** German-only lines (`tr: ""`, story rules "Lines"): the Turkish code path must never say one. */
const DE_ONLY = new Set(
  (JSON.parse(readFileSync(new URL("../../scripts/voice/voice-cues.json", import.meta.url), "utf8")) as { primaryText: string; secondaryText: string }[])
    .filter((c) => c.secondaryText.trim() === "")
    .map((c) => c.primaryText),
);
const german = (entry: string): boolean => /audio\/kitty\/de\//.test(decodeURIComponent(entry)) || (entry.startsWith("tts:") && DE_ONLY.has(entry.slice(4)));

const stepNow = (page: Page) =>
  page.locator(".pl-step-dot").evaluateAll((els) => els.findIndex((e) => e.getAttribute("aria-current") === "step"));

/** Where focus is: false when it fell to the page or left the story. */
const focusInStory = (page: Page) =>
  page.evaluate(() => {
    const e = document.activeElement;
    return !!e && e !== document.body && !!e.closest(".pl-story") && !e.closest(".pl-practice");
  });

for (const id of ROUND1) {
  const c = R1_CHECKS[id];

  // Review Focus 1: same step, empty bowls and trays, the round's first part said again, and only Turkish heard.
  const lang = c?.langMidRound;
  if (lang) {
    test(`walk:R1-lang-mid-round ${id}`, async ({ page, walk }, info) => {
      test.setTimeout(180_000);
      await walk.open(id);
      await lang.reach(page, walk);
      const step = await stepNow(page);
      const before = (await walk.heard()).length;
      await walk.setLang("tr");
      await expect.poll(async () => (await walk.heard()).length, { timeout: 5000, message: "the round's first part said in Turkish" }).toBeGreaterThan(before);
      await page.waitForTimeout(1500);
      expect(await stepNow(page), "the same step").toBe(step);
      await expect(page.locator(".pl-story .pl-money-tray .pl-piece"), "bowls and trays empty").toHaveCount(0);
      if (lang.kept) await lang.kept(page, walk);
      expect((await walk.heard()).slice(before).filter(german), "German heard after the switch").toEqual([]);
      await checkScreen(walk, `${lang.name} in Turkish`, TABLETS.includes(info.project.name));
    });
  }

  // Review Focus 2: the driver stops with a show running and makes the leaving press itself. The watch ends; after the
  // new round's first line nothing else comes (an old show's late line is a different line, so a duplicate check alone
  // misses it); no line twice; focus lands in the story (the new round's live part), never on the page.
  const leave = c?.leaveMidShow;
  if (leave) {
    test(`walk:R1-leave-mid-show ${id}`, async ({ page, walk }, info) => {
      test.setTimeout(180_000);
      await walk.open(id);
      await leave.reach(page, walk);
      const watch = page.locator(".pl-turn[data-turn='watch']");
      await expect(watch, "a show runs when the driver stops").not.toHaveCount(0);
      const at = (await walk.heard()).length;
      await leave.leave(page, walk);
      await expect(watch, "the old show's watch ends").toHaveCount(0, { timeout: 3000 });
      const says = leave.says ?? 1;
      await expect.poll(async () => (await walk.heard()).length - at, { timeout: 5000, message: "the new round's first line" }).toBeGreaterThanOrEqual(says);
      await page.waitForTimeout(2500);
      const after = (await walk.heard()).slice(at).map(lineOf);
      expect(after.filter((l, j) => after.indexOf(l) !== j), `a line twice after leaving: ${JSON.stringify(after)}`).toEqual([]);
      expect(after, `only the new round's ${says} line(s) after leaving, no old line: ${JSON.stringify(after)}`).toHaveLength(says);
      expect(await focusInStory(page), "focus on the new round's live part").toBe(true);
      await checkScreen(walk, `${leave.name} after leaving`, TABLETS.includes(info.project.name));
    });
  }

  // Review Focus 4: the driver finishes the step with keys only; no pointer event reaches the page meanwhile.
  const keys = c?.keysOnly;
  if (keys) {
    test(`walk:R1-keys-only ${id}`, async ({ page, walk }, info) => {
      test.skip(info.project.name !== "chrome", "keyboard: chrome");
      test.setTimeout(180_000);
      await walk.open(id);
      await page.evaluate(() => {
        const w = window as unknown as { __walkPointers: number };
        w.__walkPointers = 0;
        // Only events from a real pointer: Motion's press gesture answers Enter on a BigButton with an untrusted
        // pointerdown of its own (motion-dom gestures/press/utils/keyboard.mjs), which is still the keyboard.
        for (const t of ["pointerdown", "mousedown", "touchstart"]) window.addEventListener(t, (e) => void (e.isTrusted && w.__walkPointers++), true);
      });
      await keys.reach(page, walk);
      expect(await page.evaluate(() => (window as unknown as { __walkPointers: number }).__walkPointers), "pointer events during the keys").toBe(0);
      expect(await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body), "focus never falls to the page").toBe(true);
      // The story's own Weiter: the step bar's arrow is always there with the same name, so a page-wide match proves nothing.
      await expect(page.locator(".pl-story").getByRole("button", { name: new RegExp(`^${KIT.next.de}`) }).first(), "Weiter reached").toBeVisible();
    });
  }

  // Review Focus 5: turned and turned back, the same step, the same landed ticks and coloured cells, the stop on the
  // same tick or cell, no scroll.
  const rotate = c?.rotateMid;
  if (rotate) {
    test(`walk:K11-rotate-mid-step ${id}`, async ({ page, walk }, info) => {
      test.skip(info.project.name !== "tablet-upright", "starts upright");
      test.setTimeout(180_000);
      await walk.open(id);
      await rotate.reach(page, walk);
      await page.waitForTimeout(1000);
      const state = () =>
        page.evaluate(() => {
          const names = (sel: string) => [...document.querySelectorAll(sel)].map((e) => e.getAttribute("aria-label"));
          return {
            step: [...document.querySelectorAll(".pl-step-dot")].findIndex((e) => e.getAttribute("aria-current") === "step"),
            ticks: names(".pl-story .pl-nl-tick"),
            cells: names(".pl-story .pl-hb .pl-grid-tap"),
            stop: names(".pl-story :is(.pl-nl-tick, .pl-hb .pl-grid-tap)[tabindex='0']"),
          };
        });
      const before = await state();
      expect(before.ticks.length + before.cells.length, "a number line or a board with targets").toBeGreaterThan(0);
      for (const size of [{ width: 1280, height: 800 }, { width: 800, height: 1280 }]) {
        await page.setViewportSize(size);
        await page.waitForTimeout(1000);
        expect(await state(), `${size.width} x ${size.height}`).toEqual(before);
        expect(overflows(await walk.scrollView("document"))).toBe(false);
        expect(overflows(await walk.scrollView(".pl-story"))).toBe(false);
      }
    });
  }
}

// Spec 7.3: the zeit-geld door grows from 8 to 10 tiles and still fits on every project.
test("walk:R1-door-zeit-geld: the door shows 10 tiles and fits", async ({ page, walk }, info) => {
  test.skip(!(ROUND1.includes("money-point") && ROUND1.includes("change")), "active once money-point and change are built");
  await page.goto("/#door:zeit-geld");
  await expect(page.locator(".pl-door-head")).toBeAttached();
  const gate = page.locator(".pl-start button");
  // WebKit may close the gate by itself (fixtures.ts open).
  if (await gate.isVisible()) await gate.click({ timeout: 3000 }).catch(() => {});
  await expect(page.locator(".pl-start")).toHaveCount(0, { timeout: 3000 });
  await expect(page.locator(".pl-tiles > .pl-tile")).toHaveCount(10);
  await page.waitForTimeout(1000);
  expect(overflows(await walk.scrollView("document")), "the door scrolls").toBe(false);
  if (TABLETS.includes(info.project.name)) expect(undersized(await walk.boxes(".pl-tile, .frame-bar button"))).toEqual([]);
});
