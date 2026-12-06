// The text checks: 1 to 7 of schema.md section 6 and those of section 6.2.
import type { ContentCheck } from "../checks.ts";
import { castCheck } from "./cast.ts";
import { dashCheck } from "./dash.ts";
import { deWordStartCheck } from "./de-word-start.ts";
import { eszettCheck } from "./eszett.ts";
import { longBubbleCheck } from "./long-bubble.ts";
import { textFormChecks } from "./text-form.ts";
import { toneCheck } from "./tone.ts";
import { trAsciiCheck } from "./tr-ascii.ts";
import { ttsSymbolCheck } from "./tts-symbol.ts";

export const textChecks: readonly ContentCheck[] = [
  eszettCheck,
  dashCheck,
  trAsciiCheck,
  toneCheck(),
  castCheck(),
  ttsSymbolCheck,
  longBubbleCheck,
  deWordStartCheck,
  ...textFormChecks,
];
