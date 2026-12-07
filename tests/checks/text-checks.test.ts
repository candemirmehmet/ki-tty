// Task 0012: content checks 1 to 7 of docs/content/schema.md section 6, their exceptions (section
// 6.1) and the further text checks of section 6.2, on scenario lines and on test-drawn items.
import { execFile } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Line } from "../../src/schemas/story.ts";
import { checks } from "../../tools/content/checks.ts";
import type { CheckInput, ContentCheck } from "../../tools/content/checks.ts";
import type { CompileResult, Diagnostic } from "../../tools/content/compiler.ts";
import { castCheck } from "../../tools/content/text-checks/cast.ts";
import { toneCheck } from "../../tools/content/text-checks/tone.ts";
import { TR_ASCII_WORDS } from "../../tools/content/text-checks/tr-ascii.ts";
import { TEST_DRAW_SEEDS } from "../../tools/content/test-draws.ts";
import { compile, root, srcFrom, tempDir } from "../compiler/helpers.ts";

const checksDir = join(root, "content/fixtures/checks");
const schemaDoc = readFileSync(join(root, "docs/content/schema.md"), "utf8");
const fixture = (name: string) => join(checksDir, name);
const found = (result: CompileResult, code: string) => result.diagnostics.filter((d) => d.code === code);
const at = (ds: readonly Diagnostic[]) => ds.map((d) => [d.kind, d.entryId, d.field]);
const shipped = (code: string): ContentCheck => {
  const check = checks.find((c) => c.code === code);
  if (check === undefined) throw new Error(`${code} is not registered`);
  return check;
};

type Probe = { field: string; message: string; kind?: string }[];

/**
 * Runs one check on lines of a made-up module, as the compiler hands them over. Its entries are
 * empty, as on task 0015's interface path, so a check must read `lines`.
 */
function runWith(check: ContentCheck, extra: Partial<CheckInput>, ...lines: (readonly [string, Line])[]): Probe {
  const input = {
    file: "probe.yaml",
    module: { id: "probe", review: "draft", entries: [] },
    tasks: [],
    practice: [],
    lines: lines.map(([field, line]) => ({ id: `probe.t.${field}`, entryId: "probe.t", field, line })),
    ...extra,
  } satisfies CheckInput;
  return check.run(input).map(({ field, message, kind }) => ({ field, message, ...(kind === undefined ? {} : { kind }) }));
}
const run = (check: ContentCheck, ...lines: (readonly [string, Line])[]): Probe => runWith(check, {}, ...lines);
const kinds = (check: ContentCheck, findings: Probe) => findings.map((f) => [f.field, f.kind ?? check.kind]);
const atLevel = (level: string) => ({ tasks: [{ id: "probe.t", level }] as unknown as CheckInput["tasks"] });
const nfd = (text: string) => text.normalize("NFD");
const fields = (findings: readonly { field: string }[]) => findings.map((f) => f.field);

/** The words of a rule of the section 6 table, as listed in schema.md. */
function ruleWords(code: string, from: string, upTo: RegExp): string[] {
  const row = schemaDoc.split("\n").find((l) => l.includes(`\`${code}\``));
  if (row === undefined) throw new Error(`no row for ${code}`);
  const rule = row.split("|")[4]!;
  const list = rule.slice(rule.indexOf(from) + from.length).split(upTo)[0]!;
  return list.split(",").map((w) => w.trim()).filter((w) => w !== "");
}

describe("registry", () => {
  it("registers checks 1 to 7 with the kind of the section 6 table (the first kind for LONG_BUBBLE)", () => {
    const rows = [...schemaDoc.matchAll(/^\| ([1-7]) \| `([A-Z_]+)` \| ([a-z]+)/gm)];
    expect(rows.map((r) => r[2])).toEqual(["DE_ESZETT", "DASH", "TR_ASCII", "TONE", "CAST", "TTS_SYMBOL", "LONG_BUBBLE"]);
    for (const [, , code, kind] of rows) expect(shipped(code!).kind).toBe(kind);
  });

  it("registers the further text checks of section 6.2 as errors", () => {
    const section = schemaDoc.slice(schemaDoc.indexOf("### 6.2"));
    const rows = [...section.matchAll(/^\| `([A-Z_]+)` \| ([a-z]+)/gm)];
    expect(rows.map((r) => r[1])).toEqual(["DE_WORD_START", "LINK", "INVISIBLE_CHAR", "BLANK_TEXT", "DOUBLE_SPACE"]);
    for (const [, code, kind] of rows) expect(shipped(code!).kind).toBe(kind);
  });
});

