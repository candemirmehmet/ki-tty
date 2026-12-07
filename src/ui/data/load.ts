// Loads the compiled data once, at start (ADR-0003: no request after load), from the app's own
// origin only, and validates every file before any of it is used. Toggling the language later needs
// no request, so both language files are loaded.
import type { z } from "zod";
import { tokenizeLine } from "../../engine/line/index.ts";
import { LanguageFile, Module, ModulesFile, UI_MODULE_ID, UiStructureFile } from "../../schemas/story.ts";
import type { Lang, Review } from "../../schemas/story.ts";

/** The ui lines the shell and its screens show; the ui module must have every one. */
export const SHELL_LINES = ["languageToggle", "settings", "calmMode", "calmLocked", "draft", "bubble", "taskCard"] as const;
export type ShellLine = (typeof SHELL_LINES)[number];

/** The ui lines the task screen, its widgets and the flow show; needed as soon as a story module is compiled. */
export const SCREEN_LINES = [
  "check",
  "undo",
  "hint",
  "next",
  "lookAgain",
  "pickFirst",
  "swap",
  "staysSame",
  "belowZero",
  "anotherRound",
  "anotherRoundYes",
  "stop",
] as const;
export type UiLine = ShellLine | (typeof SCREEN_LINES)[number];

export interface UiTexts {
  readonly review: Review;
  text(name: UiLine, lang: Lang): string;
}

export interface ShellData {
  readonly modules: ModulesFile["modules"];
  readonly ui: UiTexts;
  /** Every story module, each line with both its texts again, as the runner and the practice engine read it. */
  readonly stories: readonly Module[];
}

type Texts = Readonly<Record<Lang, LanguageFile["lines"]>>;

// A structure file holds `{ line: id, ...marks }` where the source had a Line; `props` is kept as written.
function withTexts(value: unknown, texts: Texts, file: string): unknown {
  if (Array.isArray(value)) return value.map((child) => withTexts(child, texts, file));
  if (value === null || typeof value !== "object") return value;
  if ("line" in value && typeof value.line === "string") {
    const { line, ...marks } = value;
    const de = texts.de[line]?.text;
    const tr = texts.tr[line]?.text;
    if (de === undefined || tr === undefined) throw new Error(`${file}: the line ${line} has no text in ${de === undefined ? "de" : "tr"}`);
    return { ...marks, de, tr };
  }
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, key === "props" ? child : withTexts(child, texts, file)]));
}

export interface LoadOptions {
  readonly fetch?: typeof fetch;
  readonly origin?: string;
}

export async function loadShellData(options: LoadOptions = {}): Promise<ShellData> {
  const get = options.fetch ?? ((input, init) => fetch(input, init));
  const origin = options.origin ?? window.location.origin;
  async function json(file: string): Promise<unknown> {
    // An absolute path on the given origin: no other host, no redirect, no other site's cookies.
    const url = new URL(`/data/${encodeURIComponent(file)}`, origin);
    const response = await get(url, { credentials: "same-origin", redirect: "error" });
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    return response.json();
  }
  function valid<T>(file: string, schema: z.ZodType<T>, value: unknown): T {
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      throw new Error(`${file}: ${parsed.error.issues.map((i) => `${i.path.join(".") || "(file)"}: ${i.message}`).join("; ")}`);
    }
    return parsed.data;
  }
  const read = async <T,>(file: string, schema: z.ZodType<T>): Promise<T> => valid(file, schema, await json(file));

  // A story's structure file is checked once its texts are back in: then it is a Module again.
  async function story(id: string): Promise<Module> {
    const file = `${id}.structure.json`;
    const [structure, de, tr] = await Promise.all([json(file), read(`${id}.de.json`, LanguageFile), read(`${id}.tr.json`, LanguageFile)]);
    return valid(file, Module, withTexts(structure, { de: de.lines, tr: tr.lines }, file));
  }

  const { modules } = await read("modules.json", ModulesFile);
  const seen = new Set<string>();
  for (const { id } of modules) {
    if (seen.has(id)) throw new Error(`modules.json: the module ${id} is listed twice`);
    seen.add(id);
  }
  const listed = modules.find((m) => m.id === UI_MODULE_ID);
  if (listed === undefined) throw new Error("modules.json: the ui module is not compiled");
  const storyIds = modules.map((m) => m.id).filter((id) => id !== UI_MODULE_ID);
  const [structure, de, tr, stories] = await Promise.all([
    read(`${UI_MODULE_ID}.structure.json`, UiStructureFile),
    read(`${UI_MODULE_ID}.de.json`, LanguageFile),
    read(`${UI_MODULE_ID}.tr.json`, LanguageFile),
    Promise.all(storyIds.map(story)),
  ]);
  if (structure.review !== listed.review) throw new Error("ui.structure.json: its review state differs from modules.json");
  for (const name of [...SHELL_LINES, ...(stories.length > 0 ? SCREEN_LINES : [])]) {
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
      tokenizeLine(text, lang); // throws on a broken part; a number placeholder stays for its screen to fill
      texts[lang].set(id, text);
    }
  }
  return {
    modules,
    stories,
    ui: {
      review: structure.review,
      text: (name, lang) => texts[lang].get(`${UI_MODULE_ID}.${name}`) ?? "",
    },
  };
}
