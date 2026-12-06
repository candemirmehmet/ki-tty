// Task 0008, review state (plan 0001 decision D7): a normal build keeps draft modules, a release
// build leaves them out and fails when nothing is left.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { compile, filesIn, fixtures, readJson, root, runCli, srcWith, tempDir } from "./helpers.ts";
import type { ManifestLine } from "./helpers.ts";

describe("release", () => {
  it("--release leaves out the draft module, its lines and its manifest entries", () => {
    const result = compile(join(fixtures, "good"), { release: true });
    expect(result.ok).toBe(true);
    expect(filesIn(result.out)).toEqual([
      "fixture-good.de.json",
      "fixture-good.structure.json",
      "fixture-good.tr.json",
      "modules.json",
      "review",
      "ui.de.json",
      "ui.structure.json",
      "ui.tr.json",
      "voice-manifest.json",
    ]);
    expect(filesIn(join(result.out, "review"))).toEqual(["fixture-good.md", "ui.md"]);
    expect(readJson(result.out, "modules.json")).toEqual({
      release: true,
      modules: [
        { id: "fixture-good", review: "approved" },
        { id: "ui", review: "approved" },
      ],
    });
    const { lines } = readJson(result.out, "voice-manifest.json") as { lines: ManifestLine[] };
    expect(lines.some((l) => l.id.startsWith("fixture-draft."))).toBe(false);
  });

  it("fails with a plain message when no approved module is left", () => {
    const result = compile(srcWith("good/fixture-draft.yaml"), { release: true });
    expect(result.ok).toBe(false);
    expect(result.diagnostics.map((d) => d.message).join("\n")).toMatch(/no approved module/i);
    const cli = runCli("--release", "--src", srcWith("good/fixture-draft.yaml"), "--out", join(tempDir(), "out"));
    expect(cli.status).not.toBe(0);
    expect(cli.stderr).toMatch(/no approved module/i);
  });

  it("npm run build and build:release compile and build through tools/content/build.ts", () => {
    // build.ts compiles like npm run content, then builds from exactly that folder (buildSite).
    const { scripts } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { scripts: Record<string, string> };
    expect(scripts.build).toBe("npm run typecheck && node tools/content/build.ts");
    expect(scripts["build:release"]).toBe("npm run typecheck && node tools/content/build.ts --release");
  });
});