const PAIRS = [
  ["DE_ESZETT", "de-eszett"],
  ["DASH", "dash"],
  ["TR_ASCII", "tr-ascii"],
  ["TONE", "tone"],
  ["CAST", "cast"],
  ["TTS_SYMBOL", "tts-symbol"],
  ["LONG_BUBBLE", "long-bubble"],
] as const;

describe.each(PAIRS)("%s fixtures", (code, name) => {
  it("the failing fixture is an error and stops the compile", () => {
    const result = compile(fixture(`${name}-fail`));
    expect(result.ok).toBe(false);
    expect(found(result, code).some((d) => d.kind === "error")).toBe(true);
  });

  it("the passing fixture compiles without it", () => {
    const result = compile(fixture(`${name}-pass`));
    expect(result.diagnostics).toEqual([]);
    expect(result.ok).toBe(true);
  });
});

// One process per fixture, all at once: each `npm run content` takes about a second to start.
const cli = (...args: string[]) =>
  new Promise<{ status: number | null; stderr: string }>((done) => {
    execFile(process.execPath, ["tools/content/compile.ts", ...args], { cwd: root, encoding: "utf8" }, (error, _stdout, stderr) =>
      done({ status: error === null ? 0 : typeof error.code === "number" ? error.code : null, stderr }),
    );
  });

it("npm run content exits non-zero and prints the code on each failing fixture, 0 on each passing one", async () => {
  const runs = await Promise.all(
    PAIRS.flatMap(([code, name]) =>
      (["fail", "pass"] as const).map(async (side) => ({ code, name, side, ...(await cli("--src", fixture(`${name}-${side}`), "--out", join(tempDir(), "out"))) })),
    ),
  );
  for (const { code, name, side, status, stderr } of runs) {
    if (side === "fail") {
      expect(status, name).toBe(1);
      expect(stderr).toMatch(new RegExp(`^error ${code} in .*${name}-fail\\.yaml`, "m"));
    } else {
      expect(stderr, name).toBe("");
      expect(status, name).toBe(0);
    }
  }
}, 60_000);

describe("DE_ESZETT", () => {
  it("names the small and the capital sharp s", () => {
    const result = compile(fixture("de-eszett-fail"));
    expect(at(found(result, "DE_ESZETT"))).toEqual([
      ["error", "de-eszett-fail.t1", "steps.0.lines.0.de"],
      ["error", "de-eszett-fail.t1", "steps.0.lines.1.de"],
    ]);
  });

  it("finds it in spoken text and in a German part of a Turkish line", () => {
    const findings = run(shipped("DE_ESZETT"), ["card", { de: "Gross", tr: "{de:Fuß} büyük", sayDe: "Groß" }]);
    expect(fields(findings)).toEqual(["card.sayDe", "card.tr"]);
  });
});

describe("DASH", () => {
  it("fails U+2013 and U+2014 and passes the minus sign U+2212 and the hyphen", () => {
    const result = compile(fixture("dash-fail"));
    const dashes = found(result, "DASH");
    expect(at(dashes)).toEqual([
      ["error", "dash-fail.t1", "steps.0.lines.0.de"],
      ["error", "dash-fail.t1", "steps.0.lines.0.tr"],
    ]);
    expect(dashes[0]!.message).toContain("U+2013");
    expect(dashes[1]!.message).toContain("U+2014");
    expect(run(shipped("DASH"), ["card", { de: "7 − 3 - KI-tty", tr: "7 − 3" }])).toEqual([]);
  });

  it("reads every line even when the entries are empty, as on the interface path of task 0015", () => {
    expect(fields(run(shipped("DASH"), ["back", { de: "Ich bin \u2013 zur\u00fcck", tr: "D\u00f6nd\u00fcm \u2014 i\u015fte" }]))).toEqual(["back.de", "back.tr"]);
  });

  it("finds a dash anywhere in an entry, not only in lines", () => {
    // A misconception is a kebab-case identifier (task 0013), so the dash goes into the big idea.
    const src = srcFrom({ "compiler/good/fixture-good.yaml": [["    bigIdea: fixture.swap\n    level: warmup\n    purpose: training\n", "    bigIdea: fixture\u2014swap\n    level: warmup\n    purpose: training\n"]] });
    expect(at(found(compile(src), "DASH"))).toEqual([["error", "fixture-good.swap", "bigIdea"]]);
  });
});

