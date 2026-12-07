// Task 0015: the shell loads the compiled data once at start, from its own origin only, and
// validates every file before it uses any of it (ADR-0003; plan 0001 section 3.7).
import { describe, expect, it } from "vitest";
import { loadShellData, SHELL_LINES } from "../../src/ui/data/load.ts";
import { compiledUi, fakeFetch, ORIGIN } from "./shell-fixture.ts";

const folder = compiledUi();
const load = (change: Parameters<typeof fakeFetch>[1] = {}) => {
  const fake = fakeFetch(folder, change);
  return { fake, result: loadShellData({ fetch: fake.fetch, origin: ORIGIN }) };
};

describe("loadShellData", () => {
  it("fetches the module list and the ui module's structure and both language files, once each", async () => {
    const { fake, result } = load();
    const data = await result;
    expect(fake.requests.map((r) => r.url).sort()).toEqual(
      ["modules.json", "ui.de.json", "ui.structure.json", "ui.tr.json"].map((f) => `${ORIGIN}/data/${f}`),
    );
    expect(data.modules).toEqual([{ id: "ui", review: "draft" }]);
    expect(data.ui.review).toBe("draft");
    expect(data.ui.text("settings", "de")).toBe("Einstellungen");
    expect(data.ui.text("settings", "tr")).toBe("Ayarlar");
    expect(data.ui.text("languageToggle", "de")).toBe("{tr:Türkçe}");
    expect(data.ui.text("calmLocked", "de")).toBe("Das hat der Computer eingeschaltet.");
  });

  it("asks only its own origin, follows no redirect and sends no other site's cookies", async () => {
    const { fake, result } = load();
    await result;
    for (const { url, init } of fake.requests) {
      expect(new URL(url).origin).toBe(ORIGIN);
      expect(init).toMatchObject({ redirect: "error", credentials: "same-origin" });
    }
  });

  it("needs every line the shell shows", async () => {
    expect(SHELL_LINES).toEqual(["languageToggle", "settings", "calmMode", "calmLocked", "draft", "bubble", "taskCard"]);
    // From all three files, so the line sets still agree and only the shell's own check can catch it.
    const drop = (key: string) => (json: any) => {
      delete json.lines[key];
      return json;
    };
    const change = { "ui.structure.json": drop("calmMode"), "ui.de.json": drop("ui.calmMode"), "ui.tr.json": drop("ui.calmMode") };
    await expect(load(change).result).rejects.toThrow(/ui\.calmMode/);
  });

  // Each one, not only the first: a check that stops early (mutation M1, fix round 1 of task 0016) lets the
  // bubble and card labels go missing at load.
  it.each(SHELL_LINES)("fails at load when ui.%s is missing from all three files", async (name) => {
    const drop = (key: string) => (json: any) => {
      delete json.lines[key];
      return json;
    };
    const change = { "ui.structure.json": drop(name), "ui.de.json": drop(`ui.${name}`), "ui.tr.json": drop(`ui.${name}`) };
    await expect(load(change).result).rejects.toThrow(new RegExp(`no line ui\\.${name}\\b`));
  });

  it("fails when the ui module is not compiled", async () => {
    await expect(load({ "modules.json": (j: any) => ({ ...j, modules: [] }) }).result).rejects.toThrow(/ui module/);
  });

  it("never fetches a module whose id could leave /data/", async () => {
    const { fake, result } = load({ "modules.json": (j: any) => ({ ...j, modules: [...j.modules, { id: "../x", review: "draft" }] }) });
    await expect(result).rejects.toThrow();
    expect(fake.requests.map((r) => r.url)).toEqual([`${ORIGIN}/data/modules.json`]);
  });

  it.each([
    ["an unknown key in the module list", "modules.json", (j: any) => ({ ...j, extra: true })],
    ["an unknown key in a language file", "ui.de.json", (j: any) => ({ ...j, extra: true })],
    ["a language file of another module", "ui.de.json", (j: any) => ({ ...j, module: "m1" })],
    ["a language file in the other language", "ui.de.json", (j: any) => ({ ...j, lang: "tr" })],
    ["a line that is not in the structure file", "ui.de.json", (j: any) => ({ ...j, lines: { ...j.lines, "ui.extra": { text: "x", hash: "0123456789abcdef" } } })],
    ["a review state that differs from the module list", "ui.structure.json", (j: any) => ({ ...j, review: "approved" })],
    ["a text that is not a string", "ui.tr.json", (j: any) => ({ ...j, lines: { ...j.lines, "ui.draft": { text: 7, hash: "0123456789abcdef" } } })],
    ["a number placeholder in a ui text", "ui.de.json", (j: any) => ({ ...j, lines: { ...j.lines, "ui.draft": { text: "Entwurf {n}", hash: "0123456789abcdef" } } })],
    ["a broken language part", "ui.tr.json", (j: any) => ({ ...j, lines: { ...j.lines, "ui.languageToggle": { text: "{de:Deutsch", hash: "0123456789abcdef" } } })],
  ])("rejects %s", async (_, file, change) => {
    await expect(load({ [file]: change }).result).rejects.toThrow();
  });

  it("needs every structure line to be ui.<its name>, not only the shell's own lines", async () => {
    const line = (id: string) => (j: any) => ({ ...j, lines: { ...j.lines, [id]: { text: "x", hash: "0123456789abcdef" } } });
    const evil = (j: any) => ({ ...j, lines: { ...j.lines, evil: { line: "constructor" } } });
    await expect(load({ "ui.structure.json": evil, "ui.de.json": line("constructor"), "ui.tr.json": line("constructor") }).result).rejects.toThrow(
      /evil/,
    );
    const twice = (j: any) => ({ ...j, lines: { ...j.lines, extra: { line: "ui.settings" } } });
    await expect(load({ "ui.structure.json": twice }).result).rejects.toThrow(/extra/);
  });

  it("rejects a module list that names the ui module twice", async () => {
    const twice = (j: any) => ({ ...j, modules: [...j.modules, { id: "ui", review: "approved" }] });
    await expect(load({ "modules.json": twice }).result).rejects.toThrow(/twice/);
  });

  it("rejects a __proto__ line id rather than dropping it", async () => {
    const proto = (j: any) => JSON.parse(JSON.stringify(j).replace('"lines":{', '"lines":{"__proto__":{"text":"x","hash":"0123456789abcdef"},'));
    await expect(load({ "ui.de.json": proto }).result).rejects.toThrow();
  });

  it("rejects a file that is missing or is not JSON", async () => {
    const missing = fakeFetch(compiledUi());
    const broken = { ...missing, fetch: (async () => new Response("{", { status: 200 })) as typeof fetch };
    await expect(loadShellData({ fetch: broken.fetch, origin: ORIGIN })).rejects.toThrow();
    const notFound = (async () => new Response("no", { status: 404 })) as typeof fetch;
    await expect(loadShellData({ fetch: notFound, origin: ORIGIN })).rejects.toThrow(/404/);
  });
});
