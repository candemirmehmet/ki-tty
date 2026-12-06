// Task 0004: draw(entry, band, seed) gives parameter values and derived values from a level band,
// with constraints and a rejection cap (docs/content/schema.md section 4, ADR-0022).
import { describe, expect, it } from "vitest";
import { draw, loadSet, MAX_DRAW_ATTEMPTS, PracticeError } from "../../src/practice/index.ts";
import type { PracticeEntry } from "../../src/schemas/story.ts";
import { drawFixture, setFixture, toySumIsTen } from "../helpers/practice-fixtures.ts";

const good = drawFixture("draw-good");
const unmeetable = drawFixture("draw-unmeetable");
const fraction = drawFixture("draw-fraction");

function errorOf(run: () => unknown): PracticeError {
  try {
    run();
  } catch (error) {
    if (error instanceof PracticeError) return error;
    throw error;
  }
  throw new Error("expected a PracticeError");
}

describe("draw", () => {
  it("returns parameter values and derived values", () => {
    const result = draw(good, "warmup", 1);
    expect(Object.keys(result.params).sort()).toEqual(["a", "b", "op"]);
    expect(Object.keys(result.derived).sort()).toEqual(["gap", "keeps", "sum"]);
    const { a, b, op } = result.params;
    if (typeof a !== "number" || typeof b !== "number") throw new Error("a and b are numbers");
    expect(result.derived.sum).toBe(a + b);
    expect(result.derived.gap).toBe(Math.abs(a - b));
    expect(result.derived.keeps).toBe(op === "plus" || op === "times");
  });

  it("gives the same values for the same entry, band and seed", () => {
    for (const seed of [0, 1, 2, 1234, 0xffffffff]) {
      expect(draw(good, "climb", seed)).toEqual(draw(good, "climb", seed));
    }
  });

  it("gives different values across seeds", () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 50; seed++) seen.add(JSON.stringify(draw(good, "warmup", seed).params));
    expect(seen.size).toBeGreaterThan(10);
  });

  it("uses the asked band's ranges", () => {
    for (let seed = 0; seed < 200; seed++) {
      const { a } = draw(good, "steep", seed).params;
      expect(a).toBeGreaterThanOrEqual(10);
    }
  });

  it("refuses a band the entry does not have, naming the entry and the band", () => {
    const error = errorOf(() => draw(good, "summit", 1));
    expect(error.kind).toBe("missing-band");
    expect(error.message).toContain("fixture.draw-good");
    expect(error.message).toContain("summit");
  });

  it("refuses a seed that is not a 32-bit whole number", () => {
    expect(errorOf(() => draw(good, "warmup", -1)).kind).toBe("seed");
    expect(errorOf(() => draw(good, "warmup", 0.5)).kind).toBe("seed");
  });
});

describe("rejection cap", () => {
  it("is a named constant", () => {
    expect(Number.isInteger(MAX_DRAW_ATTEMPTS)).toBe(true);
    expect(MAX_DRAW_ATTEMPTS).toBeGreaterThan(0);
  });

  it("stops on constraints that cannot be met, naming the generator, the band and the constraint", () => {
    const error = errorOf(() => draw(unmeetable, "warmup", 1));
    expect(error.kind).toBe("rejection-cap");
    expect(error.entryId).toBe("fixture.draw-unmeetable");
    expect(error.band).toBe("warmup");
    // "a != b" rejects about one draw in eleven; "a > 20" rejects every other one.
    expect(error.constraint).toBe("a > 20");
    expect(error.message).toContain("fixture.draw-unmeetable");
    expect(error.message).toContain("warmup");
    expect(error.message).toContain("a > 20");
    expect(error.message).toContain(String(MAX_DRAW_ATTEMPTS));
  });

  it("lists every constraint's rejection count, worst first", () => {
    // Band a is 2 to 12: "a < 5" rejects a = 5 to 12, "a > 20" rejects the rest.
    const entry: PracticeEntry = { ...unmeetable, constraints: ["a < 5", "a > 20"] };
    const error = errorOf(() => draw(entry, "warmup", 1));
    const rejections = error.rejections ?? [];
    expect(rejections.map((r) => r.constraint)).toEqual(["a < 5", "a > 20"]);
    expect(rejections[0]?.count).toBeGreaterThan(rejections[1]?.count ?? Infinity);
    expect(rejections[1]?.count).toBeGreaterThan(0);
    expect(rejections.reduce((sum, r) => sum + r.count, 0)).toBe(MAX_DRAW_ATTEMPTS);
    for (const { constraint, count } of rejections) expect(error.message).toContain(`"${constraint}" ${count}`);
    expect(error.message.indexOf('"a < 5"')).toBeLessThan(error.message.indexOf('"a > 20"'));
  });

  it("lists a constraint that rejected nothing with 0", () => {
    const error = errorOf(() => draw(unmeetable, "warmup", 1));
    expect(error.rejections?.map((r) => r.constraint)).toEqual(["a > 20", "a != b"]);
  });

  it("pins a constraint that rejected nothing with 0", () => {
    // `a >= 0` never fails; `a > 100` fails every draw of the band.
    const entry: PracticeEntry = { ...unmeetable, constraints: ["a >= 0", "a > 100"] };
    expect(errorOf(() => draw(entry, "warmup", 1)).rejections).toEqual([
      { constraint: "a > 100", count: MAX_DRAW_ATTEMPTS },
      { constraint: "a >= 0", count: 0 },
    ]);
  });

  it("names the constraint that rejected most draws, wherever it is in the list", () => {
    const entry: PracticeEntry = { ...unmeetable, constraints: ["a > 20", "a != b"] };
    expect(errorOf(() => draw(entry, "warmup", 5)).constraint).toBe("a > 20");
  });
});

