// Check 1, DE_ESZETT (ADR-0008): Swiss Standard German writes "ss". Read in every text of a line,
// so a German part of a Turkish line counts too.
import type { ContentCheck } from "../checks.ts";
import { finding, perText } from "./text.ts";

export const eszettCheck: ContentCheck = {
  code: "DE_ESZETT",
  kind: "error",
  run: perText((t) => (/[ßẞ]/.test(t.text) ? finding(t, `${t.field} holds "ß" or "ẞ"; Swiss Standard German writes "ss"`) : undefined)),
};
