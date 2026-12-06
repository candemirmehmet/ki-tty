// Check 5, CAST: the family rule of SPEC section 9. Relatives outside it are always flagged; names
// of earlier drafts unless the owner lists a real friend of that name in content/friends.json.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FriendsFile } from "../../../src/schemas/story.ts";
import type { Lang } from "../../../src/schemas/story.ts";
import type { CheckInput, ContentCheck, Finding } from "../checks.ts";
import { finding, memo, partWords, perText, quoteList, term, termsIn, textKey } from "./text.ts";
import type { Match, Term } from "./text.ts";

export const FRIENDS_FILE = resolve(import.meta.dirname, "../../../content/friends.json");

// The relatives of rule 5 (schema.md section 6).
const RELATIVES = {
  de: ["Cousin", "Cousine", "Bruder", "Schwester", "Geschwister", "Onkel", "Tante", "Oma", "Opa", "Grosi", "Grossvater"],
  tr: ["kuzen", "kardeş", "ağabey", "abla", "amca", "dayı", "teyze", "hala", "anneanne"],
} as const;
// Friend names the drafts used before Lina and Deniz (catalogue.md, "Names and family" fixes).
const DRAFT_NAMES = ["Lena", "Emre", "Noa", "Mia", "Elif"];
const FAMILY_FRIENDS = ["Lina", "Deniz"];
// German nouns take endings (Tanten), Turkish ones suffixes (ablası); a name takes an apostrophe.
const MATCH: Readonly<Record<Lang, Match>> = { de: "de-inflected", tr: "stem" };
// docs/content/schema.md section 6.1: the tool name Kleine Schwester / Küçük kardeş (KS).
const TOOL_NAME = [term("de", "Kleine Schwester"), term("tr", "Küçük kardeş")];

function namesFor(path: string): Term[] | Error {
  try {
    const { friends } = FriendsFile.parse(JSON.parse(readFileSync(path, "utf8")));
    const allowed = new Set([...FAMILY_FRIENDS, ...friends].map((n) => n.toLocaleLowerCase("de-CH")));
    return DRAFT_NAMES.filter((n) => !allowed.has(n.toLocaleLowerCase("de-CH"))).flatMap((n) => [term("de", n), term("tr", n)]);
  } catch (error) {
    return new Error(`cannot read the friends list ${path}: ${(error as Error).message}`);
  }
}

/** CAST with the owner's list of real friends at `path`; tests point it at a copy. */
export function castCheck(path: string = FRIENDS_FILE): ContentCheck {
  let scan: ((input: CheckInput) => Finding[]) | Error | undefined;
  const relatives = (["de", "tr"] as const).flatMap((lang) => RELATIVES[lang].map((w) => term(lang, w)));
  const load = () => {
    const names = namesFor(path);
    if (names instanceof Error) return names;
    const hitsOf = memo((key) =>
      partWords(key).flatMap(({ lang, words }) => {
        const own = (list: readonly Term[]) => list.filter((w) => w.lang === lang);
        return [
          ...termsIn(words, own(relatives), TOOL_NAME, MATCH[lang]),
          ...termsIn(words, own(names), [], lang === "de" ? "de-inflected" : "exact"),
        ];
      }),
    );
    return perText((t) => {
      // docs/content/schema.md section 6.1: a line of a language task about the word itself.
      if (t.source.line.aboutWord === true) return undefined;
      const hits = hitsOf(textKey(t));
      if (hits.length === 0) return undefined;
      return finding(t, `${t.field} names ${quoteList(hits)}; the family rule (SPEC section 9) allows Mama, Papa, Dede, Babaanne, Lina, Deniz and the real friends of content/friends.json`);
    });
  };
  return {
    code: "CAST",
    kind: "error",
    run(input) {
      scan ??= load();
      return scan instanceof Error ? [{ entryId: input.module.id, field: "(CAST)", message: scan.message }] : scan(input);
    },
  };
}
