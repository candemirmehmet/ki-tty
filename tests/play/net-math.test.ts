// net-math: which nets fold into a closed box, every flap folding the same way.
import { describe, expect, it } from "vitest";
import { CUBE_NETS, cubeNet, cuboidNet, foldNet, netTree, netVerdict } from "../../src/play/kit/net-math.ts";

type Cell = readonly [number, number];

/** Every free hexomino (turned and mirrored copies counted once). */
function hexominoes(): Cell[][] {
  const key = (cs: readonly Cell[]) => {
    const forms: string[] = [];
    let cur = cs.map(([x, y]) => [x, y] as [number, number]);
    for (let m = 0; m < 2; m++) {
      for (let r = 0; r < 4; r++) {
        cur = cur.map(([x, y]) => [y, -x]);
        const mx = Math.min(...cur.map((c) => c[0]));
        const my = Math.min(...cur.map((c) => c[1]));
        forms.push(
          cur
            .map(([x, y]) => `${x - mx},${y - my}`)
            .sort()
            .join(" "),
        );
      }
      cur = cur.map(([x, y]) => [-x, y]);
    }
    return forms.sort()[0] as string;
  };
  let level = new Map<string, Cell[]>([["0,0", [[0, 0]]]]);
  for (let size = 1; size < 6; size++) {
    const next = new Map<string, Cell[]>();
    for (const cs of level.values()) {
      for (const [x, y] of cs) {
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const c: Cell = [x + dx, y + dy];
          if (cs.some(([a, b]) => a === c[0] && b === c[1])) continue;
          const grown = [...cs, c];
          next.set(key(grown), grown);
        }
      }
    }
    level = next;
  }
  return [...level.values()];
}

describe("net-math", () => {
  it("there are 35 hexominoes and exactly 11 of them fold into a cube", () => {
    const all = hexominoes();
    expect(all).toHaveLength(35);
    expect(all.filter((cs) => netVerdict(cubeNet(cs)) === "closes")).toHaveLength(11);
  });

  it("the 11 listed cube nets all close", () => {
    expect(CUBE_NETS).toHaveLength(11);
    for (const n of CUBE_NETS) expect(netVerdict(cubeNet(n))).toBe("closes");
  });

  it("six in a row and the 2 x 3 block overlap", () => {
    const row: Cell[] = [0, 1, 2, 3, 4, 5].map((x) => [x, 0]);
    expect(netVerdict(cubeNet(row))).toBe("overlaps");
    const block: Cell[] = [0, 1, 2].flatMap((x) => [[x, 0] as Cell, [x, 1] as Cell]);
    expect(netVerdict(cubeNet(block))).toBe("overlaps");
    // A bar of four with a stem of two: two squares land on the same face.
    expect(
      netVerdict(
        cubeNet([
          [0, 0],
          [1, 0],
          [2, 0],
          [3, 0],
          [1, 1],
          [1, 2],
        ]),
      ),
    ).toBe("overlaps");
  });

  it("five squares fold open, and squares that do not touch are no net", () => {
    const five: Cell[] = [
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [1, 0],
    ];
    expect(netVerdict(cubeNet(five))).toBe("open");
    const apart: Cell[] = [
      [0, 0],
      [2, 0],
    ];
    expect(netTree(cubeNet(apart))).toBeNull();
    expect(netVerdict(cubeNet(apart))).toBe("open");
  });

  it("a cuboid's cross net closes for any size", () => {
    for (const [l, w, h] of [
      [1, 1, 1],
      [3, 1, 1],
      [2, 3, 1],
      [1, 2, 4],
    ] as const) {
      expect(netVerdict(cuboidNet(l, w, h))).toBe("closes");
    }
  });

  it("the tree says which side of each flap is its hinge; an unfolded flap stays flat", () => {
    const net = cubeNet([
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [1, 2],
    ]);
    const t = netTree(net);
    expect(t?.root).toBe("f0");
    expect(t?.links.get("f2")).toEqual({ parent: "f0", hinge: "top" });
    expect(t?.links.get("f1")).toEqual({ parent: "f2", hinge: "right" });
    for (const f of foldNet(net, [])) expect(f.corners.every((c) => c[2] === 0)).toBe(true);
    const one = foldNet(net, ["f2"]);
    // f2 folds up at its top side: its far side now stands 1 above the page.
    expect(Math.max(...(one.find((f) => f.id === "f2")?.corners.map((c) => c[2]) ?? []))).toBe(1);
  });
});
