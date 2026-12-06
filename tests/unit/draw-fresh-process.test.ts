// Task 0004: the same entry, band and seed give the same values in a fresh Node process.
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { draw } from "../../src/practice/index.ts";
import { practiceFixture, root } from "../helpers/practice-fixtures.ts";

const script = resolve(root, "tests/helpers/draw-in-fresh-process.ts");
const seeds = [0, 1, 2, 3, 42, 1234, 99999, 0xffffffff];

// Each case starts a Node process; under a loaded machine that outlasts the 5 s default.
describe("draw in a fresh process", { timeout: 30_000 }, () => {
  it.each(["warmup", "climb", "steep"] as const)("matches this process for band %s", (band) => {
    const run = spawnSync(process.execPath, [script, "draw-good", band, ...seeds.map(String)], {
      cwd: root,
      encoding: "utf8",
      timeout: 30_000,
    });
    expect(run.status, run.stderr).toBe(0);
    const entry = practiceFixture("draw-good");
    expect(JSON.parse(run.stdout)).toEqual(seeds.map((seed) => draw(entry, band, seed)));
  });
});
