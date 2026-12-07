// Loads the compiled data once, at start (ADR-0003: no request after load), from the app's own
// origin only, and validates every file before any of it is used. Toggling the language later needs
// no request, so both language files are loaded.
import type { z } from "zod";
import { renderLine } from "../../engine/line/index.ts";
import { LanguageFile, ModulesFile, UI_MODULE_ID, UiStructureFile } from "../../schemas/story.ts";
import type { Lang, Review } from "../../schemas/story.ts";

/** The ui lines the shell and its screens show; the ui module must have every one. */
export const SHELL_LINES = ["languageToggle", "settings", "calmMode", "calmLocked", "draft", "bubble", "taskCard"] as const;
export type ShellLine = (typeof SHELL_LINES)[number];

export interface UiTexts {
  readonly review: Review;
  text(name: ShellLine, lang: Lang): string;
}

export interface ShellData {
  readonly modules: ModulesFile["modules"];
  readonly ui: UiTexts;
}

export interface LoadOptions {
  readonly fetch?: typeof fetch;
  readonly origin?: string;
}

export async function loadShellData(options: LoadOptions = {}): Promise<ShellData> {
  const get = options.fetch ?? ((input, init) => fetch(input, init));
  const origin = options.origin ?? window.location.origin;
  async function read<T>(file: string, schema: z.ZodType<T>): Promise<T> {
    // An absolute path on the given origin: no other host, no redirect, no other site's cookies.
    const url = new URL(`/data/${encodeURIComponent(file)}`, origin);
    const response = await get(url, { credentials: "same-origin", redirect: "error" });
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    const parsed = schema.safeParse(await response.json());
    if (!parsed.success) {
      throw new Error(`${file}: ${parsed.error.issues.map((i) => `${i.path.join(".") || "(file)"}: ${i.message}`).join("; ")}`);
    }
    return parsed.data;
  }

  const { modules } = await read("modules.json", ModulesFile);
  const seen = new Set<string>();
  for (const { id } of modules) {
    if (seen.has(id)) throw new Error(`modules.json: the module ${id} is listed twice`);
    seen.add(id);
  }
  const listed = modules.find((m) => m.id === UI_MODULE_ID);
  if (listed === undefined) throw new Error("modules.json: the ui module is not compiled");
  const [structure, de, tr] = await Promise.all([
    read(`${UI_MODULE_ID}.structure.json`, UiStructureFile),
    read(`${UI_MODULE_ID}.de.json`, LanguageFile),
    read(`${UI_MODULE_ID}.tr.json`, LanguageFile),
  ]);
  if (structure.review !== listed.review) throw new Error("ui.structure.json: its review state differs from modules.json");
  for (const name of SHELL_LINES) {
    if (!Object.hasOwn(structure.lines, name)) throw new Error(`ui.structure.json: no line ${UI_MODULE_ID}.${name}`);
  }
  for (const [name, ref] of Object.entries(structure.lines)) {
    if (ref.line !== `${UI_MODULE_ID}.${name}`) throw new Error(`ui.structure.json: the line ${name} is ${ref.line}, not ${UI_MODULE_ID}.${name}`);
  }
  const ids = Object.values(structure.lines).map((ref) => ref.line).sort();
  const texts = { de: new Map<string, string>(), tr: new Map<string, string>() };
  for (const [lang, file] of [["de", de], ["tr", tr]] as const) {
    const name = `${UI_MODULE_ID}.${lang}.json`;
    if (file.module !== UI_MODULE_ID || file.lang !== lang) throw new Error(`${name}: not the ${lang} file of the ui module`);
    const keys = Object.keys(file.lines).sort();
    const odd = [...ids.filter((id) => !keys.includes(id)), ...keys.filter((id) => !ids.includes(id))];
    if (odd.length > 0) throw new Error(`${name}: its lines differ from ui.structure.json: ${odd.join(", ")}`);
    for (const [id, { text }] of Object.entries(file.lines)) {
      renderLine(text, lang); // throws on a broken part or a placeholder: ui lines have no placeholders
      texts[lang].set(id, text);
    }
  }
  return {
    modules,
    ui: {
      review: structure.review,
      text: (name, lang) => texts[lang].get(`${UI_MODULE_ID}.${name}`) ?? "",
    },
  };
}
