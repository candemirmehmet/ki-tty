// Task 0013: content checks 8 to 13 (schema.md section 6), each with a fixture pair in
// content/fixtures/checks/, and the structural rules that came with them from gate 3 of tasks 0006
// to 0009: a first answer step without its own bubble or card, expected slips shaped like their
// check, materials as Lines, misconceptions as identifiers, and a practice entry's why options.
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ChannelOption, WhyOption } from "../../src/schemas/story.ts";
import type { Task } from "../../src/schemas/story.ts";
import { checks } from "../../tools/content/checks.ts";
import type { CheckInput } from "../../tools/content/checks.ts";
import { compileFromOnce, compileOnce, readJson, root, runCli, tempDir } from "../compiler/helpers.ts";
import type { LanguageFile } from "../compiler/helpers.ts";

const CODES = ["WEAK_WHY", "SUMMIT_GATE", "TWIN", "META", "CLAIM", "SPOKEN_NUMBER"] as const;
const PAIRS = {
  WEAK_WHY: "weak-why",
  SUMMIT_GATE: "summit-gate",
  TWIN: "twin",
  META: "meta",
  CLAIM: "claim",
  SPOKEN_NUMBER: "spoken-number",
} as const;

const checkDir = (name: string) => join(root, "content/fixtures/checks", name);
const checkFile = (name: string) => `checks/${name}/${name}.yaml`;
const PAIRS_CHOICE = "practice/pairs-choice.yaml";
const ADD_CHOICE = "practice/add-choice.yaml";
const SWAP_MULTI = "practice/swap-multi.yaml";
const GOOD = "compiler/good/fixture-good.yaml";

// No test here changes a compiled folder, so the same source and edits compile once per run of this file.
const compile = compileOnce;
type Result = ReturnType<typeof compile>;
const errorsOf = (result: Result) => result.diagnostics.filter((d) => d.kind === "error");
const found = (result: Result, code: string) => errorsOf(result).filter((d) => d.code === code);
const where = (result: Result, code: string) => found(result, code).map((d) => [d.entryId, d.field, d.band]);
// Fixture-generator entries (pairs-choice) compile outside content/src/ only.
const compileEdited = (files: Parameters<typeof compileFromOnce>[0]) => compileFromOnce(files, { allowFixtureGenerators: true });

describe("registry", () => {
  it("registers the six structure checks, all as errors", () => {
    for (const code of CODES) expect(checks.find((c) => c.code === code)?.kind, code).toBe("error");
  });
});

describe("fixture pairs in content/fixtures/checks/", () => {
  it.each(CODES)("%s: the failing fixture fails with the code, the passing one compiles clean", (code) => {
    const failing = compile(checkDir(`${PAIRS[code]}-fail`));
    expect(failing.ok).toBe(false);
    expect(found(failing, code).length).toBeGreaterThan(0);
    const passing = compile(checkDir(`${PAIRS[code]}-pass`));
    expect(errorsOf(passing)).toEqual([]);
    expect(passing.ok).toBe(true);
  });

  // A new process each on purpose: the exit status and stderr of `npm run content`.
  it.each(CODES)("%s: npm run content exits non-zero on the failing fixture and prints the code, 0 on the passing one", (code) => {
    const failing = runCli("--src", `content/fixtures/checks/${PAIRS[code]}-fail`, "--out", join(tempDir(), "out"));
    expect(failing.status).not.toBe(0);
    expect(failing.stderr).toMatch(new RegExp(`^error ${code} in .*${PAIRS[code]}-fail\\.yaml, entry `, "m"));
    const passing = runCli("--src", `content/fixtures/checks/${PAIRS[code]}-pass`, "--out", join(tempDir(), "out"));
    expect(passing.stderr).toBe("");
    expect(passing.status).toBe(0);
  }, 30_000);
});

