import type { Lang } from "../schemas/story.ts";

/** The lang attribute of each language (style-guide.md C6): Swiss Standard German, Turkish. */
export const HTML_LANG: Readonly<Record<Lang, string>> = { de: "de-CH", tr: "tr" };
