// Task 0006: the MULTI and CHOICE checkers, the why step built on CHOICE, and the one registry that
// finds a checker by name. Each checker is a pure function of her answer and the step's parameters;
// its result is right, an expected slip (by index) or gentle, never "wrong".
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CheckerError,
  checkChoice,
  checkerFor,
  checkers,
  checkMulti,
  checkWhy,
  whyOptionsView,
} from "../../src/engine/checkers/index.ts";
import type { CheckParams, CheckResult, WhyStep } from "../../src/engine/checkers/index.ts";
import type { ExpectedSlip, Line } from "../../src/schemas/story.ts";

// Test lines are labels, not child-facing text.
function line(label: string): Line {
  return { de: label, tr: label };
}

function errorOf(run: () => unknown): CheckerError {
  try {
    run();
  } catch (error) {
    if (error instanceof CheckerError) return error;
    throw error;
  }
  throw new Error("expected a CheckerError");
}

const multiSlips: ExpectedSlip[] = [
  { answer: ["a"], reaction: line("only a") },
  { answer: ["a", "b", "d"], reaction: line("also d") },
];
const multi: CheckParams = { check: { type: "MULTI", correct: ["a", "b"] }, expectedSlips: multiSlips };

const choiceSlips: ExpectedSlip[] = [
  { answer: "c", reaction: line("c slip") },
  { answer: "d", reaction: line("d slip") },
];
const choice: CheckParams = { check: { type: "CHOICE", correct: "b" }, expectedSlips: choiceSlips };

describe("MULTI", () => {
  it("is right exactly when her set equals the expected set", () => {
    expect(checkMulti(["a", "b"], multi)).toEqual({ kind: "right" });
  });

  it("ignores order and repeats", () => {
    expect(checkMulti(["b", "a"], multi)).toEqual({ kind: "right" });
    expect(checkMulti(["b", "a", "b", "a"], multi)).toEqual({ kind: "right" });
  });

  it("is not right for a subset or a superset", () => {
    expect(checkMulti(["b"], multi)).toEqual({ kind: "gentle" });
    expect(checkMulti(["a", "b", "c"], multi)).toEqual({ kind: "gentle" });
  });

  it("returns the slip's index when her set equals an expected slip's answer", () => {
    expect(checkMulti(["a"], multi)).toEqual({ kind: "slip", slip: 0 });
    expect(checkMulti(["d", "b", "a", "d"], multi)).toEqual({ kind: "slip", slip: 1 });
  });

  it("is gentle for anything else, the empty set included", () => {
    expect(checkMulti(["c"], multi)).toEqual({ kind: "gentle" });
    expect(checkMulti([], multi)).toEqual({ kind: "gentle" });
  });

  it("is gentle when the step has no expected slips", () => {
    expect(checkMulti(["a"], { check: multi.check })).toEqual({ kind: "gentle" });
  });

  it("reads expected duplicates in the data as one id", () => {
    expect(checkMulti(["a", "b"], { check: { type: "MULTI", correct: ["a", "b", "a"] } })).toEqual({ kind: "right" });
  });

  it("refuses a single id as her answer", () => {
    expect(errorOf(() => checkMulti("a", multi)).kind).toBe("answer-shape");
  });

  it("refuses a step whose check is not MULTI", () => {
    const error = errorOf(() => checkMulti(["b"], choice));
    expect(error.kind).toBe("check-type");
    expect(error.message).toContain("CHOICE");
  });
});

describe("CHOICE", () => {
  it("is right exactly for the one correct id", () => {
    expect(checkChoice("b", choice)).toEqual({ kind: "right" });
  });

  it("returns the slip's index when her id equals an expected slip's answer", () => {
    expect(checkChoice("c", choice)).toEqual({ kind: "slip", slip: 0 });
    expect(checkChoice("d", choice)).toEqual({ kind: "slip", slip: 1 });
  });

  it("is gentle for any other id", () => {
    expect(checkChoice("a", choice)).toEqual({ kind: "gentle" });
    expect(checkChoice("a", { check: choice.check })).toEqual({ kind: "gentle" });
  });

  it("refuses a list as her answer", () => {
    expect(errorOf(() => checkChoice(["b"], choice)).kind).toBe("answer-shape");
  });

  it("refuses a step whose check is not CHOICE", () => {
    const error = errorOf(() => checkChoice("a", multi));
    expect(error.kind).toBe("check-type");
    expect(error.message).toContain("MULTI");
  });
});

describe("the result type", () => {
  it("has right, slip and gentle, and no wrong", () => {
    const kinds = (result: CheckResult): string => {
      switch (result.kind) {
        case "right":
        case "slip":
        case "gentle":
          return result.kind;
        default: {
          // A fourth member such as "wrong" would make this assignment a type error.
          const none: never = result;
          return none;
        }
      }
    };
    const seen = new Set([checkMulti(["a", "b"], multi), checkMulti(["a"], multi), checkMulti(["c"], multi)].map(kinds));
    expect([...seen].sort()).toEqual(["gentle", "right", "slip"]);
  });
});