describe("TR_ASCII", () => {
  it("holds every word listed in rule 3, in one list", () => {
    const listed = ruleWords("TR_ASCII", "blocklist (", / and more/);
    expect(listed).toContain("yanlis");
    expect(listed.length).toBeGreaterThanOrEqual(15);
    for (const word of listed) expect(TR_ASCII_WORDS).toContain(word);
  });

  it("names the Turkish words written without their letters", () => {
    const [d] = found(compile(fixture("tr-ascii-fail")), "TR_ASCII");
    expect(d).toMatchObject({ entryId: "tr-ascii-fail.t1", field: "steps.0.lines.0.tr" });
    expect(d!.message).toContain("cocuk");
    expect(d!.message).toContain("agac");
  });

  it("reads Turkish parts of German lines, whole words only, in any case", () => {
    const findings = run(shipped("TR_ASCII"), ["card", { de: "Wir sagen {tr:SIMDI}", tr: "Şimdi" }], ["hints.0", { de: "Probe", tr: "simdiden" }]);
    expect(fields(findings)).toEqual(["card.de"]);
  });

  it("does not read German text, only Turkish texts and parts", () => {
    expect(run(shipped("TR_ASCII"), ["card", { de: "Probe simdi cok", tr: "\u015eimdi" }])).toEqual([]);
  });
});

describe("TONE", () => {
  it("matches a word of the C5 table as a whole word, in any case, in both languages", () => {
    const tone = shipped("TONE");
    expect(fields(run(tone, ["card", { de: "FALSCH", tr: "YANLIŞ" }]))).toEqual(["card.de", "card.tr"]);
    expect(run(tone, ["card", { de: "Probetest falschen Fehlerchen", tr: "yanlışsız" }])).toEqual([]);
    expect(fields(run(tone, ["card", { de: "Beeil dich bitte", tr: "Acele et" }]))).toEqual(["card.de", "card.tr"]);
  });

  it("flags 'Nein!' as a reaction, not as an answer option", () => {
    const src = srcFrom({
      "compiler/good/fixture-good.yaml": [
        ['gentleReaction: { de: "Probesanft Tauschen"', 'gentleReaction: { de: "Nein!"'],
        ['text: { de: "Probeoption minus"', 'text: { de: "Nein"'],
      ],
    });
    expect(at(found(compile(src), "TONE"))).toEqual([["error", "fixture-good.swap", "steps.0.gentleReaction.de"]]);
  });

  it("applies a reaction-only word in every reaction field: rightReaction, gentleReaction and reaction", () => {
    const tone = shipped("TONE");
    const nein = { de: "Nein! Schau nochmal", tr: "Hay\u0131r! Bir daha bak" };
    for (const field of ["steps.0.rightReaction", "steps.0.gentleReaction", "why.options.1.reaction", "slips.0.reaction"]) {
      expect(fields(run(tone, [field, nein])), field).toEqual([`${field}.de`, `${field}.tr`]);
    }
    expect(run(tone, ["steps.0.options.0.text", nein], ["steps.0.lines.0", nein])).toEqual([]);
  });

  it("skips the Character row of the table (checks 1 and 3)", () => {
    expect(run(shipped("TONE"), ["card", { de: "\u00df", tr: "\u00e7 \u011f \u0131 \u00f6 \u015f \u00fc" }])).toEqual([]);
  });

  it("an address word of C5 (H\u00e4schen, yavrum) is a warning, not an error, everywhere", () => {
    const tone = shipped("TONE");
    expect(kinds(tone, run(tone, ["card", { de: "Das H\u00e4schen frisst 3 R\u00fcebli", tr: "Yavrum, bak" }]))).toEqual([
      ["card.de", "warning"],
      ["card.tr", "warning"],
    ]);
    expect(kinds(tone, run(tone, ["steps.0.rightReaction", { de: "M\u00e4uschen", tr: "Bebe\u011fim" }]))).toEqual([
      ["steps.0.rightReaction.de", "warning"],
      ["steps.0.rightReaction.tr", "warning"],
    ]);
    expect(kinds(tone, run(tone, ["card", { de: "H\u00e4schen, falsch", tr: "Deneme" }]))).toEqual([["card.de", "error"]]);
  });

  it("reads the table at compile time: a word added to a copy of style-guide.md is flagged with no code change", () => {
    const guide = join(tempDir(), "style-guide.md");
    const text = readFileSync(join(root, "docs/style-guide.md"), "utf8");
    const judgement = "| falsch, Fehler, leider, schlecht |";
    expect(text).toContain(judgement);
    writeFileSync(guide, text.replace(judgement, "| falsch, Fehler, leider, schlecht, Quatsch |"));
    const src = srcFrom({ "checks/tone-pass/tone-pass.yaml": [["Du hast genau hingeschaut!", "Das ist Quatsch!"]] });
    expect(found(compile(src, { checks: [toneCheck(join(root, "docs/style-guide.md"))] }), "TONE")).toEqual([]);
    const flagged = found(compile(src, { checks: [toneCheck(guide)] }), "TONE");
    expect(at(flagged)).toEqual([["error", "tone-pass.t1", "steps.0.lines.0.de"]]);
    expect(flagged[0]!.message).toContain("Quatsch");
  });

  it("is an error naming the file when the table cannot be read", () => {
    const missing = join(tempDir(), "missing.md");
    const [d] = found(compile(fixture("tone-pass"), { checks: [toneCheck(missing)] }), "TONE");
    expect(d).toMatchObject({ kind: "error" });
    expect(d!.message).toContain(missing);
    const empty = join(tempDir(), "empty.md");
    writeFileSync(empty, "# no section C5 here\n");
    expect(found(compile(fixture("tone-pass"), { checks: [toneCheck(empty)] }), "TONE")[0]!.message).toContain("C5");
  });
});

