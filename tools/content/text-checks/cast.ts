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
// German plurals with an umlaut, which no ending of the singular reaches (Brüdern, Grossvätern too).
const UMLAUT_PLURALS = ["Brüder", "Grossväter"];
// Bare "hala" is also "still" (hâlâ), and Halat and Halay are other words, so "hala" counts only with
// a suffix of the aunt: diminutive, plural, possessive, case, "ki" (halam, halası, halalarım, halaya).
const HALA_SUFFIX = /^(?=.)(?:cığ|cık)?(?:lar)?(?:ımız|ınız|ım|ın|ı|mız|nız|ları|m|n|sı)?(?:ndan|nda|dan|da|nın|nı|na|yla|ya|yı|ın|la|a|ı)?(?:ki)?$/;
// Friend names the drafts used before Lina and Deniz (catalogue.md, "Names and family" fixes).
const DRAFT_NAMES = ["Lena", "Emre", "Noa", "Mia", "Elif"];
const FAMILY_FRIENDS = ["Lina", "Deniz"];
// German nouns take endings (Tanten), Turkish ones suffixes (ablası); a name takes an apostrophe.
const MATCH: Readonly<Record<Lang, Match>> = { de: "de-inflected", tr: "stem" };
// docs/content/schema.md section 6.1: the tool name Kleine Schwester / Küçük kardeş (KS), exactly as
// written with its capital; "eine kleine Schwester" and "die kleinen Schwestern" are relatives.
const TOOL_NAME = [term("de", "Kleine Schwester", { exactCase: true }), term("tr", "Küçük kardeş", { exactCase: true })];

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
  const relatives = [
    ...RELATIVES.de.map((w) => term("de", w)),
    ...UMLAUT_PLURALS.map((w) => term("de", w)),
    ...RELATIVES.tr.map((w) => term("tr", w, w === "hala" ? { suffix: HALA_SUFFIX } : {})),
  ];
  const load = () => {
    const names = namesFor(path);
    if (names instanceof Error) return names;
    const hitsOf = memo((key) => {
      const parts = partWords(key);
      const own = (list: readonly Term[], lang: string) => list.filter((w) => w.lang === lang);
      return {
        relatives: parts.flatMap(({ lang, words, cased }) => termsIn(words, own(relatives, lang), TOOL_NAME, MATCH[lang], cased)),
        names: parts.flatMap(({ lang, words }) => termsIn(words, own(names, lang), [], lang === "de" ? "de-inflected" : "exact")),
      };
    });
    return perText((t) => {
      const { relatives: kin, names: drafts } = hitsOf(textKey(t));
      // docs/content/schema.md section 6.1: a line of a language task about the word itself. It
      // allows the relative's word only; a draft friend name is still flagged.
      const hits = t.source.line.aboutWord === true ? drafts : [...kin, ...drafts];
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
