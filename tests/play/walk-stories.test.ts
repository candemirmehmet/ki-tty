// The walk's story list (tests/play-e2e/stories.ts): every folder walked or waiting, tags that pick one story,
// a reason beside every exemption, and the core matrix per spec.
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MATRIX, NOT_YET, SHARD_OF, STORIES, WIDE_BOARDS, runsOn, storyTags } from "../play-e2e/stories.ts";

const ids = STORIES.map((s) => s.id);

describe("walk stories", () => {
  it("every folder is walked or waiting, once", () => {
    const all = [...ids, ...NOT_YET];
    expect(new Set(all).size).toBe(all.length);
    const folders = readdirSync(new URL("../../src/play/stories/", import.meta.url), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    expect([...all].sort()).toEqual(folders);
  });

  it("a story tag matches only its own story", () => {
    for (const a of STORIES)
      for (const b of STORIES) expect(new RegExp(`@s:${a.id}( |$)`).test(storyTags(b).join(" ")), `${a.id} in ${b.id}`).toBe(a.id === b.id);
  });

  it("every exemption names its reason", () => {
    for (const s of STORIES) {
      if (s.steep !== "shown") expect(s.why.steep, `${s.id} steep`).toBeTruthy();
      if (s.practiceEntry === "exempt") expect(s.why.practiceEntry, `${s.id} practiceEntry`).toBeTruthy();
      if (s.backIntoExample) expect(s.why.backIntoExample, `${s.id} backIntoExample`).toBeTruthy();
      if (s.fixedOrder) expect(s.why.fixedOrder, `${s.id} fixedOrder`).toBeTruthy();
      if (!s.drag) expect(s.why.drag, `${s.id} drag`).toBeTruthy();
      if (!s.uprightArea) expect(s.why.uprightArea, `${s.id} uprightArea`).toBeTruthy();
      if (s.decision === "none") expect(s.why.decision, `${s.id} decision`).toBeTruthy();
      if (s.langNumbers === "perLang") expect(s.why.langNumbers, `${s.id} langNumbers`).toBeTruthy();
    }
  });

  it("money-point shows its amounts in the local money of each language", () => {
    expect(STORIES.find((s) => s.id === "money-point")?.langNumbers).toBe("perLang");
  });

  it("the wide list is closed", () => {
    for (const s of STORIES) expect(s.wide, s.id).toBe(WIDE_BOARDS.includes(s.id));
  });

  it("colours are GO or SUN", () => {
    for (const s of STORIES) for (const c of s.colourNamed) expect(["GO", "SUN"], s.id).toContain(c);
  });

  it("every package has a shard", () => {
    for (const s of STORIES) expect(SHARD_OF[s.pkg], s.id).toMatch(/^[ABC]$/);
  });

  it("the matrix", () => {
    const narrow = { wide: false };
    const wide = { wide: true };
    expect(runsOn("judge", "chrome", narrow, false)).toBe(true);
    expect(runsOn("judge", "webkit", narrow, false)).toBe(false);
    expect(runsOn("judge", "webkit", narrow, true)).toBe(true);
    expect(runsOn("layout", "tablet-landscape", narrow, false)).toBe(false);
    expect(runsOn("layout", "tablet-landscape", wide, false)).toBe(true);
    expect(runsOn("place", "chrome", narrow, false)).toBe(true);
    expect(runsOn("place", "tablet-upright", narrow, false)).toBe(false);
    expect(runsOn("warnings", "chrome", narrow, true)).toBe(false);
    for (const [spec, projects] of Object.entries(MATRIX)) expect(projects.length, spec).toBeGreaterThan(0);
  });
});
