import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { usePractice } from "../../src/play/kit/practice.ts";
import type { PracticeSpec } from "../../src/play/kit/practice.ts";

const PLAIN: PracticeSpec<"i"> = { normal: { i: [0, 3] }, steep: { i: [10, 13] } };
const RECENT: PracticeSpec<"i"> = { ...PLAIN, avoid: { by: (n) => n.i, recent: 3 } };
const BOTH: PracticeSpec<"i"> = {
  normal: { i: [0, 7] },
  steep: { i: [0, 7] },
  avoid: [
    { by: (n) => n.i, recent: 3 },
    { by: (n) => (n.i < 4 ? "low" : "high"), run: 2 },
  ],
};

function rounds(spec: PracticeSpec<"i">, n: number): number[] {
  const { result } = renderHook(() => usePractice(spec));
  const seen: number[] = [];
  for (let t = 0; t < n; t++) {
    act(() => result.current.next());
    seen.push(result.current.nums?.i ?? -1);
  }
  return seen;
}

describe("kit usePractice recent window", () => {
  it("without avoid a round never repeats the last one, as before", () => {
    const s = rounds(PLAIN, 60);
    for (let t = 1; t < s.length; t++) expect(s[t]).not.toBe(s[t - 1]);
  });

  it("recent: 3 keeps a draw away for three rounds", () => {
    const s = rounds(RECENT, 60);
    for (let t = 1; t < s.length; t++) expect(s.slice(Math.max(0, t - 3), t)).not.toContain(s[t]);
  });

  it("several rules hold together: not back within three, one kind at most two rounds running", () => {
    const s = rounds(BOTH, 80);
    const kind = (i: number) => (i < 4 ? "low" : "high");
    for (let t = 1; t < s.length; t++) expect(s.slice(Math.max(0, t - 3), t)).not.toContain(s[t]);
    for (let t = 2; t < s.length; t++) expect(kind(s[t] as number) === kind(s[t - 1] as number) && kind(s[t] as number) === kind(s[t - 2] as number)).toBe(false);
  });

  it("the round goes up and the band switches as before", () => {
    const { result } = renderHook(() => usePractice(RECENT));
    act(() => result.current.next());
    act(() => result.current.next("steep"));
    expect(result.current.round).toBe(2);
    expect(result.current.band).toBe("steep");
    expect(result.current.nums?.i).toBeGreaterThanOrEqual(10);
  });
});
