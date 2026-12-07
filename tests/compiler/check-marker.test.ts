// Task 0008 (plan criterion): "[CHECK]" never reaches compiled data; `nativeCheck` replaces it
// (`de`, `tr` or `both` since task 0023).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { formatDiagnostic } from "../../tools/content/compiler.ts";
import { compile, fixtures, srcWith } from "./helpers.ts";

describe('"[CHECK]"', () => {
  it("in any text is an error naming the line and pointing to nativeCheck with its three values", () => {
    const result = compile(srcWith("cases/check-marker.yaml"));
    expect(result.ok).toBe(false);
    const errors = result.diagnostics.filter((d) => d.kind === "error");
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ code: "CHECK_MARK", entryId: "check-marker.opener", field: "steps.0.lines.0.tr" });
    expect(formatDiagnostic(errors[0]!)).toMatch(
      /^error CHECK_MARK in .*check-marker\.yaml, entry check-marker\.opener, field steps\.0\.lines\.0\.tr: /,
    );
    expect(errors[0]?.message).toMatch(/check-marker\.opener\.steps\.0\.lines\.0/);
    expect(errors[0]?.message).toMatch(/nativeCheck: de, tr or both/);
    expect(existsSync(result.out)).toBe(false);
  });

  it("appears in no output file, while nativeCheck is kept", () => {
    const result = compile(join(fixtures, "good"));
    expect(result.ok).toBe(true);
    // Every file, the review sheets in review/ included (task 0011).
    const files = readdirSync(result.out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile());
    expect(files.map((e) => e.name)).toContain("fixture-good.md");
    for (const file of files) expect(readFileSync(join(file.parentPath, file.name), "utf8")).not.toContain("[CHECK]");
    expect(readFileSync(join(result.out, "fixture-good.structure.json"), "utf8")).toContain('"nativeCheck": "tr"');
  });
});