describe("WEAK_WHY (check 8)", () => {
  it("above warmup, a wrong reason without a misconception fails, naming the option", () => {
    const result = compile(checkDir("weak-why-fail"));
    expect(where(result, "WEAK_WHY")).toEqual([["weak-why-fail.climb", "steps.0.options.1", undefined]]);
    expect(found(result, "WEAK_WHY")[0]?.message).toMatch(/misconception/);
  });

  it("names both parts when a wrong reason has neither a misconception nor a reaction", () => {
    const result = compileEdited({
      [checkFile("weak-why-fail")]: [['            reaction: { de: "Probereaktion Grösse", tr: "Deneme büyüklük tepkisi" }\n', ""]],
    });
    expect(where(result, "WEAK_WHY")).toEqual([["weak-why-fail.climb", "steps.0.options.1", undefined]]);
    expect(found(result, "WEAK_WHY")[0]?.message).toMatch(/it has no misconception and no reaction$/);
  });

  it("above warmup, a wrong reason without a reaction fails", () => {
    const result = compileEdited({
      [checkFile("weak-why-pass")]: [['            reaction: { de: "Probereaktion Grösse", tr: "Deneme büyüklük tepkisi" }\n', ""]],
    });
    expect(where(result, "WEAK_WHY")).toEqual([["weak-why-pass.climb", "steps.0.options.1", undefined]]);
    expect(found(result, "WEAK_WHY")[0]?.message).toMatch(/reaction/);
  });

  it.each(["steep", "summit"])("fails at %s as well as at climb", (level) => {
    const result = compileEdited({ [checkFile("weak-why-fail")]: [["    level: climb\n", `    level: ${level}\n`]] });
    expect(where(result, "WEAK_WHY")).toEqual([["weak-why-fail.climb", "steps.0.options.1", undefined]]);
  });

  it("covers a practice entry's why step in every band above warmup, from the draw", () => {
    // first-bigger is wrong whenever the second number is bigger.
    const result = compileEdited({ [PAIRS_CHOICE]: [["          misconception: order\n", ""]] });
    expect(where(result, "WEAK_WHY")).toEqual([["fixture.pairs-choice", "steps.2.options.0", "climb"]]);
  });
});

describe("SUMMIT_GATE (check 9)", () => {
  it("fails a summit task whose earlier tasks of its big idea miss all three, naming each", () => {
    const result = compile(checkDir("summit-gate-fail"));
    expect(where(result, "SUMMIT_GATE")).toEqual([["summit-gate-fail.summit", "level", undefined]]);
    const message = found(result, "SUMMIT_GATE")[0]?.message ?? "";
    expect(message).toMatch(/fixture\.gate/);
    expect(message).toMatch(/2 channels/);
    expect(message).toMatch(/away from the screen/);
    expect(message).toMatch(/production: true/);
  });

  it.each([
    ["fewer than three channels", "      - channel: voice", "      - channel: screen", /2 channels/],
    ["none away from the screen", "        awayFromScreen: true", "        awayFromScreen: false", /away from the screen/],
    ["none with production: true", "    production: true", "    production: false", /production: true/],
    ["a task of another big idea does not count", "    id: summit-gate-pass.voice\n    module: summit-gate-pass\n    bigIdea: fixture.gate", "    id: summit-gate-pass.voice\n    module: summit-gate-pass\n    bigIdea: fixture.other", /2 channels/],
  ])("fails with %s", (_name, from, to, message) => {
    const result = compileEdited({ [checkFile("summit-gate-pass")]: [[from, to]] });
    expect(where(result, "SUMMIT_GATE")).toEqual([["summit-gate-pass.summit", "level", undefined]]);
    expect(found(result, "SUMMIT_GATE")[0]?.message).toMatch(message);
  });

  it("does not count tasks that come after the summit task", () => {
    // The first task becomes the summit; the three channels, the away one and production all follow it.
    const result = compileEdited({
      [checkFile("summit-gate-pass")]: [
        ["    level: warmup\n", "    level: summit\n"],
        ["    id: summit-gate-pass.summit\n    module: summit-gate-pass\n    bigIdea: fixture.gate\n    level: summit\n", "    id: summit-gate-pass.summit\n    module: summit-gate-pass\n    bigIdea: fixture.gate\n    level: warmup\n"],
      ],
    });
    expect(where(result, "SUMMIT_GATE")).toEqual([["summit-gate-pass.screen", "level", undefined]]);
    expect(found(result, "SUMMIT_GATE")[0]?.message).toMatch(/use 0 channels \(none\), not 3/);
  });

  it("treats a practice entry with a summit band as a summit task", () => {
    const result = compileEdited({
      [ADD_CHOICE]: [["      climb: { a: [2, 20], b: [2, 20] }\n", "      climb: { a: [2, 20], b: [2, 20] }\n      summit: { a: [2, 20], b: [2, 20] }\n"]],
    });
    expect(where(result, "SUMMIT_GATE")).toEqual([["fixture.add-choice", "bands.summit", undefined]]);
  });
});