describe("CAST", () => {
  it("knows every relative of rule 5", () => {
    const listed = ruleWords("CAST", "9): ", /, and friend names/);
    expect(listed).toContain("anneanne");
    for (const word of listed) {
      // Bare "hala" is also "still" (hâlâ), so CAST takes it only with a suffix (fix round of task 0012).
      const tr = word === "hala" ? "halası" : word;
      const line = /[çğışöüâ]|^(kuzen|abla|amca|hala|teyze|anneanne)$/.test(word) ? { de: "Probe", tr } : { de: word, tr: "Deneme" };
      expect(run(shipped("CAST"), ["card", line]), word).toHaveLength(1);
    }
  });

  it("names the relatives, with German endings and Turkish suffixes", () => {
    expect(at(found(compile(fixture("cast-fail")), "CAST"))).toEqual([
      ["error", "cast-fail.t1", "steps.0.lines.0.de"],
      ["error", "cast-fail.t1", "steps.0.lines.0.tr"],
    ]);
    expect(fields(run(shipped("CAST"), ["card", { de: "Zwei Tanten", tr: "Ablası" }]))).toEqual(["card.de", "card.tr"]);
  });

  it("matches German nouns with each ending: s, n, e, en, es", () => {
    for (const de of ["Opas", "Tanten", "Onkele", "Onkelen", "Onkeles"]) expect(fields(run(shipped("CAST"), ["card", { de, tr: "Deneme" }])), de).toEqual(["card.de"]);
  });

  it("knows the German umlaut plurals Br\u00fcder and Grossv\u00e4ter", () => {
    for (const de of ["Zwei Br\u00fcder", "mit den Br\u00fcdern", "Die Grossv\u00e4ter"]) {
      expect(fields(run(shipped("CAST"), ["card", { de, tr: "Deneme" }])), de).toEqual(["card.de"]);
    }
  });

  it("takes 'hala' only with a Turkish suffix, so Halat, Halay and 'still' pass", () => {
    const cast = shipped("CAST");
    for (const tr of ["Halat \u00e7ek", "Halay \u00e7ekelim", "Hala burada m\u0131s\u0131n", "Halata bak"]) expect(run(cast, ["card", { de: "Probe", tr }]), tr).toEqual([]);
    for (const tr of ["Halam geldi", "Halas\u0131", "Halaya git", "Halalar\u0131m", "Halan\u0131n evi", "Halac\u0131\u011f\u0131m"]) {
      expect(fields(run(cast, ["card", { de: "Probe", tr }])), tr).toEqual(["card.tr"]);
    }
  });

  it("knows all five draft names, in German and Turkish", () => {
    for (const name of ["Lena", "Emre", "Noa", "Mia", "Elif"]) {
      expect(fields(run(shipped("CAST"), ["card", { de: `${name} kommt`, tr: `${name}'nin topu` }])), name).toEqual(["card.de", "card.tr"]);
    }
  });

  it("flags names of earlier drafts unless the owner lists them as real friends", () => {
    const line = ["card", { de: "Mia kommt", tr: "Emre'nin topu" }] as const;
    expect(fields(run(shipped("CAST"), line))).toEqual(["card.de", "card.tr"]);
    const friends = join(tempDir(), "friends.json");
    writeFileSync(friends, JSON.stringify({ friends: ["Mia", "Emre"] }));
    expect(run(castCheck(friends), line)).toEqual([]);
  });

  it("keeps the owner's list of real friends in one data file, empty until the owner fills it", () => {
    expect(JSON.parse(readFileSync(join(root, "content/friends.json"), "utf8"))).toEqual({ friends: [] });
  });

  it("is an error when the friends file is not a list of names", () => {
    const friends = join(tempDir(), "friends.json");
    writeFileSync(friends, JSON.stringify({ friends: ["Mia"], extra: true }));
    const [d] = run(castCheck(friends), ["card", { de: "Probe", tr: "Deneme" }]);
    expect(d?.message).toContain(friends);
  });
});

