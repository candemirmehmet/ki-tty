// Task 0008: content checks live in one list, each with a code, a kind and a function over a
// module's tasks and lines. The real checks come with tasks 0012 and 0013; a stub proves the frame.
import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checks } from "../../tools/content/checks.ts";
import type { CheckInput, ContentCheck } from "../../tools/content/checks.ts";
import { formatDiagnostic } from "../../tools/content/compiler.ts";
import { compile, srcWith } from "./helpers.ts";

function stub(kind: "error" | "warning", seen: CheckInput[] = []): ContentCheck {
  return {
    code: kind === "error" ? "STUB_ERROR" : "STUB_WARNING",
    kind,
    run(input) {
      seen.push(input);
      return input.lines
        .filter((l) => l.line.de.includes("Probeblase"))
        .map((l) => ({ entryId: l.entryId, field: l.field, message: `stub found ${l.id}` }));
    },
  };
}

describe("check registry", () => {
  it("every shipped check has a unique code, a kind and a function", () => {
    expect(Array.isArray(checks)).toBe(true);
    const codes = checks.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const check of checks) {
      expect(check.code).toMatch(/^[A-Z][A-Z_]*$/);
      expect(["error", "warning"]).toContain(check.kind);
      expect(typeof check.run).toBe("function");
    }
  });

  it("a check sees the module's tasks, with kind stripped, and its lines", () => {
    const seen: CheckInput[] = [];
    compile(srcWith("good/fixture-good.yaml"), { checks: [stub("warning", seen)] });
    expect(seen).toHaveLength(1);
    const [input] = seen;
    expect(input?.module.id).toBe("fixture-good");
    expect(input?.tasks.map((t) => t.id)).toEqual(["fixture-good.opener", "fixture-good.swap"]);
    for (const task of input?.tasks ?? []) expect("kind" in task).toBe(false);
    expect(input?.practice.map((p) => p.id)).toEqual(["fixture-good.pairs"]);
    expect(input?.lines.find((l) => l.id === "fixture-good.swap.card")).toMatchObject({
      entryId: "fixture-good.swap",
      field: "card",
      line: { de: "Probekarte 3 + 4", sayDe: "Probekarte drei plus vier" },
    });
  });

  it("an error prints code, file, entry id, field and message, and stops the build", () => {
    const result = compile(srcWith("good/fixture-good.yaml"), { checks: [stub("error")] });
    expect(result.ok).toBe(false);
    const found = result.diagnostics.filter((d) => d.code === "STUB_ERROR");
    expect(found.map((d) => d.field)).toEqual(["bubble", "bubble"]);
    expect(formatDiagnostic(found[0]!)).toMatch(
      /^error STUB_ERROR in .*fixture-good\.yaml, entry fixture-good\.opener, field bubble: stub found fixture-good\.opener\.bubble$/,
    );
    expect(existsSync(result.out)).toBe(false);
  });

  it("a warning prints and does not stop the build", () => {
    const result = compile(srcWith("good/fixture-good.yaml"), { checks: [stub("warning")] });
    expect(result.ok).toBe(true);
    const found = result.diagnostics.filter((d) => d.code === "STUB_WARNING");
    expect(found).toHaveLength(2);
    expect(formatDiagnostic(found[0]!)).toMatch(/^warning STUB_WARNING in /);
    expect(readdirSync(result.out)).toContain("fixture-good.structure.json");
  });
});