const why: WhyStep = {
  kind: "why",
  widget: "select-cards",
  prompt: line("why prompt"),
  options: [
    { id: "w1", text: line("w1 text"), correct: false, misconception: "m1", reaction: line("w1 reaction") },
    { id: "w2", text: line("w2 text"), correct: true, reaction: line("w2 reaction") },
    { id: "w3", text: line("w3 text"), correct: false },
  ],
  rightReaction: line("right reaction"),
  gentleReaction: line("gentle reaction"),
};

describe("the why step", () => {
  it("is right for the correct option and returns that option's reaction", () => {
    expect(checkWhy("w2", why)).toEqual({ result: { kind: "right" }, reaction: line("w2 reaction") });
  });

  it("is gentle for another option and returns the chosen option's reaction", () => {
    expect(checkWhy("w1", why)).toEqual({ result: { kind: "gentle" }, reaction: line("w1 reaction") });
  });

  it("falls back to the step's gentle reaction when the chosen option has none", () => {
    expect(checkWhy("w3", why)).toEqual({ result: { kind: "gentle" }, reaction: line("gentle reaction") });
  });

  it("falls back to the step's right reaction when the correct option has none", () => {
    const plain: WhyStep = {
      ...why,
      options: why.options.map(({ reaction, ...option }) => (option.correct ? option : { ...option, reaction })),
    };
    expect(checkWhy("w2", plain)).toEqual({ result: { kind: "right" }, reaction: line("right reaction") });
  });

  it("refuses an id that is not one of the options, naming it", () => {
    const error = errorOf(() => checkWhy("w9", why));
    expect(error.kind).toBe("unknown-option");
    expect(error.message).toContain("w9");
  });

  it("hands the UI a view of the options without the correct mark", () => {
    const view = whyOptionsView(why.options);
    expect(view).toEqual([
      { id: "w1", text: line("w1 text") },
      { id: "w2", text: line("w2 text") },
      { id: "w3", text: line("w3 text") },
    ]);
    for (const option of view) {
      expect(Object.keys(option).sort()).toEqual(["id", "text"]);
      expect(option).not.toHaveProperty("correct");
    }
  });

  it("keeps the order it is given, so the runner's seeded shuffle decides it", () => {
    const reversed = [...why.options].reverse();
    expect(whyOptionsView(reversed).map((o) => o.id)).toEqual(["w3", "w2", "w1"]);
  });
});

describe("the registry", () => {
  it("maps MULTI and CHOICE to their checkers", () => {
    expect(checkerFor("MULTI")).toBe(checkMulti);
    expect(checkerFor("CHOICE")).toBe(checkChoice);
    expect(Object.keys(checkers).sort()).toEqual(["CHOICE", "MULTI"]);
  });

  it("finds the checker a step names by its check type", () => {
    expect(checkerFor(multi.check.type)(["a"], multi)).toEqual({ kind: "slip", slip: 0 });
  });

  it("an unknown name is an error naming it", () => {
    const error = errorOf(() => checkerFor("NUM"));
    expect(error.kind).toBe("unknown-checker");
    expect(error.message).toContain("NUM");
    expect(errorOf(() => checkerFor("no-such")).message).toContain("no-such");
  });

  it("does not take a name from the object prototype as a checker", () => {
    expect(errorOf(() => checkerFor("toString")).kind).toBe("unknown-checker");
    expect(errorOf(() => checkerFor("__proto__")).kind).toBe("unknown-checker");
  });
});

describe("pure functions", () => {
  it("leave her answer and the step's parameters unchanged", () => {
    const answer = ["d", "b", "a"];
    const params = structuredClone(multi);
    const step = structuredClone(why);
    checkMulti(answer, params);
    checkWhy("w1", step);
    whyOptionsView(step.options);
    expect(answer).toEqual(["d", "b", "a"]);
    expect(params).toEqual(multi);
    expect(step).toEqual(why);
  });
});

describe("import boundaries of src/engine/checkers/", () => {
  const dir = resolve(import.meta.dirname, "../../src/engine/checkers");
  const files = readdirSync(dir).filter((name) => /\.tsx?$/.test(name));

  it("imports only its own files and types from src/schemas/story.ts; no React", () => {
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((name) => name.endsWith(".tsx"))).toEqual([]);
    for (const name of files) {
      const source = readFileSync(join(dir, name), "utf8");
      const imports = [...source.matchAll(/^\s*(import|export)\b([^;]*?)\bfrom\s+["']([^"']+)["']|^\s*import\s+["']([^"']+)["']/gm)];
      for (const match of imports) {
        const specifier = match[3] ?? match[4] ?? "";
        const clause = match[2] ?? "";
        if (specifier === "../../schemas/story.ts") {
          expect(/^\s*type\b/.test(clause), `${name} imports values from ${specifier}`).toBe(true);
        } else {
          expect(specifier, `${name} imports ${specifier}`).toMatch(/^\.\/[\w.-]+\.ts$/);
        }
      }
    }
  });
});
