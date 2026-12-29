import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import {
  BOTH_PAIRS,
  CLAIM_VARIANTS,
  KITTY,
  MAIN,
  beadAt,
  bothOptions,
  bothRight,
  drawBothCores,
  drawCore,
  drawFar,
  firstRound,
  kittyGuess,
  nextRound,
  pickOptions,
  relang,
} from "../../src/play/stories/bead-chain/draws.ts";
import type { Bead, Round } from "../../src/play/stories/bead-chain/draws.ts";
import { mulberry32 } from "./rng.ts";
import { endHelp } from "../../src/play/stories/bead-chain/help.ts";
import { T } from "../../src/play/stories/bead-chain/text.ts";

const periodic = (core: readonly Bead[]): boolean => {
  for (let p = 1; p < core.length; p++) if (core.length % p === 0 && core.every((b, i) => b === core[i % p])) return true;
  return false;
};

describe("bead-chain beads", () => {
  it("bead n of the main bracelet and of KI-tty's", () => {
    const want: [number, Bead][] = [[2, "gelb"], [4, "blau"], [6, "rot"], [12, "rot"], [19, "blau"], [20, "gelb"], [100, "blau"]];
    for (const [n, b] of want) expect(beadAt(MAIN, n), `bead ${n}`).toBe(b);
    expect(beadAt(KITTY, 10)).toBe("blau");
    expect(beadAt(KITTY, 9)).toBe("gelb");
  });

  it("drawn cores: 2 different, 3 never all equal nor periodic, 4 and 5 with at least three colours", () => {
    const rand = mulberry32(7);
    for (let i = 0; i < 200; i++) {
      const two = drawCore(2, rand);
      expect(two).toHaveLength(2);
      expect(two[0]).not.toBe(two[1]);
      const three = drawCore(3, rand);
      expect(three).toHaveLength(3);
      expect(new Set(three).size).toBeGreaterThan(1);
      expect(periodic(three)).toBe(false);
      for (const len of [4, 5] as const) {
        const c = drawCore(len, rand);
        expect(c).toHaveLength(len);
        expect(new Set(c).size).toBeGreaterThanOrEqual(3);
        expect(periodic(c)).toBe(false);
      }
    }
  });
});

describe("bead-chain far place", () => {
  it("normal: 10 to 20, never the last far place, the same remainder at most twice running", () => {
    const rand = mulberry32(11);
    for (const len of [2, 3]) {
      let last: { q?: number; qRun?: number; f?: number } = {};
      let run = 0;
      let lastQ = -1;
      for (let i = 0; i < 200; i++) {
        const f = drawFar(len, last, "normal", rand);
        expect(f).toBeGreaterThanOrEqual(10);
        expect(f).toBeLessThanOrEqual(20);
        if (last.f !== undefined) expect(f).not.toBe(last.f);
        const q = f % len;
        run = q === lastQ ? run + 1 : 1;
        lastQ = q;
        expect(run, `remainder ${q} run`).toBeLessThanOrEqual(2);
        last = { q, qRun: run, f };
      }
    }
  });

  it("steep: 25 to 60", () => {
    const rand = mulberry32(12);
    for (const len of [4, 5]) {
      let last: { q?: number; qRun?: number; f?: number } = {};
      for (let i = 0; i < 200; i++) {
        const f = drawFar(len, last, "steep", rand);
        expect(f).toBeGreaterThanOrEqual(25);
        expect(f).toBeLessThanOrEqual(60);
        last = { q: f % len, qRun: last.q === f % len ? (last.qRun ?? 0) + 1 : 1, f };
      }
    }
  });
});

