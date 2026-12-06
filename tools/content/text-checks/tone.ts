// Check 4, TONE: the avoid table of docs/style-guide.md section C5, read at compile time so the list
// exists once. A cell holds words and phrases separated by commas, quoted phrases, a note in
// parentheses, and "as a reaction" (the words count only in a reaction) or "as address".
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Lang } from "../../../src/schemas/story.ts";
import type { CheckInput, ContentCheck, Finding } from "../checks.ts";
import { finding, lastKey, memo, partWords, perText, quoteList, term, termsIn, textKey } from "./text.ts";
import type { Term } from "./text.ts";

export const STYLE_GUIDE = resolve(import.meta.dirname, "../../../docs/style-guide.md");

interface ToneTerm extends Term {
  readonly label: string;
  readonly reactionOnly: boolean;
  /** A warning, not an error: "aferin" and the address words. */
  readonly warningOnly: boolean;
}

// docs/content/schema.md section 6.1: KI-tty may own her own slip.
const OWN_SLIP = [term("de", "mein Fehler"), term("tr", "benim hatam")];
// docs/content/schema.md section 6.1: "Fair-Test" in the X1 module name.
const MODULE_NAME = [term("de", "Fair-Test")];
// docs/content/schema.md section 6.1: "aferin" is a warning, not an error, because C5 says "sparingly".
const WARNING_ONLY = ["aferin"];
// docs/content/schema.md section 6.1: a word marked "as address" (Häschen, yavrum) is a warning, not
// an error, wherever it stands, because it is also an ordinary word (a young hare, a little one).
const ADDRESS = /\bas address\b/i;
const ALLOWED = [...OWN_SLIP, ...MODULE_NAME];
const REACTIONS = ["rightReaction", "gentleReaction", "reaction"];

const cellsOf = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

function termsOfCell(cell: string, lang: Lang, label: string): ToneTerm[] {
  let rest = cell.replace(/[*`]/g, "");
  const reactionOnly = /\bas a reaction\b/i.test(rest);
  const address = ADDRESS.test(rest);
  rest = rest.replace(/\bas (?:a reaction|address)\b/gi, "").replace(/\([^)]*\)/g, "");
  const phrases: string[] = [];
  rest = rest.replace(/["“”„«»]([^"“”„«»]+)["“”„«»]/g, (_, phrase: string) => {
    phrases.push(phrase);
    return ",";
  });
  phrases.push(...rest.split(","));
  return phrases
    .map((p) => p.trim())
    .filter((p) => /[\p{L}\p{N}]/u.test(p))
    .map((p) => term(lang, p))
    .map((t) => ({ ...t, label, reactionOnly, warningOnly: address || WARNING_ONLY.includes(t.words.join(" ")) }));
}

export function readAvoidTable(path: string): ToneTerm[] {
  const text = readFileSync(path, "utf8");
  const start = text.search(/^## C5\b/m);
  if (start < 0) throw new Error("it has no section C5");
  const next = text.slice(start + 1).search(/^## /m);
  const rows = text
    .slice(start, next < 0 ? undefined : start + 1 + next)
    .split("\n")
    .filter((l) => l.trim().startsWith("|"))
    .map(cellsOf);
  const header = rows[0] ?? [];
  const columns = (["de", "tr"] as const).map((lang) => [lang, header.indexOf(lang.toUpperCase())] as const);
  if (columns.some(([, i]) => i < 1)) throw new Error("its C5 table has no DE and TR columns");
  const terms = rows
    .slice(1)
    .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)))
    // The Character row (ß, missing Turkish letters) is checks 1 and 3.
    .filter((cells) => cells[0] !== "Character")
    .flatMap((cells) => columns.flatMap(([lang, i]) => termsOfCell(cells[i] ?? "", lang, cells[0] ?? "")));
  if (terms.length === 0) throw new Error("its C5 table has no words");
  return terms;
}

/** TONE over the C5 table at `path`; tests point it at a copy. */
export function toneCheck(path: string = STYLE_GUIDE): ContentCheck {
  let scan: ((input: CheckInput) => Finding[]) | Error | undefined;
  const load = () => {
    let terms: ToneTerm[];
    try {
      terms = readAvoidTable(path);
    } catch (error) {
      return new Error(`cannot read the avoid table of ${path}: ${(error as Error).message}`);
    }
    // A word marked "as a reaction" counts only in a reaction.
    const hitsIn = (reaction: boolean) =>
      memo((key) =>
        partWords(key).flatMap(({ lang, words }) =>
          termsIn(words, terms.filter((w) => w.lang === lang && (reaction || !w.reactionOnly)), ALLOWED, "exact"),
        ),
      );
    const [inReaction, elsewhere] = [hitsIn(true), hitsIn(false)];
    return perText((t) => {
      const hits = (REACTIONS.includes(lastKey(t.source.field)) ? inReaction : elsewhere)(textKey(t));
      if (hits.length === 0) return undefined;
      const warningOnly = hits.every((w) => w.warningOnly);
      const why = [...new Set(hits.map((w) => w.label))].join(", ");
      return finding(t, `${t.field} uses ${quoteList(hits)}, on the avoid list of style-guide.md C5 (${why})`, warningOnly ? "warning" : undefined);
    });
  };
  return {
    code: "TONE",
    kind: "error",
    run(input) {
      scan ??= load();
      return scan instanceof Error ? [{ entryId: input.module.id, field: "(TONE)", message: scan.message }] : scan(input);
    },
  };
}