describe("TWIN (check 10)", () => {
  it("fails an away option without a twin, naming the option", () => {
    expect(where(compile(checkDir("twin-fail")), "TWIN")).toEqual([["twin-fail.away", "channels.1.twin", undefined]]);
  });

  it("fails a screen twin and passes a seated one", () => {
    const screen = compileEdited({ [checkFile("twin-pass")]: [["twin: silent", "twin: screen"]] });
    expect(where(screen, "TWIN")).toEqual([["twin-pass.away", "channels.1.twin", undefined]]);
    const seated = compileEdited({ [checkFile("twin-pass")]: [["twin: silent", "twin: seated"]] });
    expect(errorsOf(seated)).toEqual([]);
  });

  it("checks a practice entry's channels once, not per band", () => {
    const result = compileEdited({ [ADD_CHOICE]: [["awayFromScreen: false", "awayFromScreen: true"]] });
    expect(where(result, "TWIN")).toEqual([["fixture.add-choice", "channels.0.twin", undefined]]);
  });

  it("a twin cannot have a different checker: a channel option has no checker of its own (holds by construction)", () => {
    // The away option and its twin are options of one task, and a task's steps hold its checkers,
    // so both are answered by the same check. A channel option with a checker is refused.
    const option = { channel: "body", awayFromScreen: true, safety: "none", twin: "seated", prompt: { de: "a", tr: "b" } };
    expect(ChannelOption.safeParse(option).success).toBe(true);
    expect(ChannelOption.safeParse({ ...option, checker: "CHOICE" }).success).toBe(false);
    expect(ChannelOption.safeParse({ ...option, check: { type: "CHOICE", correct: "a" } }).success).toBe(false);
    expect(Object.keys(ChannelOption.shape).filter((key) => /check/i.test(key))).toEqual([]);
  });
});

