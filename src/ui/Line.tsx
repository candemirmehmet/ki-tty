import { Fragment } from "react";
import { renderLine } from "../engine/line/index.ts";
import type { Lang } from "../schemas/story.ts";
import { HTML_LANG } from "./lang.ts";

/**
 * One line of text in `lang`, with each inline part of the other language in its own element with
 * its own lang (ADR-0009). Always React text, never HTML.
 */
export function Line({ text, lang }: { text: string; lang: Lang }) {
  return (
    <span lang={HTML_LANG[lang]}>
      {renderLine(text, lang).map((part, i) => (
        <Fragment key={i}>{part.lang === lang ? part.text : <span lang={HTML_LANG[part.lang]}>{part.text}</span>}</Fragment>
      ))}
    </span>
  );
}
