// Task 0010 (plan 0001 section 4): a generator whose constraints cannot be met, or a verified set
// with one wrong entry, makes `npm run content` exit non-zero naming the entry, within a test timeout,
// instead of looping or passing.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { MAX_DRAW_ATTEMPTS } from "../../src/practice/index.ts";
import type { SetEntry } from "../../src/schemas/story.ts";
import { compile, root, runCli, srcFrom, tempDir } from "./helpers.ts";

describe("an unmeetable generator", () => {
  it("stops npm run content with the entry, the band, the seed and the constraint", () => {
    const out = join(tempDir(), "out");
    const result = runCli("--src", srcFrom({ "compiler/cases/unmeetable-choice.yaml": [] }), "--out", out);
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(
      new RegExp(`error in .*unmeetable-choice\\.yaml, entry unmeetable-choice\\.gen, band warmup, seed \\d+, .*no draw met the constraints in ${MAX_DRAW_ATTEMPTS} attempts; rejections: "a > 20" ${MAX_DRAW_ATTEMPTS}`),
    );
    // One error for the band, not one per seed.
    expect(result.stderr.match(/no draw met/g)).toHaveLength(1);
    expect(existsSync(out)).toBe(false);
  }, 20_000);
});

describe("a verified set with one wrong entry", () => {
  function src(): string {
    const dir = srcFrom({ "compiler/cases/set-choice.yaml": [["set: toy-good", "set: toy-broken"]] });
    mkdirSync(join(dirname(dir), "sets"));
    copyFileSync(join(root, "content/fixtures/sets/toy-broken.json"), join(dirname(dir), "sets/toy-broken.json"));
    return dir;
  }

  it("fails the compile naming the set, its wrong entry and the practice entry", () => {
    const toySumIsTen = (entry: SetEntry) => Array.isArray(entry) && entry.reduce((s, n) => s + n, 0) === 10;
    const result = compile(src(), { verifiers: { "toy-sum-is-ten": toySumIsTen } });
    expect(result.ok).toBe(false);
    expect(result.diagnostics.find((d) => d.kind === "error")?.message).toMatch(/toy-broken: entry \[3,6\] \(index 2/);
  }, 20_000);

  it("makes npm run content exit non-zero naming the set (no shipped verifier knows it)", () => {
    const result = runCli("--src", src(), "--out", join(tempDir(), "out"));
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/entry set-choice\.gen, field params\.pair\.set: Set toy-broken names the verifier toy-sum-is-ten/);
  }, 20_000);
});