describe("extra rejection tests (task 0009)", () => {
  it("rejects a draw an extra test rejects and draws again, after the constraints and the derived values", () => {
    const seen: number[] = [];
    const result = draw(good, "warmup", 3, {
      rejectionTests: [
        {
          name: "sum is even",
          rejects: (d) => {
            seen.push(Number(d.derived.sum));
            return Number(d.derived.sum) % 2 === 1;
          },
        },
      ],
    });
    expect(Number(result.derived.sum) % 2).toBe(0);
    expect(seen.length).toBeGreaterThan(0);
  });

  it("counts an extra test's rejections toward the cap and lists them with the constraints", () => {
    const error = errorOf(() => draw(good, "warmup", 1, { rejectionTests: [{ name: "never", rejects: () => true }] }));
    expect(error.kind).toBe("rejection-cap");
    const counts = error.rejections ?? [];
    expect(counts.map((r) => r.constraint)).toContain("never");
    expect(counts.map((r) => r.constraint).slice(0, 1)).toEqual(["never"]);
    expect(counts.reduce((sum, r) => sum + r.count, 0)).toBe(MAX_DRAW_ATTEMPTS);
    expect(error.message).toContain('"never"');
  });

  it("asks a later extra test only when the earlier ones pass", () => {
    let asked = 0;
    const error = errorOf(() =>
      draw(good, "warmup", 1, {
        rejectionTests: [
          { name: "first", rejects: () => true },
          { name: "second", rejects: () => (asked++, false) },
        ],
      }),
    );
    expect(asked).toBe(0);
    expect(error.rejections?.find((r) => r.constraint === "second")).toEqual({ constraint: "second", count: 0 });
  });
});

describe("expressions", () => {
  it("refuses a constraint that does not parse, naming the entry and the expression", () => {
    const entry: PracticeEntry = { ...good, constraints: ["a !="] };
    const error = errorOf(() => draw(entry, "warmup", 1));
    expect(error.kind).toBe("expression");
    expect(error.message).toContain("fixture.draw-good");
    expect(error.message).toContain("a !=");
  });

  it("refuses a constraint whose value is a number, not yes or no", () => {
    const entry: PracticeEntry = { ...good, constraints: ["a + b"] };
    const error = errorOf(() => draw(entry, "warmup", 1));
    expect(error.kind).toBe("expression");
    expect(error.message).toContain("a + b");
  });

  it("reports an evaluation error with the entry, the band and the expression", () => {
    const entry: PracticeEntry = { ...good, derive: { bad: "a / (b - b)" } };
    const error = errorOf(() => draw(entry, "warmup", 1));
    expect(error.kind).toBe("expression");
    expect(error.message).toContain("fixture.draw-good");
    expect(error.message).toContain("a / (b - b)");
  });
});

describe("derived values", () => {
  it("refuses a derived value that is not a whole number, naming the entry, the name, the value and the seed", () => {
    const error = errorOf(() => draw(fraction, "warmup", 17));
    expect(error.kind).toBe("derived-not-whole");
    expect(error.entryId).toBe("fixture.draw-fraction");
    expect(error.message).toContain("fixture.draw-fraction");
    expect(error.message).toContain("q");
    expect(error.message).toContain("2.5");
    expect(error.message).toContain("seed 17");
    expect(error.band).toBe("warmup");
    expect(error.message).toContain("band warmup");
  });

  it("accepts whole numbers and yes/no values", () => {
    const entry: PracticeEntry = { ...fraction, derive: { half: "a * b / 2", odd: "a % 2 == 1" } };
    expect(draw(entry, "warmup", 17).derived).toEqual({ half: 5, odd: true });
  });
});

describe("names (task 0010: one rule with the schema)", () => {
  it("refuses a derived value named like a parameter, naming the entry and the name", () => {
    const entry: PracticeEntry = { ...fraction, derive: { a: "b + 1" } };
    const error = errorOf(() => draw(entry, "warmup", 1));
    expect(error.kind).toBe("name");
    expect(error.message).toContain("fixture.draw-fraction");
    expect(error.message).toContain("derived value a");
  });

  it.each(["__proto__", "constructor", "prototype"])("refuses %s as a parameter or derived value name", (name) => {
    const params = { ...fraction.params };
    Object.defineProperty(params, name, { value: { int: "band.a" }, enumerable: true });
    expect(errorOf(() => draw({ ...fraction, params }, "warmup", 1)).kind).toBe("name");
    const derive: Record<string, string> = {};
    Object.defineProperty(derive, name, { value: "a + b", enumerable: true });
    expect(errorOf(() => draw({ ...fraction, derive }, "warmup", 1)).kind).toBe("name");
  });
});

describe("a parameter from a named verified set", () => {
  const sets = { "toy-good": loadSet("toy-good", setFixture("toy-good"), { "toy-sum-is-ten": toySumIsTen }) };
  const entry: PracticeEntry = {
    ...good,
    params: { pair: { set: "toy-good" }, a: { int: "band.a" } },
    constraints: [],
    derive: {},
  };

  it("picks one of the set's entries, the same one for the same seed", () => {
    const entries = (setFixture("toy-good") as { entries: unknown[] }).entries;
    for (let seed = 0; seed < 100; seed++) {
      const result = draw(entry, "warmup", seed, { sets });
      expect(entries).toContainEqual(result.params.pair);
      expect(draw(entry, "warmup", seed, { sets })).toEqual(result);
    }
  });

  it("refuses a set that is not loaded, naming the entry and the set", () => {
    const error = errorOf(() => draw(entry, "warmup", 1));
    expect(error.kind).toBe("unknown-set");
    expect(error.message).toContain("fixture.draw-good");
    expect(error.message).toContain("toy-good");
  });
});
