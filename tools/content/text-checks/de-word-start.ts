// A German number word stays lower case where it fills in ({a:word.m} gives "drei"), so it must not
// start a sentence (owner, gate 3 of task 0005). Read on the templates of a module.
import { LineError, tokenizeLine } from "../../../src/engine/line/index.ts";
import type { LineToken } from "../../../src/engine/line/index.ts";
import type { ContentCheck } from "../checks.ts";
import { finding, perText } from "./text.ts";

function sentenceStartWord(tokens: readonly LineToken[]): string | undefined {
  let start = true;
  for (const token of tokens) {
    if (token.kind === "placeholder") {
      if (start && token.form.startsWith("word.")) return token.source;
      start = false;
    } else if (/[\p{L}\p{N}]/u.test(token.text)) start = /[.!?]["«»„“”']*\s*$/.test(token.text);
    else if (/[.!?]/.test(token.text)) start = true;
  }
  return undefined;
}

export const deWordStartCheck: ContentCheck = {
  code: "DE_WORD_START",
  kind: "error",
  run: perText((t, input) => {
    if (input.item !== undefined || t.lang !== "de") return undefined;
    let tokens: LineToken[];
    try {
      tokens = tokenizeLine(t.text, "de");
    } catch (error) {
      if (!(error instanceof LineError)) throw error;
      return undefined;
    }
    const placeholder = sentenceStartWord(tokens);
    if (placeholder === undefined) return undefined;
    return finding(t, `line ${t.source.id} (${t.key}) starts a sentence with ${placeholder}; the number word would stay lower case there`);
  }),
};
