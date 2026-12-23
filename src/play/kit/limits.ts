// Limits that `npm run text:check` holds every story to. No DOM and no Node here: the check script and the tests
// read this file too.

/** The longest one-line `de:` or `tr:` value, in characters (FT7). */
export const MAX_LINE = 230;
/** The most steps a story may have (design 5.3 F). */
export const MAX_STEPS = 9;