describe("TTS_SYMBOL", () => {
  it("fails a spoken card with a symbol and no sayDe or sayTr", () => {
    expect(at(found(compile(fixture("tts-symbol-fail")), "TTS_SYMBOL"))).toEqual([
      ["error", "tts-symbol-fail.t1", "card.de"],
      ["error", "tts-symbol-fail.t1", "card.tr"],
    ]);
  });

  it("knows every symbol of rule 6, and a colon only between numbers", () => {
    const tts = shipped("TTS_SYMBOL");
    for (const text of ["3 + 4", "7 − 3", "2 × 5", "12 : 3", "12:3", "a = b", "½ Apfel", "50 %", "8 CHF", "Fr. 8"]) {
      expect(fields(run(tts, ["card", { de: text, tr: "Deneme" }])), text).toEqual(["card.de"]);
    }
    expect(run(tts, ["card", { de: "Schau mal: drei Äpfel. Frage", tr: "Bak: CHFX" }])).toEqual([]);
  });

  it("a hyphen between two numbers or placeholders is a minus; a colon after a number and before a space is punctuation", () => {
    const tts = shipped("TTS_SYMBOL");
    for (const text of ["7 - 3", "{a} - {b}", "7-3"]) expect(fields(run(tts, ["card", { de: text, tr: "Deneme" }])), text).toEqual(["card.de"]);
    expect(run(tts, ["card", { de: "Schritt 2: 3 Karten, KI-tty", tr: "Ad\u0131m 2: 3 kart" }], ["hints.0", { de: "Minus-Karte 3", tr: "-3" }])).toEqual([]);
    for (const text of ["{a} : {b}", "12 :3"]) expect(fields(run(tts, ["card", { de: text, tr: "Deneme" }])), text).toEqual(["card.de"]);
  });

  it("checks the spoken form itself when there is one", () => {
    expect(fields(run(shipped("TTS_SYMBOL"), ["card", { de: "3 + 4", tr: "3 + 4", sayDe: "3 + 4", sayTr: "3 artı 4" }]))).toEqual([
      "card.sayDe",
    ]);
  });
});