describe("META (check 11)", () => {
  it("fails a list of meta moments with the code, not only a schema message", () => {
    const result = compile(checkDir("meta-fail"));
    expect(where(result, "META")).toEqual([["meta-fail.two", "metaMoment", undefined]]);
  });

  it("fails a second metaMoment field, which the YAML reader refuses as a duplicate key", () => {
    const result = compileEdited({ [checkFile("meta-pass")]: [["    metaMoment: compare\n", "    metaMoment: compare\n    metaMoment: tool-pick\n"]] });
    expect(where(result, "META")).toEqual([["meta-pass.one", "metaMoment", undefined]]);
  });

  it("fails a second meta field under another name", () => {
    const result = compileEdited({ [checkFile("meta-pass")]: [["    metaMoment: compare\n", "    metaMoment: compare\n    metaMoments: [steepness]\n"]] });
    expect(where(result, "META")).toEqual([["meta-pass.one", "metaMoments", undefined]]);
  });

  it("leaves another key starting with meta to the schema's unknown-key error", () => {
    const result = compileEdited({ [checkFile("meta-pass")]: [["    metaMoment: compare\n", "    metaMoment: compare\n    metadata: x\n"]] });
    expect(found(result, "META")).toEqual([]);
    expect(errorsOf(result).some((d) => d.entryId === "meta-pass.one" && /metadata/.test(d.message))).toBe(true);
  });

  it("covers practice entries", () => {
    const result = compileEdited({ [ADD_CHOICE]: [["metaMoment: none", "metaMoment: [compare, steepness]"]] });
    expect(where(result, "META")).toEqual([["fixture.add-choice", "metaMoment", undefined]]);
  });

  it("catches a hand-edited task object that skipped the schema", () => {
    const meta = checks.find((c) => c.code === "META");
    const tasks = [
      { id: "hand.edited", metaMoment: ["compare", "steepness"], steps: [] },
      { id: "hand.both", metaMoment: "both", steps: [] },
      { id: "hand.one", metaMoment: "compare", steps: [] },
    ] as unknown as Task[];
    const input = { file: "hand.json", module: { id: "hand", review: "draft", entries: [] }, tasks, practice: [], lines: [] } as CheckInput;
    expect(meta?.run(input).map((f) => [f.entryId, f.field])).toEqual([["hand.edited", "metaMoment"], ["hand.both", "metaMoment"]]);
  });

  it("skips an entry that is not a map in the source scan and still checks the others", () => {
    const meta = checks.find((c) => c.code === "META");
    const text = "id: hand\nreview: draft\nentries:\n  - just a word\n  - [a, list]\n  - id: hand.two\n    metaMoment: [compare, steepness]\n";
    expect(meta?.source?.({ file: "hand.yaml", text }).map((f) => [f.entryId, f.field])).toEqual([["hand.two", "metaMoment"]]);
  });
});

