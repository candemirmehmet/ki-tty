// The Round 1 walk's contract with the story engineers: each `tests/play-e2e/mid/<id>.ts` exports `MID` (the fullest
// screens in the middle of a step) and, where its task names them, the Review Focus drivers `LANG_MID_ROUND`,
// `LEAVE_MID_SHOW` (a `LeaveMidShow`), `KEYS_ONLY` and `ROTATE_MID`. A driver only reaches its moment; the specs check what they
// see there.
import type { Page } from "@playwright/test";
import { expect } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { overflows, undersized } from "../measure.ts";

/** One screen in the middle of a step. `reach` starts on the story's first screen (`walk.open(id)` has run) and stops
 *  at the moment named; it may assert what only its story knows. `name` is `"<id>:<moment>"`, e.g. "money-point:claim-after-verdict". */
export interface MidStep {
  readonly name: string;
  reach(page: Page, walk: Walk): Promise<void>;
  /** The language-switch walk only: after the switch, asserts what the round kept (B2), where the story keeps more
   *  than an empty start. */
  kept?(page: Page, walk: Walk): Promise<void>;
}

/** Review Focus 2's driver: `reach` stops with a show running (the watch badge on), just before the press that leaves
 *  it; `leave` makes that one press ("Nochmal", "Steiler", the back arrow or a step dot). The spec reads what was heard
 *  between the two, so a line the old show says late is told apart from the new round's first line. `says` is how many
 *  lines the new round says by itself after the press (default 1); nothing more may come in the next 2.5 s. */
export interface LeaveMidShow extends MidStep {
  leave(page: Page, walk: Walk): Promise<void>;
  readonly says?: number;
}

/** What she can tap; the 48 px rule holds for each on the tablets. */
export const TARGETS = ".pl-story button, .pl-story [role=button], .pl-piece, .pl-spot, .frame-bar button";
export const TABLETS: readonly string[] = ["tablet-upright", "tablet-landscape"];

/** No page scroll, no story scroll, and on the tablets no target under 48 px. Soft, so one screen does not hide the next. */
export async function checkScreen(walk: Walk, where: string, tablet: boolean): Promise<void> {
  const doc = await walk.scrollView("document");
  const story = await walk.scrollView(".pl-story");
  expect.soft(overflows(doc), `${where}: the page scrolls ${JSON.stringify(doc)}`).toBe(false);
  expect.soft(overflows(story), `${where}: the story scrolls ${JSON.stringify(story)}`).toBe(false);
  if (tablet) expect.soft(undersized(await walk.boxes(TARGETS)), `${where}: targets under 48 px`).toEqual([]);
}

/** Practice draws its round kind at random: press "Nochmal" until `marker` (a class the story puts on that kind's
 *  round) shows, at most `max` times. The walk's seeds repeat per test (quiet.ts), so a found kind stays found. */
export async function untilRound(page: Page, walk: Walk, marker: string, max = 12): Promise<void> {
  const shown = page.locator(`.pl-story ${marker}`).first();
  const again = page.locator(".pl-practice .pl-big").first();
  for (let i = 0; i <= max; i++) {
    if (await shown.isVisible()) return;
    if (i === max) break;
    await walk.press(again);
    await page.waitForTimeout(900);
  }
  throw new Error(`walk: no ${marker} round after ${max} presses of Nochmal`);
}