describe("LONG_BUBBLE", () => {
  it("warns at 11 German words at warmup and 9 Turkish words at climb; the compile goes on", () => {
    const result = compile(fixture("long-bubble-warn"));
    expect(result.ok).toBe(true);
    expect(at(found(result, "LONG_BUBBLE"))).toEqual([
      ["warning", "long-bubble-warn.t1", "bubble.de"],
      ["warning", "long-bubble-warn.t2", "bubble.tr"],
    ]);
    expect(found(result, "LONG_BUBBLE")[0]!.message).toContain("11 words");
  });

  it("is an error at 23 German or 19 Turkish words at any level", () => {
    const result = compile(fixture("long-bubble-fail"));
    expect(at(found(result, "LONG_BUBBLE"))).toEqual([
      ["error", "long-bubble-fail.t1", "bubble.de"],
      ["error", "long-bubble-fail.t2", "bubble.tr"],
    ]);
    // The fixture fails on its bubbles only: its summit task passes SUMMIT_GATE (task 0013).
    expect([...new Set(result.diagnostics.filter((d) => d.kind === "error").map((d) => d.code))]).toEqual(["LONG_BUBBLE"]);
  });

  it("counts the shown text: a language part counts its own words, not its braces", () => {
    const bubble = shipped("LONG_BUBBLE");
    const nine = Array.from({ length: 9 }, () => "eins").join(" ");
    expect(runWith(bubble, atLevel("warmup"), ["bubble", { de: `${nine} {tr: elma}`, tr: "bir" }])).toEqual([]);
    expect(fields(runWith(bubble, atLevel("warmup"), ["bubble", { de: `${nine} {tr: elma armut}`, tr: "bir" }]))).toEqual(["bubble.de"]);
  });

  it("measures a practice bubble on its test-drawn items, per band, naming the seed", () => {
    const src = srcFrom({
      "practice/add-choice.yaml": [['bubble: { de: "Probeblase Plus"', 'bubble: { de: "Eins zwei drei vier fünf sechs sieben acht neun zehn elf"']],
    });
    const result = compile(src);
    expect(result.ok).toBe(true);
    expect(found(result, "LONG_BUBBLE").map((d) => [d.kind, d.entryId, d.band, d.seed, d.field])).toEqual([
      ["warning", "fixture.add-choice", "warmup", TEST_DRAW_SEEDS[0], "bubble.de"],
      ["warning", "fixture.add-choice", "climb", TEST_DRAW_SEEDS[0], "bubble.de"],
    ]);
  });
});