describe("CLAIM (check 12)", () => {
  const sceneClaim =
    '    steps:\n      - kind: scene\n        lines:\n          - { de: "Probebehauptung", tr: "Deneme iddiası", claim: true }\n      - kind: decide\n';

  it("fails a task where KI-tty is deliberately wrong without a claim line, naming the step", () => {
    expect(where(compile(checkDir("claim-fail")), "CLAIM")).toEqual([["claim-fail.wrong", "steps.0.kittyWrong", undefined]]);
  });

  it("passes a claim line in an earlier step", () => {
    const result = compileEdited({ [checkFile("claim-fail")]: [["    steps:\n      - kind: decide\n", sceneClaim]] });
    expect(errorsOf(result)).toEqual([]);
  });

  it("passes a claim line in a later step's own bubble", () => {
    const result = compileEdited({
      [checkFile("claim-fail")]: [
        [
          "    steps:\n      - kind: decide\n",
          '    steps:\n      - kind: scene\n        lines:\n          - { de: "Probeszene", tr: "Deneme sahnesi" }\n      - kind: decide\n        bubble: { de: "Probebehauptung Schritt", tr: "Deneme adım iddiası", claim: true }\n',
        ],
      ],
    });
    expect(errorsOf(result)).toEqual([]);
  });

  it.each([
    ["the card", 'card: { de: "Probekarte Aufgabe", tr: "Deneme görev kartı" }', 'card: { de: "Probekarte Aufgabe", tr: "Deneme görev kartı", claim: true }'],
    ["a hint", '{ de: "Probehinweis eins", tr: "Deneme ipucu bir" }', '{ de: "Probehinweis eins", tr: "Deneme ipucu bir", claim: true }'],
    ["a channel prompt", 'prompt: { de: "Probeauftrag Bildschirm", tr: "Deneme ekran görevi" }', 'prompt: { de: "Probeauftrag Bildschirm", tr: "Deneme ekran görevi", claim: true }'],
  ])("does not count a claim mark on %s, which is not KI-tty speaking before her answer", (_name, from, to) => {
    const result = compileEdited({ [checkFile("claim-fail")]: [[from, to]] });
    expect(where(result, "CLAIM")).toEqual([["claim-fail.wrong", "steps.0.kittyWrong", undefined]]);
  });

  it("does not count a line marked claim: false", () => {
    const result = compileEdited({
      [checkFile("claim-fail")]: [['bubble: { de: "Probeblase Aufgabe", tr: "Deneme görev balonu" }', 'bubble: { de: "Probeblase Aufgabe", tr: "Deneme görev balonu", claim: false }']],
    });
    expect(where(result, "CLAIM")).toEqual([["claim-fail.wrong", "steps.0.kittyWrong", undefined]]);
  });

  describe("on task objects", () => {
    const run = (steps: unknown[]) => {
      const task = { id: "hand.claim", bubble: { de: "a", tr: "b" }, steps } as unknown as Task;
      const input = { file: "hand.json", module: { id: "hand", review: "draft", entries: [] }, tasks: [task], practice: [], lines: [] } as CheckInput;
      return checks.find((c) => c.code === "CLAIM")?.run(input).map((f) => f.field);
    };

    it("does not count a claim mark inside a widget's props, which are layout only", () => {
      const marked = { de: "c", tr: "d", claim: true };
      expect(run([{ kind: "do", widget: "w", props: { note: marked } }, { kind: "decide", widget: "w", kittyWrong: true }])).toEqual(["steps.1.kittyWrong"]);
      expect(run([{ kind: "do", widget: "w", bubble: marked }, { kind: "decide", widget: "w", kittyWrong: true }])).toEqual([]);
    });

    // A long task: each step's lines are read once, not once per later step (the plan's 5 s limit).
    it("reads each step once, however many steps KI-tty is wrong in", () => {
      const count = 1000;
      let reads = 0;
      const steps = Array.from({ length: count }, () =>
        new Proxy(
          { kind: "decide", widget: "w", kittyWrong: true, rightReaction: { de: "e", tr: "f" } },
          { ownKeys: (target) => { reads += 1; return Reflect.ownKeys(target); } },
        ),
      );
      expect(run(steps)).toHaveLength(count);
      expect(reads).toBeLessThanOrEqual(2 * count);
    });
  });

  it("does not count a claim mark on a reaction, which comes after her answer", () => {
    const result = compileEdited({
      [checkFile("claim-fail")]: [['rightReaction: { de: "Proberichtig Aufgabe", tr: "Deneme doğru görev" }', 'rightReaction: { de: "Proberichtig Aufgabe", tr: "Deneme doğru görev", claim: true }']],
    });
    expect(where(result, "CLAIM")).toEqual([["claim-fail.wrong", "steps.0.kittyWrong", undefined]]);
  });
});

