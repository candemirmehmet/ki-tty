// Help lines of the steep end-digit round, pure (no React), so the unit test loads it in Node.
import type { Bi } from "../../kit/types.ts";
import { T } from "./text.ts";

export type EndPhase = "verdict" | "stamp" | "done";

/**
 * "Was soll ich tun?" in the end-digit round. The bracelet on screen has its own core (never Oma's blue, yellow,
 * red of the story steps), so no help names a colour: before her verdict the claim, while she stamps the way to the
 * tag, once the round is done what comes next.
 */
export function endHelp(phase: EndPhase): Bi {
  if (phase === "verdict") return T.steep.claimHelp;
  if (phase === "stamp") return T.claim.checkYes;
  return T.practice.next;
}