describe("section 6.1 exceptions", () => {
  it.each(["tone-exception-own-slip", "tone-exception-fair-test", "cast-exception-ks", "cast-exception-about-word"])("%s is allowed", (name) => {
    const result = compile(fixture(name));
    expect(result.diagnostics).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("'aferin' is a warning, not an error", () => {
    const result = compile(fixture("tone-exception-aferin"));
    expect(result.ok).toBe(true);
    expect(at(found(result, "TONE"))).toEqual([["warning", "tone-exception-aferin.t1", "steps.0.lines.0.tr"]]);
  });

  it("an address word (H\u00e4schen) is a warning, and the line compiles", () => {
    const result = compile(fixture("tone-exception-address"));
    expect(result.ok).toBe(true);
    expect(at(found(result, "TONE"))).toEqual([["warning", "tone-exception-address.t1", "steps.0.lines.0.de"]]);
  });

  it("aboutWord skips the relatives only, never the draft friend names", () => {
    expect(fields(run(shipped("CAST"), ["card", { de: "Mia und Oma", tr: "Abla", aboutWord: true }]))).toEqual(["card.de"]);
  });

  it("the KS exception is the tool name only, with its capital", () => {
    const cast = shipped("CAST");
    expect(run(cast, ["card", { de: "Die Kleine Schwester hilft.", tr: "K\u00fc\u00e7\u00fck karde\u015f'e sor." }])).toEqual([]);
    for (const [de, tr] of [["Lina hat eine kleine Schwester", "Lina'n\u0131n k\u00fc\u00e7\u00fck karde\u015fi var"], ["Die kleinen Schwestern", "K\u00fc\u00e7\u00fck karde\u015fler"]]) {
      expect(fields(run(cast, ["card", { de: de!, tr: tr! }])), de).toEqual(["card.de", "card.tr"]);
    }
  });

  it("'aferin' next to an error word is one error", () => {
    const findings = run(shipped("TONE"), ["card", { de: "Probe", tr: "Aferin, yanlış" }]);
    expect(findings.map((f) => [f.field, f.kind ?? shipped("TONE").kind])).toEqual([["card.tr", "error"]]);
  });

  it("the exceptions are narrow: the words around them are still checked", () => {
    const tone = shipped("TONE");
    expect(fields(run(tone, ["card", { de: "Ein Fehler und ein Test", tr: "Bir hata" }]))).toEqual(["card.de", "card.tr"]);
    expect(fields(run(shipped("CAST"), ["card", { de: "Seine Schwester", tr: "Kardeşi" }]))).toEqual(["card.de", "card.tr"]);
    const src = srcFrom({ "checks/cast-exception-about-word/cast-exception-about-word.yaml": [[", aboutWord: true", ""]] });
    expect(found(compile(src), "CAST").map((d) => d.field)).toEqual(["steps.0.lines.0.de", "steps.0.lines.0.tr"]);
  });

  it("each exception sits in code with docs/content/schema.md section 6.1 as its reason", () => {
    const source = (file: string) => readFileSync(join(root, "tools/content/text-checks", file), "utf8");
    const reasons = (text: string) => text.split("docs/content/schema.md section 6.1").length - 1;
    expect(reasons(source("tone.ts"))).toBeGreaterThanOrEqual(4);
    expect(reasons(source("cast.ts"))).toBeGreaterThanOrEqual(2);
  });
});

describe("DE_WORD_START", () => {
  it("is an error naming a German line or card that starts with a word placeholder", () => {
    const src = srcFrom({ "practice/add-choice.yaml": [['card: { de: "Probekarte {a} und {b}"', 'card: { de: "{a:word.m} Äpfel und {b} Birnen"']] });
    const result = compile(src);
    expect(result.ok).toBe(false);
    const [d, ...rest] = found(result, "DE_WORD_START");
    expect(rest).toEqual([]);
    expect(d).toMatchObject({ kind: "error", entryId: "fixture.add-choice", field: "card.de" });
    expect(d!.message).toContain("fixture.add-choice.card");
  });

  it("also at the start of a later sentence and in sayDe, but not inside a sentence", () => {
    const check = shipped("DE_WORD_START");
    expect(fields(run(check, ["card", { de: "Hier. {a:word.f} Birnen", tr: "Deneme", sayDe: "{a:word.m} Äpfel" }]))).toEqual([
      "card.de",
      "card.sayDe",
    ]);
    expect(run(check, ["card", { de: "Es sind {a:word.m} Äpfel und {b} Birnen.", tr: "{a} elma" }])).toEqual([]);
    expect(run(check, ["card", { de: "{a} Äpfel", tr: "Deneme" }])).toEqual([]);
  });

  it("reads the templates of a module, not test-drawn items, whose words are filled in", () => {
    const check = shipped("DE_WORD_START");
    expect(runWith(check, { item: { band: "warmup", seed: 1 } }, ["card", { de: "{a:word.m} \u00c4pfel", tr: "Deneme" }])).toEqual([]);
  });
});

describe("practice entry lines (task 0009)", () => {
  it("claim.line, why.* and channels[].prompt are checked", () => {
    const src = srcFrom({
      "practice/pairs-choice.yaml": [
        ["Probeauftrag Abstand", "Probeauftrag Strasse ß"],
        ["Probebehauptung erste Zahl grösser", "Probebehauptung erste Zahl größer"],
        ["Probefrage Warum", "Probefrage Weiß"],
        ["Probegrund erste grösser", "Probegrund erste größer"],
        ["Probereaktion zweite", "Probereaktion Fuß"],
        ["Proberichtig Warum", "Proberichtig Gruß"],
      ],
    });
    expect(found(compile(src), "DE_ESZETT").map((d) => d.field)).toEqual([
      "channels.0.prompt.de",
      "claim.line.de",
      "why.prompt.de",
      "why.options.0.text.de",
      "why.options.1.reaction.de",
      "why.rightReaction.de",
    ]);
  });
});

describe("section 6.2 text form (task 0011 review)", () => {
  const good = "compiler/good/fixture-good.yaml";
  const opener = "Probeszene Zeile eins";

  it("the unedited fixture has none of them", () => {
    const result = compile(srcFrom({ [good]: [] }));
    for (const code of ["LINK", "INVISIBLE_CHAR", "BLANK_TEXT", "DOUBLE_SPACE"]) expect(found(result, code)).toEqual([]);
  });

  it.each(["https://example.org", "http://example.org", "www.example.org", "kitty@example.org", "mailto:kitty"])("LINK: %s", (text) => {
    const result = compile(srcFrom({ [good]: [[opener, `Schau ${text} an`]] }));
    expect(at(found(result, "LINK"))).toEqual([["error", "fixture-good.opener", "steps.0.lines.0.de"]]);
  });

  it.each(["\u200B", "\u200F", "\u202A", "\u202E", "\u2066", "\u2069"])("INVISIBLE_CHAR: U+%s", (char) => {
    const result = compile(srcFrom({ [good]: [[opener, `Probe${char}szene`]] }));
    const [d] = found(result, "INVISIBLE_CHAR");
    expect(d).toMatchObject({ kind: "error", entryId: "fixture-good.opener", field: "steps.0.lines.0.de" });
    expect(d!.message).toContain(`U+${char.codePointAt(0)!.toString(16).toUpperCase()}`);
  });

  it("BLANK_TEXT: a text of spaces only", () => {
    const result = compile(srcFrom({ [good]: [[`"${opener}"`, '"   "']] }));
    expect(at(found(result, "BLANK_TEXT"))).toEqual([["error", "fixture-good.opener", "steps.0.lines.0.de"]]);
  });

  it("DOUBLE_SPACE: two or more spaces in a row", () => {
    const result = compile(srcFrom({ [good]: [[opener, "Probeszene  Zeile eins"]] }));
    expect(at(found(result, "DOUBLE_SPACE"))).toEqual([["error", "fixture-good.opener", "steps.0.lines.0.de"]]);
  });
});

describe("decomposed text (NFD)", () => {
  it("is read composed (NFC), so a word written with combining marks is still found", () => {
    expect(nfd("yanl\u0131\u015f")).not.toBe("yanl\u0131\u015f");
    expect(fields(run(shipped("TONE"), ["card", { de: nfd("Pr\u00fcfung"), tr: nfd("yanl\u0131\u015f") }]))).toEqual(["card.de", "card.tr"]);
    expect(fields(run(shipped("TONE"), ["card", { de: nfd("H\u00e4schen"), tr: "Deneme" }]))).toEqual(["card.de"]);
    expect(fields(run(shipped("CAST"), ["card", { de: "Probe", tr: nfd("karde\u015f") }]))).toEqual(["card.tr"]);
  });
});

describe("section 6.2 text form, on single texts", () => {
  const inside = ["\u200C", "\u200D", "\u200E", "\u202B", "\u202C", "\u202D", "\u2060", "\u2061", "\u2062", "\u2063", "\u2064", "\u2067", "\u2068", "\uFEFF"];
  it.each(inside.map((char) => [`U+${char.codePointAt(0)!.toString(16).toUpperCase()}`, char]))(
    "INVISIBLE_CHAR inside the ranges: %s",
    (_, char) => {
      expect(fields(run(shipped("INVISIBLE_CHAR"), ["card", { de: `Probe${char}szene`, tr: "Deneme" }]))).toEqual(["card.de"]);
    },
  );

  it("DOUBLE_SPACE counts the no-break space U+00A0", () => {
    expect(fields(run(shipped("DOUBLE_SPACE"), ["card", { de: "Probe\u00a0\u00a0Szene", tr: "Deneme \u00a0g\u00f6rev" }]))).toEqual(["card.de", "card.tr"]);
  });

  it("LINK reads 80,000 characters in linear time, under 50 ms each", () => {
    const link = shipped("LINK");
    const long = "a".repeat(80_000);
    const cases = [
      [long, false],
      [`${long} x://`, true],
      [`${long}@b.ch`, true],
      [`a@${"a-".repeat(40_000)}`, false],
      [`${"a+.-".repeat(20_000)} ://`, false],
      ["a@".repeat(40_000), false],
      ["www".repeat(26_000), false],
    ] as const;
    for (const [de, flagged] of cases) {
      const start = performance.now();
      const findings = run(link, ["card", { de, tr: "Deneme" }]);
      expect(performance.now() - start, de.slice(0, 12)).toBeLessThan(50);
      expect(findings.length, de.slice(0, 12)).toBe(flagged ? 1 : 0);
    }
  });
});

describe("fixtures", () => {
  it("every fixture folder holds one module named like the folder", () => {
    for (const name of readdirSync(checksDir)) expect(readdirSync(join(checksDir, name))).toEqual([`${name}.yaml`]);
  });
});