describe("SPOKEN_NUMBER (check 13)", () => {
  it("fails a number placeholder in a practice bubble, naming the line and language", () => {
    const result = compile(checkDir("spoken-number-fail"));
    expect(where(result, "SPOKEN_NUMBER")).toEqual([["spoken-number-fail.add", "bubble.de", undefined]]);
    expect(found(result, "SPOKEN_NUMBER")[0]?.message).toMatch(/\{a\}/);
  });

  it.each([
    ["bubble.de", 'de: "Probeblase Abstand"'],
    ["rightReaction.de", 'de: "Proberichtig Abstand"'],
    ["gentleReaction.de", 'de: "Probesanft Abstand"'],
    ["hints.0.de", 'de: "Probehinweis Strategie"'],
    ["slips.0.reaction.de", 'de: "Probereaktion zusammen"'],
    ["claim.line.de", 'de: "Probebehauptung erste Zahl grösser"'],
    ["channels.0.prompt.de", 'de: "Probeauftrag Abstand"'],
    ["why.prompt.de", 'de: "Probefrage Warum"'],
    ["why.options.0.text.de", 'de: "Probegrund erste grösser"'],
    ["why.options.0.reaction.de", 'de: "Probereaktion erste"'],
    ["why.rightReaction.de", 'de: "Proberichtig Warum"'],
    ["why.gentleReaction.de", 'de: "Probesanft Warum"'],
    ["bubble.tr", 'tr: "Deneme fark balonu"'],
  ])("fails a placeholder in %s of a practice entry", (field, text) => {
    const placeholder = field.endsWith(".tr") ? " {first:acc}" : " {first}";
    const result = compileEdited({ [PAIRS_CHOICE]: [[text, `${text.slice(0, -1)}${placeholder}"`]] });
    expect(where(result, "SPOKEN_NUMBER")).toEqual([["fixture.pairs-choice", field, undefined]]);
  });

  it("fails a placeholder in a spoken form (sayDe, sayTr) and in materials", () => {
    const say = compileEdited({
      [PAIRS_CHOICE]: [['bubble: { de: "Probeblase Abstand",', 'bubble: { de: "Probeblase Abstand", sayDe: "Probeblase {second}",']],
    });
    expect(where(say, "SPOKEN_NUMBER")).toEqual([["fixture.pairs-choice", "bubble.sayDe", undefined]]);
    const sayTr = compileEdited({
      [PAIRS_CHOICE]: [['tr: "Deneme fark balonu",', 'tr: "Deneme fark balonu", sayTr: "Deneme balon {second:acc}",']],
    });
    expect(where(sayTr, "SPOKEN_NUMBER")).toEqual([["fixture.pairs-choice", "bubble.sayTr", undefined]]);
    const materials = compileEdited({
      [PAIRS_CHOICE]: [["        safety: none\n", '        safety: none\n        materials:\n          - { de: "Probematerial {first}", tr: "Deneme malzeme" }\n']],
    });
    expect(where(materials, "SPOKEN_NUMBER")).toEqual([["fixture.pairs-choice", "channels.0.materials.0.de", undefined]]);
  });

  it("passes the same placeholders on the card, shown and spoken (covered by the passing fixture)", () => {
    expect(errorsOf(compile(checkDir("spoken-number-pass")))).toEqual([]);
  });

  it("leaves a broken brace in a spoken line to the compiler's line syntax error, without throwing", () => {
    const result = compileEdited({ [PAIRS_CHOICE]: [['de: "Probeblase Abstand"', 'de: "Probeblase Abstand {first"']] });
    expect(found(result, "SPOKEN_NUMBER")).toEqual([]);
    expect(errorsOf(result).filter((d) => d.field === "bubble.de").map((d) => [d.entryId, d.code])).toEqual([["fixture.pairs-choice", undefined]]);
  });

  it("treats a MULTI face text, shown and spoken, as card text: its number placeholders pass", () => {
    const result = compileEdited({ [SWAP_MULTI]: [] });
    expect(found(result, "SPOKEN_NUMBER")).toEqual([]);
    expect(errorsOf(result)).toEqual([]);
  });

  it.each([
    ["bubble.de", 'de: "Probeblase Tauschen"'],
    ["rightReaction.de", 'de: "Proberichtig Tauschen"'],
    ["gentleReaction.de", 'de: "Probesanft Tauschen"'],
    ["hints.0.de", 'de: "Probehinweis Strategie"'],
    ["slips.0.reaction.de", 'de: "Probereaktion Minuskarte"'],
  ])("keeps a MULTI entry's %s number-free", (field, text) => {
    const result = compileEdited({ [SWAP_MULTI]: [[text, `${text.slice(0, -1)} {a}"`]] });
    expect(where(result, "SPOKEN_NUMBER")).toEqual([["fixture.swap-multi", field, undefined]]);
  });
});

