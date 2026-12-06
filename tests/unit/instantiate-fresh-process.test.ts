// Task 0009: the same entry, band and seed give a deep-equal task in a fresh Node process (plan
// criterion). Both fixture generators, the named one included, run in the child unchanged.
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { instantiate } from "../../src/practice/index.ts";
import { practiceFixture, root } from "../helpers/practice-fixtures.ts";

const script = resolve(root, "tests/helpers/instantiate-in-fresh-process.ts");
const seeds = [0, 1, 2, 3, 42, 1234, 99999, 0xffffffff];

// Each case starts a Node process; under a loaded machine that outlasts the 5 s default.
describe("instantiate in a fresh process", { timeout: 30_000 }, () => {
  it.each([
    ["add-choice", "warmup"],
    ["add-choice", "climb"],
    ["pairs-choice", "warmup"],
    ["pairs-choice", "climb"],
    ["swap-multi", "warmup"],
    ["swap-multi", "climb"],
  ] as const)("matches this process for %s, band %s", (fixture, band) => {
    const run = spawnSync(process.execPath, [script, fixture, band, ...seeds.map(String)], {
      cwd: root,
      encoding: "utf8",
      timeout: 30_000,
    });
    expect(run.error, "the child process did not finish").toBeUndefined();
    expect(run.status, run.stderr).toBe(0);
    const entry = practiceFixture(fixture);
    expect(JSON.parse(run.stdout)).toEqual(seeds.map((seed) => instantiate(entry, band, seed)));
  });
});
