// Task 0010: `npm run content -- --show <generator> --band <band> --seed <n>` prints one item in
// German and Turkish (card, spoken lines, answer, slips) and writes nothing.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { instantiate } from "../../src/practice/index.ts";
import { Module } from "../../src/schemas/story.ts";
import { readYamlFile } from "../../tools/content/yaml.ts";
import { root, runCli, tempDir } from "./helpers.ts";

const SRC = "content/fixtures/practice";

function show(...args: string[]) {
  return runCli("--src", SRC, ...args);
}

// Each case starts several Node processes, each compiling with its test draws. Every run is kept
// (task 0027): the command line is the subject, and no two runs are the same but the repeat in the first test.
describe("--show", { timeout: 60_000 }, () => {
  it("prints the item of a fixture generator in both languages, the same text every time", () => {
    const out = join(tempDir(), "out");
    const first = show("--out", out, "--show", "fixture-pairs", "--band", "warmup", "--seed", "1");
    expect(first.status).toBe(0);
    const second = show("--out", out, "--show", "fixture-pairs", "--band", "warmup", "--seed", "1");
    expect(second.status).toBe(0);
    expect(second.stdout).toBe(first.stdout);
    // --show writes nothing, and says that --out is not used.
    expect(existsSync(out)).toBe(false);
    expect(first.stderr).toMatch(/--show writes nothing/);

    const [entry] = Module.parse(readYamlFile(join(root, SRC, "pairs-choice.yaml"))).entries;
    if (entry?.kind !== "practice") throw new Error("no practice entry");
    const item = instantiate(entry, "warmup", 1);
    const { first: a, second: b } = item.params as { first: number; second: number };
    const text = first.stdout;
    expect(text).toMatch(/^fixture\.pairs-choice, band warmup, seed 1 \(.*pairs-choice\.yaml\)\n/);
    expect(text).toContain(`answer: ${Math.abs(a - b)}\n`);
    expect(text).toContain(`slips: ${a + b} (first + second)\n`);
    expect(text).toMatch(/\nde\n[\s\S]*\ntr\n/);
    expect(text).toContain(`  card: Probekarte ${a} und ${b}\n`);
    expect(text).toContain(`  card: Deneme kartı ${a} ve ${b}\n`);
    for (const spoken of ["bubble: Probeblase Abstand", "steps.0.lines.0: Probebehauptung", "hints.1: Deneme resim ipucu", "steps.2.prompt: Probefrage Warum"]) {
      expect(text).toContain(`  ${spoken}`);
    }
  });

  it("finds an entry by its id too, and a different seed gives a different item", () => {
    const one = show("--show", "fixture.add-choice", "--band", "climb", "--seed", "7");
    expect(one.status).toBe(0);
    expect(one.stdout).toMatch(/^fixture\.add-choice, band climb, seed 7 /);
    expect(show("--show", "fixture.add-choice", "--band", "climb", "--seed", "8").stdout).not.toBe(one.stdout);
  });

  it("refuses an unknown generator, a band the entry lacks, and a bad band or seed", () => {
    const unknown = show("--show", "nope", "--band", "warmup", "--seed", "1");
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toMatch(/no practice entry or generator named nope/);
    expect(show("--show", "fixture-pairs", "--band", "steep", "--seed", "1").stderr).toMatch(/has no band steep/);
    expect(show("--show", "fixture-pairs", "--band", "hill", "--seed", "1").status).toBe(2);
    expect(show("--show", "fixture-pairs", "--band", "warmup", "--seed", "-1").status).toBe(2);
    expect(show("--show", "fixture-pairs", "--seed", "1").status).toBe(2);
    expect(show("--band", "warmup").status).toBe(2);
  });
});