describe("structural rules from gate 3", () => {
  it("a first step that is an answer step with its own bubble or card is an error naming the entry", () => {
    for (const key of ["bubble", "card"]) {
      const result = compileEdited({
        [GOOD]: [["      - kind: do\n        widget: swap-cards\n", `      - kind: do\n        widget: swap-cards\n        ${key}: { de: "Probe Schritt", tr: "Deneme adım" }\n`]],
      });
      const errors = errorsOf(result).filter((d) => d.field === `steps.0.${key}`);
      expect(errors.map((d) => d.entryId)).toEqual(["fixture-good.swap"]);
      expect(errors[0]?.message).toMatch(/task's bubble and card/);
    }
  });

  it("a later answer step may carry its own bubble and card", () => {
    const result = compileEdited({
      [checkFile("claim-pass")]: [
        [
          "    steps:\n      - kind: decide\n",
          '    steps:\n      - kind: scene\n        lines:\n          - { de: "Probeszene", tr: "Deneme sahnesi" }\n      - kind: decide\n        bubble: { de: "Probe Schritt", tr: "Deneme adım" }\n        card: { de: "Probe Karte", tr: "Deneme kart" }\n',
        ],
      ],
    });
    expect(errorsOf(result)).toEqual([]);
  });

  describe("an expected slip has the shape of its check and names option ids", () => {
    const slip = (answer: string) =>
      `        expectedSlips:\n          - answer: ${answer}\n            reaction: { de: "Probeausrutscher", tr: "Deneme kayma" }\n`;
    const multi = (answer: string) =>
      compileEdited({ [GOOD]: [["        check: { type: MULTI, correct: [plus] }\n", `        check: { type: MULTI, correct: [plus] }\n${slip(answer)}`]] });
    const choice = (answer: string) =>
      compileEdited({ [checkFile("claim-pass")]: [["        check: { type: CHOICE, correct: left }\n", `        check: { type: CHOICE, correct: left }\n${slip(answer)}`]] });
    const fields = (result: Result) => errorsOf(result).map((d) => [d.entryId, d.field]);

    it.each([
      ["MULTI, one id instead of a list", () => multi("minus"), ["fixture-good.swap", "steps.0.expectedSlips.0.answer"]],
      ["MULTI, an id that is no option", () => multi("[minus, times]"), ["fixture-good.swap", "steps.0.expectedSlips.0.answer.1"]],
      ["CHOICE, a list instead of one id", () => choice("[right]"), ["claim-pass.wrong", "steps.0.expectedSlips.0.answer"]],
      ["CHOICE, an id that is no option", () => choice("up"), ["claim-pass.wrong", "steps.0.expectedSlips.0.answer"]],
    ])("refuses %s", (_name, run, field) => {
      expect(fields(run())).toEqual([field]);
    });

    it("accepts the right shapes", () => {
      expect(errorsOf(multi("[minus]"))).toEqual([]);
      expect(errorsOf(choice("right"))).toEqual([]);
    });

    // An option id written as a number is still a string id; the checkers compare strictly, so a
    // slip written as the number 5 would compile and never match the option "5".
    it("refuses a CHOICE slip written as a number, and accepts it quoted", () => {
      const numbered = (answer: string) =>
        compileEdited({
          [checkFile("claim-pass")]: [
            ["{ id: right, text:", '{ id: "5", text:'],
            ["        check: { type: CHOICE, correct: left }\n", `        check: { type: CHOICE, correct: left }\n${slip(answer)}`],
          ],
        });
      expect(fields(numbered("5"))).toEqual([["claim-pass.wrong", "steps.0.expectedSlips.0.answer"]]);
      expect(errorsOf(numbered('"5"'))).toEqual([]);
    });

    // MULTI slips are lists of strings in the ExpectedSlip schema, so a number in one is refused
    // before the step's own check runs.
    it("refuses a MULTI slip id written as a number, and accepts it quoted", () => {
      const numbered = (answer: string) =>
        compileEdited({
          [GOOD]: [
            ["{ id: minus, text:", '{ id: "5", text:'],
            ["        check: { type: MULTI, correct: [plus] }\n", `        check: { type: MULTI, correct: [plus] }\n${slip(answer)}`],
          ],
        });
      expect(fields(numbered("[plus, 5]"))).toEqual([["fixture-good.swap", "steps.0.expectedSlips.0.answer"]]);
      expect(errorsOf(numbered('[plus, "5"]'))).toEqual([]);
    });
  });

  it("materials are bilingual Lines, written and spoken in both languages", () => {
    const option = { channel: "hands", awayFromScreen: true, safety: "none", twin: "seated", prompt: { de: "a", tr: "b" } };
    expect(ChannelOption.safeParse({ ...option, materials: ["Becher"] }).success).toBe(false);
    expect(ChannelOption.safeParse({ ...option, materials: [{ de: "Becher", tr: "bardak" }] }).success).toBe(true);

    const result = compile(checkDir("summit-gate-pass"));
    expect(result.ok).toBe(true);
    const id = "summit-gate-pass.hands.channels.0.materials.0";
    expect((readJson(result.out, "summit-gate-pass.de.json") as LanguageFile).lines[id]?.text).toBe("Probematerial Becher");
    expect((readJson(result.out, "summit-gate-pass.tr.json") as LanguageFile).lines[id]?.text).toBe("Deneme malzeme bardak");
    const structure = readJson(result.out, "summit-gate-pass.structure.json") as { entries: { channels: { materials?: unknown[] }[] }[] };
    expect(structure.entries[1]?.channels[0]?.materials).toEqual([{ line: id }]);
    const manifest = readJson(result.out, "voice-manifest.json") as { lines: { id: string }[] };
    expect(manifest.lines.filter((l) => l.id === id)).toHaveLength(2);
  });

  it("a misconception is a kebab-case identifier, not free text", () => {
    const option = { id: "size", correct: false, text: { de: "a", tr: "b" }, reaction: { de: "c", tr: "d" } };
    for (const good of ["bigger-first", "order", "m", "swap-2-times"]) {
      expect(WhyOption.safeParse({ ...option, misconception: good }).success, good).toBe(true);
    }
    for (const bad of ["Bigger first", "bigger first", "Bigger-First", "", "-order", "order-", "bigger--first", "grösser"]) {
      expect(WhyOption.safeParse({ ...option, misconception: bad }).success, bad).toBe(false);
    }
  });

  describe("a practice entry's why options", () => {
    it("refuse a duplicate id, as for scenarios", () => {
      const result = compileEdited({ [PAIRS_CHOICE]: [["id: second-bigger", "id: first-bigger"]] });
      const errors = errorsOf(result).filter((d) => d.field === "why.options.1.id");
      expect(errors.map((d) => d.entryId)).toEqual(["fixture.pairs-choice"]);
      expect(errors[0]?.message).toMatch(/used twice/);
    });

    it.each([
      ["none", "false", "false"],
      ["two", "true", "true"],
    ])("all fixed with %s right is an error at compile time, before any draw", (_name, first, second) => {
      const result = compileEdited({
        [PAIRS_CHOICE]: [
          ["correct: first > second", `correct: ${first}`],
          ["correct: second > first", `correct: ${second}`],
        ],
      });
      const errors = errorsOf(result);
      expect(errors.map((d) => [d.entryId, d.field, d.band])).toEqual([["fixture.pairs-choice", "why.options", undefined]]);
      expect(errors[0]?.message).toMatch(/exactly one/);
    });

    it("all fixed with exactly one right compiles", () => {
      const result = compileEdited({
        [PAIRS_CHOICE]: [
          ["correct: first > second", "correct: true"],
          ["correct: second > first", "correct: false"],
        ],
      });
      expect(errorsOf(result)).toEqual([]);
    });
  });
});
