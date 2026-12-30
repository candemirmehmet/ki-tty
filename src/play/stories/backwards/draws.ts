// Pure draws for the backwards practice: the keys, the bands, a draw turned into a day. No React and no text
// here, so the test loads in node.
import { at } from "../../kit/at.ts";
import type { Draw, PracticeSpec } from "../../kit/practice.ts";
import { makeChain, predictOptions } from "./chain.ts";
import type { Chain, Ev, Op, SetId } from "./chain.ts";

type Who = Ev["who"];

// set: the setting; len: events; st: morning; a0..a3 amounts; o0..o3: 0 take, 1 add; d: the doubling event
// (steep), -1 for none; w: turns who comes first.
export type K = "set" | "len" | "st" | "a0" | "a1" | "a2" | "a3" | "o0" | "o1" | "o2" | "o3" | "d" | "w";

const FAM: readonly Who[] = ["papa", "mama", "dede", "babaanne"];
const GIVERS: readonly Who[] = ["papa", "dede", "babaanne"];
/** Who does "noch einmal so viele" in each setting. */
const DOUBLER: Readonly<Record<SetId, Who>> = { 0: "babaanne", 1: "dede", 2: "dede", 3: "babaanne" };

export function chainOf(n: Draw<K>): Chain {
  const set = n.set as SetId;
  const events: Ev[] = [];
  for (let i = 0; i < n.len; i++) {
    if (i === n.d) {
      events.push({ op: "double", n: 2, who: DOUBLER[set] });
      continue;
    }
    const op: Op = n[`o${i}` as K] === 1 ? "add" : "take";
    // Mama's purse: she does the shopping herself; the others give her money.
    const who = set === 1 ? (op === "take" ? "mama" : at(GIVERS, (n.w + i) % 3)) : at(FAM, (n.w + i) % 4);
    events.push({ op, n: n[`a${i}` as K], who });
  }
  return makeChain(set, n.st, events);
}

export const SPEC: PracticeSpec<K> = {
  normal: { set: [0, 3], len: [2, 3], st: [5, 30], a0: [2, 12], a1: [2, 12], a2: [2, 12], a3: [2, 12], o0: [0, 1], o1: [0, 1], o2: [0, 1], o3: [0, 1], d: [-1, -1], w: [0, 3] },
  steep: { set: [0, 3], len: [4, 4], st: [10, 60], a0: [2, 30], a1: [2, 30], a2: [2, 30], a3: [2, 30], o0: [0, 1], o1: [0, 1], o2: [0, 1], o3: [0, 1], d: [0, 3], w: [0, 3] },
  where: (n, band) => {
    const steep = band === "steep";
    const c = chainOf(n);
    const max = steep ? 100 : 40;
    if (c.values.some((v) => v < 0 || v > max)) return false;
    // Halving on the way back stays whole and small: the value before doubling is 3 to 40.
    const halved = c.values[n.d];
    if (steep && (halved === undefined || halved < 3 || halved > 40)) return false;
    const ops = c.events.map((e) => e.op);
    if (!ops.includes("take") || !ops.includes("add")) return false;
    if (c.values[c.values.length - 1] === c.values[0]) return false;
    return predictOptions(c, steep).length === 4;
  },
};