describe("bead-chain options", () => {
  it("pick options hold the right bead, at most 3, all from the core", () => {
    const rand = mulberry32(3);
    for (let i = 0; i < 200; i++) {
      const len = at([2, 3, 4, 5] as const, i % 4);
      const core = drawCore(len, rand);
      const far = drawFar(len, {}, len > 3 ? "steep" : "normal", rand);
      const o = pickOptions(core, far, rand);
      expect(o).toContain(beadAt(core, far));
      expect(o.length).toBeGreaterThanOrEqual(2);
      expect(o.length).toBeLessThanOrEqual(3);
      expect(new Set(o).size).toBe(o.length);
      for (const b of o) expect(core).toContain(b);
    }
  });

  it("both bracelets: the right place is lcm + 1", () => {
    const want: [number, number, number][] = [[2, 3, 7], [2, 5, 11], [3, 4, 13], [3, 5, 16], [4, 6, 13]];
    for (const [a, b, r] of want) expect(bothRight(a, b)).toBe(r);
    expect(BOTH_PAIRS).toHaveLength(5);
  });

  it("both options hold the right one, a slip, all between 2 and right + 2", () => {
    const rand = mulberry32(5);
    for (const [a, b] of BOTH_PAIRS)
      for (let i = 0; i < 30; i++) {
        const right = bothRight(a, b);
        const lcm = right - 1;
        const o = bothOptions(a, b, rand);
        expect(o).toContain(right);
        expect(o.includes(lcm) || o.includes(b + 1)).toBe(true);
        for (const n of o) {
          expect(n).toBeGreaterThanOrEqual(2);
          expect(n).toBeLessThanOrEqual(right + 2);
        }
      }
  });

  it("both cores start with blue, hold blue once, and are first blue together at lcm + 1", () => {
    const rand = mulberry32(9);
    for (const [a, b] of BOTH_PAIRS)
      for (let i = 0; i < 100; i++) {
        const [c1, c2] = drawBothCores(a, b, rand);
        expect(c1).toHaveLength(a);
        expect(c2).toHaveLength(b);
        for (const c of [c1, c2]) {
          expect(c[0]).toBe("blau");
          expect(c.filter((x) => x === "blau")).toHaveLength(1);
        }
        let first = 0;
        for (let n = 2; n <= 200 && first === 0; n++) if (beadAt(c1, n) === "blau" && beadAt(c2, n) === "blau") first = n;
        expect(first).toBe(bothRight(a, b));
      }
  });

  it("the end-digit claims: truth and form", () => {
    const want: Record<string, [number, boolean]> = { w12: [3, false], w13: [1, false], w14: [2, false], r12: [2, true], r23: [3, true] };
    for (const [id, [truth, right]] of Object.entries(want)) {
      const v = CLAIM_VARIANTS[id as keyof typeof CLAIM_VARIANTS];
      expect(v.truth, id).toBe(truth);
      expect(v.right, id).toBe(right);
      expect(((v.far - 1) % v.core.length) + 1, `${id} truth from the core`).toBe(truth);
      expect(v.far % 10, `${id} said is the end digit`).toBe(v.said);
      expect(beadAt(v.core, v.far) === beadAt(v.core, v.said), `${id} same colour`).toBe(right);
    }
  });

  it("place sweep: the right answer moves over at least 2 places in 12 calls", () => {
    const rand = mulberry32(21);
    const pickPlaces = new Set<number>();
    const bothPlaces = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const core: Bead[] = ["blau", "gelb", "rot"];
      const far = 10 + (i % 9);
      pickPlaces.add(pickOptions(core, far, rand).indexOf(beadAt(core, far)));
      bothPlaces.add(bothOptions(3, 5, rand).indexOf(16));
    }
    expect(pickPlaces.size).toBeGreaterThanOrEqual(2);
    expect(bothPlaces.size).toBeGreaterThanOrEqual(2);
  });

  it("KI-tty's wrong guess is a colour of the core and never the truth", () => {
    const rand = mulberry32(4);
    for (let i = 0; i < 200; i++) {
      const core = drawCore(i % 2 === 0 ? 2 : 3, rand);
      const far = drawFar(core.length, {}, "normal", rand);
      const g = kittyGuess(core, far, false);
      expect(core).toContain(g);
      expect(g).not.toBe(beadAt(core, far));
      expect(kittyGuess(core, far, true)).toBe(beadAt(core, far));
    }
  });
});

describe("bead-chain rounds", () => {
  it("relang keeps kind, core and far and clears the frames", () => {
    const r: Round = { kind: "pick", band: "normal", core: ["blau", "gelb", "rot"], far: 17, shown: 6, options: ["blau", "gelb", "rot"], claim: null, frames: 4, q: 1, qRun: 1 };
    const back = relang(r);
    expect(back.kind).toBe("pick");
    if (back.kind === "pick") {
      expect(back.core).toEqual(r.core);
      expect(back.far).toBe(17);
    }
    expect(back.frames).toBe(0);
  });

  it("practice rounds: first round plain, steep opens with the claim, then long and both rounds", () => {
    const rand = mulberry32(8);
    const first = firstRound(rand);
    expect(first.kind).toBe("pick");
    if (first.kind === "pick") expect(first.claim).toBeNull();
    let r: Round = nextRound(first, "steep", true, rand);
    expect(r.kind).toBe("end");
    const kinds: string[] = [];
    for (let i = 0; i < 100; i++) {
      r = nextRound(r, "steep", false, rand);
      kinds.push(r.kind);
      expect(["long", "both"]).toContain(r.kind);
    }
    for (let i = 2; i < kinds.length; i++) expect(kinds[i] === kinds[i - 1] && kinds[i] === kinds[i - 2], `three ${kinds[i]} running`).toBe(false);
    let n: Round = first;
    for (let i = 0; i < 100; i++) {
      const next = nextRound(n, "normal", false, rand);
      expect(next.kind).toBe("pick");
      if (next.kind === "pick" && n.kind === "pick") expect(next.far).not.toBe(n.far);
      n = next;
    }
  });
});

describe("bead-chain end-digit round help", () => {
  it("names no colour: the bracelet on screen has its own core", () => {
    const words = Object.values(T.colour).flatMap((c) => [c.de, c.tr]);
    for (const phase of ["verdict", "stamp", "done"] as const) {
      const help = endHelp(phase);
      for (const w of words) {
        expect(help.de.toLowerCase(), `${phase} de`).not.toContain(w);
        expect(help.tr.toLowerCase(), `${phase} tr`).not.toContain(w);
      }
    }
  });
  it("fits the phase: the claim, then the stamp, then what comes next", () => {
    expect(endHelp("verdict")).toBe(T.steep.claimHelp);
    expect(endHelp("stamp").de).toContain(T.any.stampBtn.de);
    expect(endHelp("done")).toBe(T.practice.next);
  });
});
